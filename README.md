# Harshit Singla — Portfolio

Single-page AI/ML, Systems, and Full-Stack portfolio built with **Next.js 14 App Router**, **TypeScript**, **Tailwind CSS**, and **Framer Motion**.

## Single Source of Truth
All network nodes, bento cards, case studies, role-tailored resumes, and the RAG index are generated from:
- `content/projects.json`
- `content/roles.json`
- `content/resume.json`

## Modular RAG Architecture
- **Build-time indexer (`scripts/build-rag-index.mjs`)**: Chunks `projects.json`, `roles.json`, `resume.json`, and optional `content/blog/*.md` into ~300-token chunks with sparse TF-IDF vectors (`public/rag-index.json`).
- **Retriever (`src/lib/rag/retriever.ts`)**: Supports hybrid sparse + dense cosine scoring (`embedding?: number[]` ready for future OpenAI/Gemini/Transformers.js embeddings or external vector DBs).
- **Static & Server modes**:
  - **GitHub Pages**: Uses the local browser RAG retriever over `public/rag-index.json` (or `NEXT_PUBLIC_RAG_API_URL` if pointed at an external Render/Vercel API).
  - **Vercel / Render**: Uses `/api/chat` (`src/app/api/chat/route.ts`) with per-IP rate limiting, top-4 retrieval, optional `GEMINI_API_KEY` or `OPENAI_API_KEY`, and automatic local-RAG fallback.
- The RAG assistant trigger (`[rag: ask]`) is placed discreetly in the footer.

## Scripts
```bash
npm run dev            # Local development
npm run build:rag      # Rebuild public/rag-index.json
npm run build          # Standard Next.js build (Vercel / Render)
npm run build:gh-pages # Static export build -> out/ (GitHub Pages)
npm run build:pdfs     # Generate role PDFs into public/resumes/ (requires playwright)
```
