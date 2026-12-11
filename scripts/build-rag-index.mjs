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

function main() {
  const projects = readJson('projects.json');
  const roles = readJson('roles.json');
  const resume = readJson('resume.json');

  const rawChunks = [];

  for (const p of projects) {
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

  // Optional project reports & resume docs in content/reports/
  const reportsDir = path.join(CONTENT_DIR, 'reports');
  const projectSlugs = new Set(projects.map((p) => p.slug));
  if (fs.existsSync(reportsDir)) {
    for (const file of fs.readdirSync(reportsDir)) {
      if (file.toLowerCase() === 'readme.md') continue;
      if (!file.endsWith('.md') && !file.endsWith('.mdx') && !file.endsWith('.txt')) continue;
      const content = fs.readFileSync(path.join(reportsDir, file), 'utf-8');
      const baseSlug = file.replace(/\.(mdx?|txt)$/, '');
      const matchedProject = projectSlugs.has(baseSlug)
        ? projects.find((p) => p.slug === baseSlug)
        : undefined;

      chunkText(content).forEach((part, idx) => {
        rawChunks.push({
          id: `report-${baseSlug}-${idx}`,
          sourceType: 'report',
          slug: matchedProject?.slug,
          title: matchedProject ? `${matchedProject.title} Report` : `Report: ${baseSlug}`,
          text: part,
          tags: matchedProject ? [...matchedProject.tags, 'report', baseSlug] : ['report', baseSlug],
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

  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(
    OUTPUT_PATH,
    JSON.stringify(
      {
        version: 1,
        generatedAt: new Date().toISOString(),
        chunkCount: indexedChunks.length,
        idf,
        chunks: indexedChunks,
      },
      null,
      2
    )
  );
  console.log(`[rag-index] Indexed ${indexedChunks.length} chunks -> public/rag-index.json`);
}

main();
