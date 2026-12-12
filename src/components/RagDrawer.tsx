'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Send, Sparkles, Trash2, X } from 'lucide-react';
import { retrieveTopChunks, synthesizeLocalAnswer } from '@/lib/rag/retriever';
import type { RagIndex } from '@/lib/rag/types';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

const STORAGE_KEY = 'hs_portfolio_chat_v1';
const MAX_STORED_MESSAGES = 24;
const CONTEXT_WINDOW_TURNS = 8;

const SUGGESTED_PROMPTS = [
  'What went wrong in the Windows Task Manager project?',
  'Explain the Image Manager hybrid architecture.',
  'Summarize Harshit’s AI, ML, and full-stack experience.',
];

const KNOWN_SLUGS = new Set([
  'task-manager',
  'ai-miniproject',
  'customer-segmentation',
  'online-crime-reporting',
  'library-management-dbms',
  'python-image-manager',
]);

function renderInlineMarkdown(text: string, onNavigate?: () => void): React.ReactNode[] {
  const tokenRegex =
    /(\[[^\]]+\]\(https?:\/\/[^)]+\)|https?:\/\/[^\s)]+|\*\*[^*]+\*\*|`[^`]+`|\[[a-z0-9-]+\])/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, i) => {
    if (!part) return null;

    // Markdown link: [label](https://...)
    const mdLink = part.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/);
    if (mdLink) {
      return (
        <a
          key={i}
          href={mdLink[2]}
          target="_blank"
          rel="noreferrer"
          className="font-medium text-secondary underline decoration-secondary/50 underline-offset-2 hover:text-accent"
        >
          {mdLink[1]}
        </a>
      );
    }

    // Bare URL: https://...
    if (/^https?:\/\/[^\s)]+$/.test(part)) {
      const cleanUrl = part.replace(/[.,;!?]+$/, '');
      const trailing = part.slice(cleanUrl.length);
      return (
        <React.Fragment key={i}>
          <a
            href={cleanUrl}
            target="_blank"
            rel="noreferrer"
            className="break-all font-medium text-secondary underline decoration-secondary/50 underline-offset-2 hover:text-accent"
          >
            {cleanUrl}
          </a>
          {trailing}
        </React.Fragment>
      );
    }

    // Project slug citation: [task-manager]
    const slugMatch = part.match(/^\[([a-z0-9-]+)\]$/);
    if (slugMatch && KNOWN_SLUGS.has(slugMatch[1])) {
      return (
        <Link
          key={i}
          href={`/projects/${slugMatch[1]}`}
          onClick={onNavigate}
          className="mx-0.5 inline-block rounded border border-accent/40 bg-accent/10 px-1.5 py-0.5 font-mono text-[10px] text-accent hover:bg-accent/20"
        >
          /{slugMatch[1]}
        </Link>
      );
    }

    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={i} className="font-semibold text-text">
          {part.slice(2, -2)}
        </strong>
      );
    }

    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={i}
          className="rounded bg-surface-elevated px-1 py-0.5 font-mono text-[11px] text-accent"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

function FormattedMessage({
  content,
  onNavigate,
}: {
  content: string;
  onNavigate?: () => void;
}) {
  const lines = content.split('\n');
  const elements: React.ReactNode[] = [];
  let listItems: { ordered: boolean; text: string }[] = [];

  const flushList = (keyPrefix: number) => {
    if (listItems.length === 0) return;
    const isOrdered = listItems[0].ordered;
    const Tag = isOrdered ? 'ol' : 'ul';
    elements.push(
      <Tag
        key={`list-${keyPrefix}`}
        className={`my-1.5 space-y-1 pl-4 ${isOrdered ? 'list-decimal' : 'list-disc'}`}
      >
        {listItems.map((item, idx) => (
          <li key={idx} className="leading-relaxed">
            {renderInlineMarkdown(item.text, onNavigate)}
          </li>
        ))}
      </Tag>
    );
    listItems = [];
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(idx);
      return;
    }

    const bulletMatch = line.match(/^[-*•]\s+(.+)$/);
    const orderedMatch = line.match(/^\d+\.\s+(.+)$/);

    if (bulletMatch) {
      if (listItems.length > 0 && listItems[0].ordered) flushList(idx);
      listItems.push({ ordered: false, text: bulletMatch[1] });
      return;
    }

    if (orderedMatch) {
      if (listItems.length > 0 && !listItems[0].ordered) flushList(idx);
      listItems.push({ ordered: true, text: orderedMatch[1] });
      return;
    }

    flushList(idx);

    const headingMatch = line.match(/^#{1,4}\s+(.+)$/);
    if (headingMatch) {
      elements.push(
        <p key={`h-${idx}`} className="mt-2 font-mono text-xs font-semibold text-accent">
          {renderInlineMarkdown(headingMatch[1], onNavigate)}
        </p>
      );
      return;
    }

    elements.push(
      <p key={`p-${idx}`} className="leading-relaxed">
        {renderInlineMarkdown(line, onNavigate)}
      </p>
    );
  });

  flushList(lines.length);
  return <div className="space-y-1.5">{elements}</div>;
}

interface RagDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function RagDrawer({ open, onClose }: RagDrawerProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const indexRef = useRef<RagIndex | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  // Restore compact conversation history from sessionStorage
  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as { r: 'u' | 'a'; c: string }[];
      if (Array.isArray(parsed)) {
        setMessages(
          parsed.map((item, idx) => ({
            id: `restored-${idx}`,
            role: item.r === 'u' ? 'user' : 'assistant',
            content: item.c,
          }))
        );
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Persist compact history to sessionStorage whenever messages settle
  useEffect(() => {
    if (loading) return;
    try {
      const compact = messages
        .filter((m) => m.content.trim().length > 0)
        .slice(-MAX_STORED_MESSAGES)
        .map((m) => ({
          r: m.role === 'user' ? 'u' : 'a',
          c: m.content,
        }));
      if (compact.length > 0) {
        window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(compact));
      } else {
        window.sessionStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [messages, loading]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const clearHistory = () => {
    setMessages([]);
    try {
      window.sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const loadLocalIndex = async (): Promise<RagIndex> => {
    if (indexRef.current) return indexRef.current;
    const base = process.env.NEXT_PUBLIC_BASE_PATH || '';
    const res = await fetch(`${base}/rag-index.json`);
    const data = (await res.json()) as RagIndex;
    indexRef.current = data;
    return data;
  };

  const askQuestion = async (rawQuery: string) => {
    const query = rawQuery.trim();
    if (!query || loading) return;

    const historyPayload = messages
      .filter((m) => m.content.trim().length > 0)
      .slice(-CONTEXT_WINDOW_TURNS)
      .map((m) => ({ role: m.role, content: m.content.slice(0, 800) }));

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: query,
    };
    const assistantId = `a-${Date.now()}`;
    setMessages((prev) => [
      ...prev,
      userMsg,
      { id: assistantId, role: 'assistant', content: '' },
    ]);
    setInput('');
    setLoading(true);

    try {
      const apiEndpoint = process.env.NEXT_PUBLIC_RAG_API_URL || '/api/chat';
      let handledByApi = false;

      try {
        const res = await fetch(apiEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query, history: historyPayload }),
        });

        if (res.ok && res.body) {
          handledByApi = true;
          const reader = res.body.getReader();
          const decoder = new TextDecoder();
          let buffer = '';

          while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() ?? '';

            for (const line of lines) {
              if (!line.trim()) continue;
              const event = JSON.parse(line) as {
                type: 'meta' | 'token' | 'done';
                content?: string;
              };
              if (event.type === 'token' && event.content) {
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantId
                      ? { ...m, content: m.content + event.content }
                      : m
                  )
                );
              }
            }
          }
        }
      } catch {
        // Fallback to local RAG
      }

      if (!handledByApi) {
        const index = await loadLocalIndex();
        const retrieved = retrieveTopChunks(index, query, 4);
        const answer = synthesizeLocalAnswer(query, retrieved);

        const tokens = answer.split(/(\s+)/);
        for (const token of tokens) {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId ? { ...m, content: m.content + token } : m
            )
          );
          await new Promise((r) => setTimeout(r, 10));
        }
      }
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-end bg-black/50 p-4 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Harshit's AI Assistant"
      onClick={onClose}
    >
      <div
        className="card-base flex h-[78vh] w-full max-w-lg flex-col overflow-hidden bg-surface shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-accent" />
            <div>
              <h2 className="font-mono text-xs font-semibold text-text">
                Harshit&apos;s AI Assistant
              </h2>
              <p className="font-mono text-[10px] text-muted">
                Ask about projects, skills &amp; experience
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {messages.length > 0 && (
              <button
                type="button"
                onClick={clearHistory}
                aria-label="Clear chat history"
                title="Clear chat"
                className="rounded p-1.5 text-muted hover:text-text"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close AI assistant"
              className="rounded p-1 text-muted hover:text-text"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          {messages.length === 0 && (
            <div className="space-y-3">
              <p className="text-xs text-muted">
                Ask anything about Harshit&apos;s projects, metrics, bugs fixed, or skills.
              </p>
              <div className="flex flex-col gap-2">
                {SUGGESTED_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => askQuestion(prompt)}
                    className="rounded-lg border border-border bg-bg px-3 py-2 text-left text-xs text-text transition-colors duration-fast hover:border-accent/50"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`rounded-lg border p-3 text-sm ${
                msg.role === 'user'
                  ? 'ml-8 border-secondary/40 bg-secondary/10 text-text'
                  : 'mr-4 border-border bg-bg text-text'
              }`}
            >
              {msg.content ? (
                msg.role === 'assistant' ? (
                  <FormattedMessage content={msg.content} onNavigate={onClose} />
                ) : (
                  <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                )
              ) : (
                <p className="font-mono text-xs text-muted">
                  {loading ? 'retrieving…' : ''}
                </p>
              )}
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            askQuestion(input);
          }}
          className="flex items-center gap-2 border-t border-border p-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about a project, stack, or metric..."
            className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-xs text-text placeholder:text-muted focus:border-accent focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label="Send query"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent text-slate-950 disabled:opacity-40"
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
}
