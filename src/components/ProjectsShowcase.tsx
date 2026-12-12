'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ExternalLink, Github, Play, Terminal } from 'lucide-react';
import { DOMAIN_META, projects } from '@/lib/data';
import type { DomainId } from '@/types/portfolio';

const DOMAIN_ORDER: DomainId[] = ['ai', 'ml', 'fs', 'os'];

export function ProjectsShowcase() {
  const [activeDomain, setActiveDomain] = useState<DomainId | 'all'>('all');

  const filtered = useMemo(() => {
    if (activeDomain === 'all') return projects;
    return projects.filter((p) => p.domain === activeDomain);
  }, [activeDomain]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-mono text-xs text-muted transition-colors duration-fast hover:text-accent"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to home
          </Link>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-text sm:text-4xl">
            Projects Showcase
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted sm:text-base">
            Detailed engineering breakdowns, architecture choices, metrics, and lessons learned
            across all AI/ML, full-stack, DBMS, and systems projects.
          </p>
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter projects by domain">
          <button
            type="button"
            onClick={() => setActiveDomain('all')}
            className={`rounded-lg border px-3 py-1.5 font-mono text-xs transition-colors duration-fast ${
              activeDomain === 'all'
                ? 'border-accent bg-accent/15 text-accent'
                : 'border-border bg-surface text-muted hover:text-text'
            }`}
          >
            All ({projects.length})
          </button>
          {DOMAIN_ORDER.map((id) => {
            const count = projects.filter((p) => p.domain === id).length;
            const active = activeDomain === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveDomain(active ? 'all' : id)}
                className={`rounded-lg border px-3 py-1.5 font-mono text-xs transition-colors duration-fast ${
                  active
                    ? 'border-accent bg-accent/15 text-accent'
                    : 'border-border bg-surface text-muted hover:text-text'
                }`}
              >
                {DOMAIN_META[id].shortLabel} ({count})
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-6">
        {filtered.map((project) => (
          <article key={project.slug} className="card-base p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
              <div>
                <p className="font-mono text-xs text-secondary">
                  {DOMAIN_META[project.domain].label}
                  {project.timeframe ? ` · ${project.timeframe}` : ''}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-2.5">
                  <h2 className="text-xl font-bold tracking-tight text-text sm:text-2xl">
                    {project.title}
                  </h2>

                  {project.links.github && (
                    <a
                      href={project.links.github}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-bg px-2.5 py-1 text-xs font-medium text-text transition-colors duration-fast hover:border-accent/50 hover:text-accent"
                    >
                      <Github className="h-3.5 w-3.5" />
                      GitHub
                    </a>
                  )}
                  {project.links.live && (
                    <a
                      href={project.links.live}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-accent/50 bg-accent/10 px-2.5 py-1 text-xs font-medium text-accent transition-colors duration-fast hover:bg-accent/20"
                    >
                      <Terminal className="h-3.5 w-3.5" />
                      Live
                    </a>
                  )}
                  {project.links.demo && (
                    <a
                      href={project.links.demo}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-bg px-2.5 py-1 text-xs font-medium text-text transition-colors duration-fast hover:border-secondary/60"
                    >
                      <Play className="h-3.5 w-3.5" />
                      Demo
                    </a>
                  )}
                </div>
              </div>

              <Link
                href={`/projects/${project.slug}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-bg px-3 py-1.5 font-mono text-xs text-muted transition-colors duration-fast hover:border-accent/50 hover:text-text"
              >
                Full page
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-4 rounded-lg border border-accent/40 bg-accent/10 px-4 py-3">
              <p className="font-mono text-[11px] uppercase tracking-wider text-accent">Impact</p>
              <p className="mt-1 text-sm font-medium text-text">{project.impact}</p>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-3">
              <div className="rounded-lg border border-border bg-bg/60 p-4">
                <h3 className="font-mono text-xs uppercase tracking-wider text-muted">Problem</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-text">{project.problem}</p>
              </div>
              <div className="rounded-lg border border-border bg-bg/60 p-4">
                <h3 className="font-mono text-xs uppercase tracking-wider text-muted">Data</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-text">{project.data}</p>
              </div>
              <div className="rounded-lg border border-border bg-bg/60 p-4">
                <h3 className="font-mono text-xs uppercase tracking-wider text-muted">Approach</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-text">{project.approach}</p>
              </div>
            </div>

            <div className="mt-4 rounded-lg border border-amber/60 bg-amber/10 p-4">
              <h3 className="font-mono text-xs uppercase tracking-wider text-amber">
                What went wrong
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-text">{project.wentWrong}</p>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="rounded-lg border border-border bg-bg/60 p-4">
                <h3 className="font-mono text-xs uppercase tracking-wider text-muted">Metrics</h3>
                <p className="mt-1.5 font-mono text-xs leading-relaxed text-accent sm:text-sm">
                  {project.metrics}
                </p>
              </div>
              <div className="rounded-lg border border-border bg-bg/60 p-4">
                <h3 className="font-mono text-xs uppercase tracking-wider text-muted">
                  What I would do differently
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-text">{project.next}</p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-1.5 border-t border-border pt-4">
              {project.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md border border-border bg-bg px-2 py-0.5 font-mono text-[11px] text-muted"
                >
                  {tag}
                </span>
              ))}
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
