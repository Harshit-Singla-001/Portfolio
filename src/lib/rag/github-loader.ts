import { buildSparseQueryVector, tokenize } from './tokenizer';
import type { Project } from '@/types/portfolio';
import type { RagChunk } from './types';

interface CacheEntry {
  text: string;
  url: string;
  fetchedAt: number;
}

const CACHE_TTL_MS = 5 * 60 * 1000;
const reportCache = new Map<string, CacheEntry>();

function toRawGitHubUrl(url: string): string {
  const blobMatch = url.match(
    /^https?:\/\/github\.com\/([^/]+)\/([^/]+)\/blob\/([^/]+)\/(.+)$/
  );
  if (blobMatch) {
    const [, owner, repo, branch, filePath] = blobMatch;
    return `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${filePath}`;
  }
  return url;
}

function parseRepoSlug(githubUrl: string): { owner: string; repo: string } | null {
  const match = githubUrl.match(/^https?:\/\/github\.com\/([^/]+)\/([^/#?]+)\/?$/);
  if (!match) return null;
  return { owner: match[1], repo: match[2] };
}

function chunkReportText(text: string, maxChars = 1100, overlap = 150): string[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  if (clean.length <= maxChars) return [clean];

  const chunks: string[] = [];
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

async function fetchTextWithCache(url: string): Promise<string | null> {
  const cached = reportCache.get(url);
  if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
    return cached.text;
  }

  const headers: Record<string, string> = {
    Accept: 'text/plain, text/markdown, application/vnd.github.raw',
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  try {
    const res = await fetch(url, { headers, signal: AbortSignal.timeout(4500) });
    if (!res.ok) return null;
    const text = await res.text();
    if (!text.trim()) return null;
    reportCache.set(url, { text, url, fetchedAt: Date.now() });
    return text;
  } catch {
    return null;
  }
}

async function fetchCandidateUrls(urls: string[]): Promise<{ text: string; url: string } | null> {
  for (const url of urls) {
    const text = await fetchTextWithCache(url);
    if (text) return { text, url };
  }
  return null;
}

export async function fetchGitHubReportChunks(
  query: string,
  projects: Project[],
  idf: Record<string, number>
): Promise<RagChunk[]> {
  const qTokens = new Set(tokenize(query));
  const reportsRepo = process.env.GITHUB_REPORTS_REPO?.trim();
  const reportsBranch = process.env.GITHUB_REPORTS_BRANCH?.trim() || 'main';

  // Identify up to 2 most relevant projects mentioned in the query
  const matchedProjects = projects
    .map((p) => {
      const haystack = `${p.slug} ${p.title} ${p.tags.join(' ')}`.toLowerCase();
      let hits = 0;
      for (const token of Array.from(qTokens)) {
        if (haystack.includes(token)) hits++;
      }
      return { project: p, hits };
    })
    .filter((m) => m.hits > 0)
    .sort((a, b) => b.hits - a.hits)
    .slice(0, 2)
    .map((m) => m.project);

  const dynamicChunks: RagChunk[] = [];

  for (const project of matchedProjects) {
    const candidates: string[] = [];

    if (project.links.report) {
      candidates.push(toRawGitHubUrl(project.links.report));
    }

    if (reportsRepo) {
      candidates.push(
        `https://raw.githubusercontent.com/${reportsRepo}/${reportsBranch}/reports/${project.slug}.md`,
        `https://raw.githubusercontent.com/${reportsRepo}/${reportsBranch}/${project.slug}.md`
      );
    }

    const repoInfo = parseRepoSlug(project.links.github);
    if (repoInfo) {
      candidates.push(
        `https://raw.githubusercontent.com/${repoInfo.owner}/${repoInfo.repo}/main/REPORT.md`,
        `https://raw.githubusercontent.com/${repoInfo.owner}/${repoInfo.repo}/main/README.md`
      );
    }

    if (candidates.length === 0) continue;

    const fetched = await fetchCandidateUrls(candidates);
    if (!fetched) continue;

    const parts = chunkReportText(fetched.text);
    parts.forEach((part, idx) => {
      dynamicChunks.push({
        id: `gh-report-${project.slug}-${idx}`,
        sourceType: 'report',
        slug: project.slug,
        title: `${project.title} (GitHub Report)`,
        text: part,
        tags: [...project.tags, 'github', 'report'],
        url: fetched.url,
        sparseVector: buildSparseQueryVector(part, idf),
      });
    });
  }

  // Also check if resume.md is requested and hosted in GITHUB_REPORTS_REPO
  const asksResume = ['resume', 'cv', 'cgpa', 'education', 'certifications', 'skills'].some((k) =>
    qTokens.has(k)
  );
  if (asksResume && reportsRepo) {
    const fetched = await fetchCandidateUrls([
      `https://raw.githubusercontent.com/${reportsRepo}/${reportsBranch}/resume.md`,
      `https://raw.githubusercontent.com/${reportsRepo}/${reportsBranch}/README.md`,
    ]);
    if (fetched) {
      chunkReportText(fetched.text).forEach((part, idx) => {
        dynamicChunks.push({
          id: `gh-resume-${idx}`,
          sourceType: 'resume',
          title: 'GitHub Resume Document',
          text: part,
          tags: ['resume', 'github'],
          url: fetched.url,
          sparseVector: buildSparseQueryVector(part, idf),
        });
      });
    }
  }

  return dynamicChunks;
}
