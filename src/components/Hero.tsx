'use client';

import { useEffect, useState } from 'react';
import { ArrowDownRight, Download, Github, Linkedin, Mail, Sparkles } from 'lucide-react';
import { resume } from '@/lib/data';

const ROLES = [
  'AI & Machine Learning Enthusiast',
  'Aspiring AI/ML Engineer',
  'Python & Full-Stack Developer',
];

interface HeroProps {
  onOpenRag?: () => void;
}

export function Hero({ onOpenRag }: HeroProps) {
  const [roleIdx, setRoleIdx] = useState(0);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    const id = window.setInterval(() => {
      setRoleIdx((prev) => (prev + 1) % ROLES.length);
    }, 2800);
    return () => window.clearInterval(id);
  }, []);

  return (
    <section className="relative border-b border-border bg-gradient-to-b from-surface/40 to-transparent">
      <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="flex flex-col-reverse items-start justify-between gap-8 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <p className="mb-3 font-mono text-xs text-accent">
              loading portfolio… epoch 42/42 · B.Tech AI &amp; Data Science (8.74 CGPA)
            </p>

            <h1 className="text-3xl font-bold tracking-tight text-text sm:text-5xl">
              Hi, I&apos;m {resume.name}
            </h1>

            <p className="mt-3 font-mono text-sm font-medium text-secondary sm:text-base">
              {ROLES[roleIdx]}
            </p>

            <p className="mt-4 text-base leading-relaxed text-muted">
              I&apos;m a B.Tech student specializing in Artificial Intelligence and Data Science at
              CGC Landran, passionate about building practical software applications, ML pipelines,
              and intelligent systems.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-2.5">
              <a
                href="#network"
                className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-slate-950 transition-opacity duration-fast hover:opacity-90"
              >
                View My Projects
                <ArrowDownRight className="h-4 w-4" />
              </a>

              <a
                href="#resume"
                className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface/90 px-4 py-2.5 text-sm font-medium text-text transition-colors duration-fast hover:border-accent/50"
              >
                <Download className="h-4 w-4 text-accent" />
                Get Resume
              </a>

              {onOpenRag && (
                <button
                  type="button"
                  onClick={onOpenRag}
                  className="inline-flex items-center gap-2 rounded-lg border border-accent/60 bg-accent/15 px-4 py-2.5 text-sm font-semibold text-accent transition-colors duration-fast hover:bg-accent/25"
                >
                  <Sparkles className="h-4 w-4" />
                  Ask AI Portfolio
                </button>
              )}

              <a
                href={resume.github}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub profile"
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface/90 px-3 py-2.5 text-sm font-medium text-text transition-colors duration-fast hover:border-accent/50"
              >
                <Github className="h-4 w-4" />
                GitHub
              </a>

              <a
                href={resume.linkedin}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn profile"
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface/90 px-3 py-2.5 text-sm font-medium text-text transition-colors duration-fast hover:border-secondary/60"
              >
                <Linkedin className="h-4 w-4 text-secondary" />
                LinkedIn
              </a>

              <a
                href="#contact"
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface/90 px-3 py-2.5 text-sm font-medium text-text transition-colors duration-fast hover:border-accent/50"
              >
                <Mail className="h-4 w-4" />
                Contact
              </a>
            </div>
          </div>

          {/* Clean Monogram Card */}
          <div className="card-base flex h-28 w-28 shrink-0 flex-col items-center justify-center border-accent/40 sm:h-36 sm:w-36">
            <span className="font-mono text-3xl font-bold tracking-tight text-accent sm:text-4xl">
              HS
            </span>
            <span className="mt-1 font-mono text-[10px] uppercase tracking-widest text-muted">
              AI / ML
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
