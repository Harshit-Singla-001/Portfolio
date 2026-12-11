export interface RagChunk {
  id: string;
  sourceType: 'project' | 'role' | 'resume' | 'blog' | 'report';
  slug?: string;
  title: string;
  text: string;
  tags: string[];
  url?: string;
  /** Sparse TF-IDF term weights (term -> weight), always available without external keys */
  sparseVector: Record<string, number>;
  /** Optional dense embedding vector populated when an embedding provider is configured */
  embedding?: number[];
}

export interface RagIndex {
  version: number;
  generatedAt: string;
  chunkCount: number;
  idf: Record<string, number>;
  chunks: RagChunk[];
}

export interface RagSource {
  slug?: string;
  title: string;
  sourceType: RagChunk['sourceType'];
  url?: string;
  score: number;
}

export interface RagQueryResult {
  answer: string;
  sources: RagSource[];
  mode: 'api' | 'local-rag';
}
