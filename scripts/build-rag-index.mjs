import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const CONTENT_DIR = path.join(ROOT, 'content');
const OUTPUT_PATH = path.join(ROOT, 'public', 'rag-index.json');

const STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'for', 'from', 'has', 'he',
  'in', 'is', 'it', 'its', 'of', 'on', 'or', 'that', 'the', 'to', 'was', 'were',
  'will', 'with', 'you', 'your', 'i', 'my', 'me', 'we', 'our', 'this', 'what',
  'which', 'who', 'how', 'when', 'where', 'why', 'can', 'could', 'would', 'should',
]);

function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+#./-]+/g, ' ')
    .split(/\s+/)
    .map((t) => t.replace(/^[./-]+|[./-]+$/g, ''))
    .filter((t) => t.length > 1 && !STOP_WORDS.has(t));
}

function chunkText(text, maxChars = 1100, overlap = 160) {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxChars) return [clean];

  const chunks = [];
  let start = 0;
  while (start < clean.length) {
    let end = Math.min(start + maxChars, clean.length);
    if (end < clean.length) {
      const lastPeriod = clean.lastIndexOf('. ', end);
      if (lastPeriod > start + maxChars * 0.5) {
        end = lastPeriod + 1;
      }
    }
    chunks.push(clean.slice(start, end).trim());
    if (end >= clean.length) break;
    start = Math.max(0, end - overlap);
  }
  return chunks;
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, file), 'utf-8'));
}

function chunkMarkdownBySections(markdown, docTitle, maxChars = 1150, overlap = 140) {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const sections = [];
  let currentHeading = 'Overview';
  let buffer = [];

  for (const line of lines) {
    const headingMatch = line.match(/^#{1,3}\s+(.+)$/);
    if (headingMatch) {
      const body = buffer.join('\n').trim();
      if (body && body !== '---') {
        sections.push({ heading: currentHeading, body });
      }
      currentHeading = headingMatch[1].trim();
      buffer = [];
    } else {
      buffer.push(line);
    }
  }
  const tail = buffer.join('\n').trim();
  if (tail && tail !== '---') {
    sections.push({ heading: currentHeading, body: tail });
  }

  const chunks = [];
  for (const sec of sections) {
    const cleanBody = sec.body.replace(/\n{3,}/g, '\n\n').trim();
    const prefix = `[${docTitle} | Section: ${sec.heading}]\n`;
    if (prefix.length + cleanBody.length <= maxChars) {
      chunks.push(`${prefix}${cleanBody}`);
      continue;
    }

    let start = 0;
    const stepMax = Math.max(400, maxChars - prefix.length);
    while (start < cleanBody.length) {
      let end = Math.min(start + stepMax, cleanBody.length);
      if (end < cleanBody.length) {
        const lastBreak = Math.max(
          cleanBody.lastIndexOf('\n', end),
          cleanBody.lastIndexOf('. ', end)
        );
        if (lastBreak > start + stepMax * 0.45) {
          end = lastBreak + 1;
        }
      }
      chunks.push(`${prefix}${cleanBody.slice(start, end).trim()}`);
      if (end >= cleanBody.length) break;
      start = Math.max(0, end - overlap);
    }
  }
  return chunks;
}

async function embedBatchWithGemini(texts, apiKey) {
  const models = [
    process.env.GEMINI_EMBEDDING_MODEL,
    'text-embedding-004',
    'gemini-embedding-001',
  ].filter(Boolean);

  for (const model of models) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:batchEmbedContents?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            requests: texts.map((text) => ({
              model: `models/${model}`,
              content: { parts: [{ text }] },
            })),
          }),
        }
      );
      if (!res.ok) continue;
      const data = await res.json();
      if (Array.isArray(data?.embeddings) && data.embeddings.length === texts.length) {
        return { model, vectors: data.embeddings.map((e) => e.values) };
      }
    } catch {
      // Try next embedding model
    }
  }
  return null;
}

async function main() {
  const projects = readJson('projects.json');
  const roles = readJson('roles.json');
  const resume = readJson('resume.json');

  const rawChunks = [];
  const reportsDir = path.join(CONTENT_DIR, 'reports');
  const reportFiles = fs.existsSync(reportsDir) ? fs.readdirSync(reportsDir) : [];
  const slugsWithReports = new Set(
    reportFiles
      .filter((f) => f.toLowerCase() !== 'readme.md' && /\.(mdx?|txt)$/.test(f))
      .map((f) => f.replace(/\.(mdx?|txt)$/, ''))
  );

  // Only index projects.json as fallback when a dedicated .md report does NOT exist
  for (const p of projects) {
    if (slugsWithReports.has(p.slug)) continue;
    const body = [
      `Project: ${p.title} (slug: ${p.slug}, domain: ${p.domain}).`,
      `Impact: ${p.impact}`,
      `Problem: ${p.problem}`,
      `Data: ${p.data}`,
      `Approach: ${p.approach}`,
      `What went wrong: ${p.wentWrong}`,
      `Metrics: ${p.metrics}`,
      `What I would do differently: ${p.next}`,
      `Technologies: ${p.tags.join(', ')}.`,
    ].join(' ');

    const parts = chunkText(body);
    parts.forEach((part, idx) => {
      rawChunks.push({
        id: `project-${p.slug}-${idx}`,
        sourceType: 'project',
        slug: p.slug,
        title: p.title,
        text: part,
        tags: [...p.tags, p.domain, ...p.roles],
      });
    });
  }

  for (const r of roles) {
    const body = `Role profile: ${r.label}. Summary: ${r.summary} Key skills: ${r.skills.join(', ')}. Featured projects: ${r.projectSlugs.join(', ')}.`;
    rawChunks.push({
      id: `role-${r.id}`,
      sourceType: 'role',
      title: `${r.label} Profile`,
      text: body,
      tags: [...r.skills, r.id, r.label],
    });
  }

  const resumeText = [
    `${resume.name} — ${resume.tagline} Location: ${resume.location}.`,
    `Contact: Email ${resume.email}, GitHub ${resume.github}, LinkedIn ${resume.linkedin}.`,
    `Summary: ${resume.summary}`,
    `Education: ${resume.education.map((e) => `${e.degree} at ${e.institution} (${e.period}, ${e.score})`).join('; ')}.`,
    `Skills: Languages (${resume.skills.languages.join(', ')}), Frameworks & DB (${resume.skills.frameworksAndDb.join(', ')}), Systems (${resume.skills.systemsAndTools.join(', ')}).`,
    `Achievements: ${resume.achievements.join(' ')}`,
    `Certifications: ${resume.certifications.join('; ')}.`,
  ].join(' ');

  chunkText(resumeText).forEach((part, idx) => {
    rawChunks.push({
      id: `resume-${idx}`,
      sourceType: 'resume',
      title: `${resume.name} Resume`,
      text: part,
      tags: [
        ...resume.skills.languages,
        ...resume.skills.frameworksAndDb,
        'education',
        'certifications',
        'cgpa',
      ],
    });
  });

  // Optional markdown blog posts if content/blog exists
  const blogDir = path.join(CONTENT_DIR, 'blog');
  if (fs.existsSync(blogDir)) {
    for (const file of fs.readdirSync(blogDir)) {
      if (!file.endsWith('.md') && !file.endsWith('.mdx')) continue;
      const md = fs.readFileSync(path.join(blogDir, file), 'utf-8');
      const slug = file.replace(/\.mdx?$/, '');
      chunkText(md).forEach((part, idx) => {
        rawChunks.push({
          id: `blog-${slug}-${idx}`,
          sourceType: 'blog',
          title: `Note: ${slug}`,
          text: part,
          tags: [slug, 'blog'],
        });
      });
    }
  }

  // Primary source of truth: project reports & resume docs in content/reports/
  const projectSlugs = new Set(projects.map((p) => p.slug));
  if (fs.existsSync(reportsDir)) {
    for (const file of reportFiles) {
      if (file.toLowerCase() === 'readme.md') continue;
      if (!file.endsWith('.md') && !file.endsWith('.mdx') && !file.endsWith('.txt')) continue;
      const content = fs.readFileSync(path.join(reportsDir, file), 'utf-8');
      const baseSlug = file.replace(/\.(mdx?|txt)$/, '');
      const isResumeDoc = baseSlug.toLowerCase() === 'resume';
      const matchedProject = projectSlugs.has(baseSlug)
        ? projects.find((p) => p.slug === baseSlug)
        : undefined;

      const docTitle = isResumeDoc
        ? 'Harshit Singla Resume'
        : matchedProject
        ? matchedProject.title
        : baseSlug;

      chunkMarkdownBySections(content, docTitle).forEach((part, idx) => {
        rawChunks.push({
          id: `report-${baseSlug}-${idx}`,
          sourceType: isResumeDoc ? 'resume' : 'report',
          slug: matchedProject?.slug,
          title: isResumeDoc
            ? 'Harshit Singla Resume'
            : matchedProject
            ? `${matchedProject.title} Report`
            : `Report: ${baseSlug}`,
          text: part,
          tags: isResumeDoc
            ? ['resume', 'cv', 'age', 'dob', 'birth', 'education', 'cgpa', 'skills', 'certifications', 'hobbies', 'languages']
            : matchedProject
            ? [...matchedProject.tags, 'report', baseSlug]
            : ['report', baseSlug],
        });
      });
    }
  }

  // Compute IDF across all chunks
  const df = {};
  const tokenizedChunks = rawChunks.map((chunk) => {
    const tokens = tokenize(`${chunk.title} ${chunk.tags.join(' ')} ${chunk.text}`);
    const unique = new Set(tokens);
    for (const t of unique) {
      df[t] = (df[t] ?? 0) + 1;
    }
    return { chunk, tokens };
  });

  const N = rawChunks.length || 1;
  const idf = {};
  for (const [term, count] of Object.entries(df)) {
    idf[term] = Number((Math.log((N + 1) / (count + 1)) + 1).toFixed(4));
  }

  const indexedChunks = tokenizedChunks.map(({ chunk, tokens }) => {
    const tf = {};
    for (const t of tokens) {
      tf[t] = (tf[t] ?? 0) + 1;
    }
    const sparseVector = {};
    let norm = 0;
    for (const [term, count] of Object.entries(tf)) {
      const weight = (1 + Math.log(count)) * (idf[term] ?? 1);
      sparseVector[term] = weight;
      norm += weight * weight;
    }
    norm = Math.sqrt(norm) || 1;
    for (const term of Object.keys(sparseVector)) {
      sparseVector[term] = Number((sparseVector[term] / norm).toFixed(4));
    }
    return {
      ...chunk,
      sparseVector,
    };
  });

  // Optional dense semantic embeddings at build time when GEMINI_API_KEY is set (e.g. on Vercel)
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  let embeddingModel = null;
  if (geminiKey && indexedChunks.length > 0) {
    const BATCH_SIZE = 50;
    for (let i = 0; i < indexedChunks.length; i += BATCH_SIZE) {
      const batch = indexedChunks.slice(i, i + BATCH_SIZE);
      const texts = batch.map((c) => `${c.title}\n${c.text}`);
      const result = await embedBatchWithGemini(texts, geminiKey);
      if (!result) break;
      embeddingModel = result.model;
      result.vectors.forEach((vec, idx) => {
        // Round to 5 decimals to keep rag-index.json compact
        batch[idx].embedding = vec.map((v) => Number(v.toFixed(5)));
      });
    }
  }

  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(
    OUTPUT_PATH,
    JSON.stringify(
      {
        version: 2,
        generatedAt: new Date().toISOString(),
        embeddingModel,
        chunkCount: indexedChunks.length,
        idf,
        chunks: indexedChunks,
      },
      null,
      2
    )
  );
  console.log(
    `[rag-index] Indexed ${indexedChunks.length} chunks (${
      embeddingModel ? `dense:${embeddingModel} + sparse` : 'sparse-only'
    }) -> public/rag-index.json`
  );
}

main();
