'use client';

import Link from 'next/link';
import { ExternalLink, Github, Play, Terminal } from 'lucide-react';
import { DOMAIN_META } from '@/lib/data';
import type { Project } from '@/types/portfolio';

interface CaseStudyCardProps {
  project: Project;
  standalone?: boolean;
}

export function CaseStudyCard({ project, standalone = false }: CaseStudyCardProps) {
  return (
    <section
      id={standalone ? undefined : 'case-study'}
      className={standalone ? 'mx-auto max-w-4xl px-4 py-12 sm:px-6' : 'mx-auto max-w-6xl px-4 pb-14 sm:px-6'}
    >
      <div className="card-base p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
          <div className="flex flex-wrap items-center gap-3">
            <div>
              <p className="font-mono text-xs text-secondary">
                {DOMAIN_META[project.domain].label}
                {project.timeframe ? ` · ${project.timeframe}` : ''}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-2.5">
                <h2 className="text-2xl font-bold tracking-tight text-text">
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
          </div>

          {!standalone && (
            <Link
              href={`/projects/${project.slug}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-bg px-3 py-1.5 font-mono text-xs text-muted transition-colors duration-fast hover:border-accent/50 hover:text-text"
            >
              Permalink
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>

        {/* 1. One-line impact (green) */}
        <div className="mt-5 rounded-lg border border-accent/40 bg-accent/10 px-4 py-3">
          <p className="font-mono text-[11px] uppercase tracking-wider text-accent">
            Impact
          </p>
          <p className="mt-1 text-sm font-medium text-text sm:text-base">
            {project.impact}
          </p>
        </div>

        {/* 2. Problem, 3. Data, 4. Approach */}
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          <div className="rounded-lg border border-border bg-bg/60 p-4">
            <h3 className="font-mono text-xs uppercase tracking-wider text-muted">
              Problem
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-text">{project.problem}</p>
          </div>

          <div className="rounded-lg border border-border bg-bg/60 p-4">
            <h3 className="font-mono text-xs uppercase tracking-wider text-muted">
              Data
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-text">{project.data}</p>
          </div>

          <div className="rounded-lg border border-border bg-bg/60 p-4">
            <h3 className="font-mono text-xs uppercase tracking-wider text-muted">
              Approach
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-text">{project.approach}</p>
          </div>
        </div>

        {/* 5. What went wrong (amber border) */}
        <div className="mt-5 rounded-lg border border-amber/60 bg-amber/10 p-4">
          <h3 className="font-mono text-xs uppercase tracking-wider text-amber">
            What went wrong
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-text">{project.wentWrong}</p>
        </div>

        {/* 6. Metrics & 7. What I would do differently */}
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <div className="rounded-lg border border-border bg-bg/60 p-4">
            <h3 className="font-mono text-xs uppercase tracking-wider text-muted">
              Metrics
            </h3>
            <p className="mt-2 font-mono text-xs leading-relaxed text-accent sm:text-sm">
              {project.metrics}
            </p>
          </div>

          <div className="rounded-lg border border-border bg-bg/60 p-4">
            <h3 className="font-mono text-xs uppercase tracking-wider text-muted">
              What I would do differently
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-text">{project.next}</p>
          </div>
        </div>

        {/* 8. Tags */}
        <div className="mt-6 flex flex-wrap gap-1.5 border-t border-border pt-5">
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-md border border-border bg-bg px-2 py-0.5 font-mono text-[11px] text-muted"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
