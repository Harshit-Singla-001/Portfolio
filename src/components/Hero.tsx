import { ArrowDownRight, Download, Github } from 'lucide-react';
import { resume } from '@/lib/data';

export function Hero() {
  return (
    <section className="relative border-b border-border bg-gradient-to-b from-surface/40 to-transparent">
      <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <p className="mb-4 font-mono text-xs text-accent">
          loading portfolio… epoch 42/42 · B.Tech AI &amp; Data Science (8.74 CGPA)
        </p>

        <h1 className="max-w-3xl text-3xl font-bold tracking-tight text-text sm:text-5xl">
          {resume.name}
        </h1>

        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
          {resume.tagline}
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <a
            href="#resume"
            className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-slate-950 transition-opacity duration-fast hover:opacity-90"
          >
            <Download className="h-4 w-4" />
            Download Resume
          </a>

          <a
            href={resume.github}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface/90 px-4 py-2.5 text-sm font-medium text-text transition-colors duration-fast hover:border-accent/50"
          >
            <Github className="h-4 w-4" />
            GitHub
          </a>

          <a
            href="#network"
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface/90 px-4 py-2.5 text-sm font-medium text-text transition-colors duration-fast hover:border-secondary/60"
          >
            Explore Projects
            <ArrowDownRight className="h-4 w-4 text-secondary" />
          </a>
        </div>
      </div>
    </section>
  );
}
