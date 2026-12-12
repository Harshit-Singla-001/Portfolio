import fs from 'node:fs';
import path from 'node:path';
import { NextRequest } from 'next/server';
import { projects, resume } from '@/lib/data';
import { fetchGitHubReportChunks } from '@/lib/rag/github-loader';
import { extractSources, retrieveTopChunks, synthesizeLocalAnswer } from '@/lib/rag/retriever';
import type { RagIndex } from '@/lib/rag/types';

// Simple per-IP sliding-window rate limiter (20 req/min)
const rateMap = new Map<string, number[]>();
const WINDOW_MS = 60_000;
const MAX_REQUESTS = 20;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = (rateMap.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (timestamps.length >= MAX_REQUESTS) {
    rateMap.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  rateMap.set(ip, timestamps);
  return false;
}

function loadRagIndex(): RagIndex {
  const indexPath = path.join(process.cwd(), 'public', 'rag-index.json');
  return JSON.parse(fs.readFileSync(indexPath, 'utf-8')) as RagIndex;
}

async function embedQueryWithGemini(
  query: string,
  preferredModel?: string | null
): Promise<number[] | undefined> {
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  if (!geminiKey) return undefined;

  const models = Array.from(
    new Set(
      [
        preferredModel,
        process.env.GEMINI_EMBEDDING_MODEL,
        'text-embedding-004',
        'gemini-embedding-001',
      ].filter((m): m is string => Boolean(m))
    )
  );

  for (const model of models) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:embedContent?key=${geminiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: `models/${model}`,
            content: { parts: [{ text: query }] },
          }),
          signal: AbortSignal.timeout(4000),
        }
      );
      if (!res.ok) continue;
      const data = await res.json();
      if (Array.isArray(data?.embedding?.values)) {
        return data.embedding.values as number[];
      }
    } catch {
      // Fall back to sparse retrieval
    }
  }
  return undefined;
}

interface HistoryTurn {
  role: 'user' | 'assistant';
  content: string;
}

async function callExternalLlm(
  query: string,
  context: string,
  history: HistoryTurn[] = []
): Promise<string | null> {
  const today = new Date().toISOString().slice(0, 10);
  const systemPrompt =
    "You are Harshit Singla's portfolio assistant. Answer ONLY using facts present in the provided context, " +
    'but you SHOULD reason, combine facts across chunks, and perform simple derivations (such as computing age from Date of Birth, summarizing skills across projects, or comparing projects). ' +
    `Today's date is ${today}. ` +
    'Be concise, helpful, and cite project slugs in brackets like [task-manager] when referencing a project. ' +
    'Only say the context does not contain the answer if the topic is genuinely unrelated or absent.';

  const geminiKey = process.env.GEMINI_API_KEY;
  const geminiModel = process.env.GEMINI_MODEL || 'gemini-2.5-flash-lite';
  if (geminiKey) {
    try {
      const contents = [
        ...history.map((turn) => ({
          role: turn.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: turn.content }],
        })),
        {
          role: 'user',
          parts: [{ text: `Context:\n${context}\n\nQuestion: ${query}` }],
        },
      ];

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent?key=${geminiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents,
            generationConfig: { temperature: 0.2, maxOutputTokens: 500 },
          }),
        }
      );
      if (res.ok) {
        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) return text;
      }
    } catch {
      // Fall through to OpenAI or local fallback
    }
  }

  const openaiKey = process.env.OPENAI_API_KEY;
  if (openaiKey) {
    try {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
          temperature: 0.2,
          max_tokens: 500,
          messages: [
            { role: 'system', content: systemPrompt },
            ...history.map((turn) => ({ role: turn.role, content: turn.content })),
            { role: 'user', content: `Context:\n${context}\n\nQuestion: ${query}` },
          ],
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const text = data?.choices?.[0]?.message?.content;
        if (text) return text;
      }
    } catch {
      // Fall through to local fallback
    }
  }

  return null;
}

const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || '*';

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };
}

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: corsHeaders() });
}

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip') ||
    'unknown';

  if (isRateLimited(ip)) {
    return new Response(
      JSON.stringify({ error: 'Rate limit exceeded. Please wait a minute.' }),
      { status: 429, headers: { 'Content-Type': 'application/json', ...corsHeaders() } }
    );
  }

  let query = '';
  let history: HistoryTurn[] = [];
  try {
    const body = await req.json();
    query = typeof body?.query === 'string' ? body.query.trim().slice(0, 500) : '';
    if (Array.isArray(body?.history)) {
      history = body.history
        .filter(
          (item: unknown): item is HistoryTurn =>
            Boolean(item) &&
            typeof item === 'object' &&
            ((item as HistoryTurn).role === 'user' || (item as HistoryTurn).role === 'assistant') &&
            typeof (item as HistoryTurn).content === 'string'
        )
        .slice(-8)
        .map((item: HistoryTurn) => ({
          role: item.role,
          content: item.content.trim().slice(0, 800),
        }));
    }
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON body' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json', ...corsHeaders() },
    });
  }

  if (!query) {
    return new Response(JSON.stringify({ error: 'Query is required' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json', ...corsHeaders() },
    });
  }

  const lastUserTurn = [...history].reverse().find((t) => t.role === 'user')?.content;
  const retrievalQuery =
    query.split(/\s+/).length <= 6 && lastUserTurn ? `${lastUserTurn} ${query}` : query;

  const baseIndex = loadRagIndex() as RagIndex & { embeddingModel?: string | null };
  const hasDenseEmbeddings = Boolean(baseIndex.chunks[0]?.embedding?.length);
  const queryEmbedding = hasDenseEmbeddings
    ? await embedQueryWithGemini(retrievalQuery, baseIndex.embeddingModel)
    : undefined;

  const githubChunks = await fetchGitHubReportChunks(retrievalQuery, projects, baseIndex.idf);
  const combinedIndex: RagIndex =
    githubChunks.length > 0
      ? { ...baseIndex, chunks: [...githubChunks, ...baseIndex.chunks] }
      : baseIndex;

  const retrieved = retrieveTopChunks(combinedIndex, retrievalQuery, 6, queryEmbedding);
  const sources = extractSources(retrieved);

  // Always include a compact profile baseline so general/personal/contact questions always have core context
  const profileBaseline =
    `Profile Baseline: ${resume.name} — ${resume.tagline} ` +
    `Location: ${resume.location}. Email: ${resume.email}. GitHub: ${resume.github}. LinkedIn: ${resume.linkedin}. ` +
    `Education: ${resume.education.map((e) => `${e.degree} at ${e.institution} (${e.period}, ${e.score})`).join('; ')}. ` +
    `Skills: ${[...resume.skills.languages, ...resume.skills.frameworksAndDb, ...resume.skills.systemsAndTools].join(', ')}. ` +
    `Certifications: ${resume.certifications.join('; ')}. ` +
    `Achievements: ${resume.achievements.join(' ')}`;

  const context = [
    profileBaseline,
    ...retrieved.map(
      ({ chunk }, i) =>
        `[${i + 1}] (${chunk.sourceType}${chunk.slug ? `:${chunk.slug}` : ''}) ${chunk.title}\n${chunk.text}`
    ),
  ].join('\n\n');

  const llmAnswer = await callExternalLlm(query, context, history);
  const answer = llmAnswer ?? synthesizeLocalAnswer(query, retrieved);
  const mode = llmAnswer ? 'api' : 'local-rag';

  const encoder = new TextEncoder();
  const words = answer.split(/(\s+)/);

  const stream = new ReadableStream({
    async start(controller) {
      controller.enqueue(
        encoder.encode(JSON.stringify({ type: 'meta', sources, mode }) + '\n')
      );
      for (const token of words) {
        controller.enqueue(
          encoder.encode(JSON.stringify({ type: 'token', content: token }) + '\n')
        );
        await new Promise((r) => setTimeout(r, 12));
      }
      controller.enqueue(encoder.encode(JSON.stringify({ type: 'done' }) + '\n'));
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'application/x-ndjson; charset=utf-8',
      'Cache-Control': 'no-store',
      ...corsHeaders(),
    },
  });
}
