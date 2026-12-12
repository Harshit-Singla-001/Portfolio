import { buildSparseQueryVector, cosineDense, cosineSparse, tokenize } from './tokenizer';
import type { RagChunk, RagIndex, RagSource } from './types';

export interface RetrievedChunk {
  chunk: RagChunk;
  score: number;
}

const QUERY_SYNONYMS: Record<string, string[]> = {
  age: ['birth', 'dob', 'born', 'date'],
  old: ['birth', 'dob', 'age'],
  dob: ['birth', 'date', 'age'],
  college: ['institution', 'cgc', 'education', 'btech', 'degree'],
  university: ['institution', 'cgc', 'education', 'btech'],
  school: ['institution', 'matriculation', 'intermediate', 'cbse'],
  marks: ['score', 'cgpa', 'percentage'],
  gpa: ['cgpa', 'score'],
  grade: ['cgpa', 'score', 'percentage'],
  hobby: ['hobbies', 'interests'],
  stack: ['skills', 'languages', 'frameworks', 'technologies'],
  contact: ['email', 'linkedin', 'github', 'location'],
};

function expandQuery(query: string): string {
  const tokens = tokenize(query);
  const extras: string[] = [];
  for (const t of tokens) {
    if (QUERY_SYNONYMS[t]) {
      extras.push(...QUERY_SYNONYMS[t]);
    }
  }
  return extras.length > 0 ? `${query} ${extras.join(' ')}` : query;
}

/**
 * Modular Hybrid Retriever:
 * - Uses dense cosine similarity if queryEmbedding + chunk embeddings are present
 * - Combines with sparse TF-IDF cosine + exact tag/title boost + query synonym expansion
 * - Designed so a future reranker or external vector DB can drop in cleanly
 */
export function retrieveTopChunks(
  index: RagIndex,
  query: string,
  topK = 4,
  queryEmbedding?: number[]
): RetrievedChunk[] {
  const expandedQuery = expandQuery(query);
  const queryVec = buildSparseQueryVector(expandedQuery, index.idf);
  const queryTokens = new Set(tokenize(expandedQuery));

  const scored = index.chunks.map((chunk) => {
    const sparseScore = cosineSparse(queryVec, chunk.sparseVector);
    const denseScore =
      queryEmbedding && chunk.embedding
        ? cosineDense(queryEmbedding, chunk.embedding)
        : 0;

    let tagBoost = 0;
    const lowerTitle = chunk.title.toLowerCase();
    for (const token of Array.from(queryTokens)) {
      if (lowerTitle.includes(token)) tagBoost += 0.14;
      if (chunk.tags.some((t) => t.toLowerCase().includes(token))) tagBoost += 0.1;
    }

    const combined =
      queryEmbedding && chunk.embedding
        ? denseScore * 0.65 + sparseScore * 0.25 + Math.min(tagBoost, 0.35)
        : sparseScore * 0.78 + Math.min(tagBoost, 0.35);

    return { chunk, score: combined };
  });

  return scored
    .filter((item) => item.score > 0.03)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}

export function extractSources(retrieved: RetrievedChunk[]): RagSource[] {
  const seen = new Set<string>();
  const sources: RagSource[] = [];

  for (const { chunk, score } of retrieved) {
    const key = chunk.slug ? `project:${chunk.slug}` : `${chunk.sourceType}:${chunk.title}`;
    if (seen.has(key)) continue;
    seen.add(key);
    sources.push({
      slug: chunk.slug,
      title: chunk.title,
      sourceType: chunk.sourceType,
      url: chunk.url,
      score: Number(score.toFixed(3)),
    });
  }
  return sources;
}

/**
 * Deterministic local grounded synthesizer when no external LLM API is configured.
 * Answers strictly from retrieved chunks and cites project slugs.
 */
export function synthesizeLocalAnswer(query: string, retrieved: RetrievedChunk[]): string {
  const cleanQ = query.trim().toLowerCase();
  if (/^(hi|hello|hey|hii|yo|hola)[!?.]*$/.test(cleanQ)) {
    return (
      "Hi! I'm Harshit Singla's portfolio assistant. Ask me about his projects " +
      '([task-manager], [ai-miniproject], [customer-segmentation], [online-crime-reporting]), ' +
      'his tech stack, or his B.Tech AI & Data Science background.'
    );
  }

  if (retrieved.length === 0) {
    return (
      "I couldn't find a direct match in Harshit Singla's portfolio index for that query. " +
      'Try asking about [task-manager], [ai-miniproject], [customer-segmentation], [online-crime-reporting], or his skills.'
    );
  }

  const lines: string[] = [];
  const top = retrieved[0];

  lines.push(`**${top.chunk.title}**`);

  const seenBullets = new Set<string>();
  for (const { chunk } of retrieved.slice(0, 3)) {
    const cleanedText = chunk.text
      .replace(/#{1,6}\s*/g, '')
      .replace(/\s*---\s*/g, ' ')
      .trim();

    const sentences = cleanedText
      .split(/(?<=[.!?])\s+(?=[A-Z0-9*])/)
      .map((s) => s.trim())
      .filter((s) => s.length > 25 && s.length < 320);

    const qTokens = new Set(tokenize(query));
    let bestSentence = sentences[0] ?? cleanedText.slice(0, 220);
    let bestHits = -1;

    for (const s of sentences) {
      const sTokens = tokenize(s);
      const hits = sTokens.filter((t) => qTokens.has(t)).length;
      if (hits > bestHits) {
        bestHits = hits;
        bestSentence = s;
      }
    }

    if (!seenBullets.has(bestSentence)) {
      seenBullets.add(bestSentence);
      const cite = chunk.slug ? ` [${chunk.slug}]` : '';
      lines.push(`- ${bestSentence}${cite}`);
    }
  }

  return lines.join('\n');
}
