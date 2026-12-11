const STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'for', 'from', 'has', 'he',
  'in', 'is', 'it', 'its', 'of', 'on', 'or', 'that', 'the', 'to', 'was', 'were',
  'will', 'with', 'you', 'your', 'i', 'my', 'me', 'we', 'our', 'this', 'what',
  'which', 'who', 'how', 'when', 'where', 'why', 'can', 'could', 'would', 'should',
]);

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+#./-]+/g, ' ')
    .split(/\s+/)
    .map((t) => t.replace(/^[./-]+|[./-]+$/g, ''))
    .filter((t) => t.length > 1 && !STOP_WORDS.has(t));
}

export function buildSparseQueryVector(
  query: string,
  idf: Record<string, number>
): Record<string, number> {
  const tokens = tokenize(query);
  if (tokens.length === 0) return {};

  const tf: Record<string, number> = {};
  for (const token of tokens) {
    tf[token] = (tf[token] ?? 0) + 1;
  }

  const vec: Record<string, number> = {};
  let norm = 0;
  for (const [term, count] of Object.entries(tf)) {
    const weight = (1 + Math.log(count)) * (idf[term] ?? 1.5);
    vec[term] = weight;
    norm += weight * weight;
  }

  norm = Math.sqrt(norm) || 1;
  for (const term of Object.keys(vec)) {
    vec[term] /= norm;
  }
  return vec;
}

export function cosineSparse(
  a: Record<string, number>,
  b: Record<string, number>
): number {
  let dot = 0;
  for (const [term, weight] of Object.entries(a)) {
    if (b[term] !== undefined) {
      dot += weight * b[term];
    }
  }
  return dot;
}

export function cosineDense(a: number[], b: number[]): number {
  if (a.length !== b.length || a.length === 0) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}
