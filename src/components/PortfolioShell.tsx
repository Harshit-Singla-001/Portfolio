'use client';

import { useEffect, useState } from 'react';
import { Github, Linkedin, Mail, Sparkles } from 'lucide-react';
import { projects, resume } from '@/lib/data';
import type { DomainId } from '@/types/portfolio';
import { CaseStudyCard } from './CaseStudyCard';
import { CommandPalette } from './CommandPalette';
import { Header } from './Header';
import { Hero } from './Hero';
import { NetworkBento } from './NetworkBento';
import { ParticleBackground } from './ParticleBackground';
import {
  AboutSection,
  ContactSection,
  EducationAndCertsSection,
  GitHubSection,
  PracticalExperienceSection,
  SkillsSection,
} from './PortfolioSections';
import { RagDrawer } from './RagDrawer';
import { ResumeSection } from './ResumeSection';

export function PortfolioShell() {
  const [activeDomain, setActiveDomain] = useState<DomainId | 'all'>('all');
  const [hoveredDomain, setHoveredDomain] = useState<DomainId | null>(null);
  const [selectedSlug, setSelectedSlug] = useState<string>(projects[0].slug);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [ragOpen, setRagOpen] = useState(false);

  // Sync URL hash (#slug) on load & hashchange
  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.replace('#', '');
      if (hash && projects.some((p) => p.slug === hash)) {
        setSelectedSlug(hash);
      }
    };
    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  // Ctrl+K / Cmd+K shortcut for Command Palette
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleSelectProject = (slug: string) => {
    setSelectedSlug(slug);
    window.history.replaceState(null, '', `#${slug}`);
    const el = document.getElementById('case-study');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const selectedProject =
    projects.find((p) => p.slug === selectedSlug) ?? projects[0];

  return (
    <div className="relative min-h-screen bg-bg text-text">
      <ParticleBackground />
      <div className="relative z-10">
        <Header />

        <main>
          <Hero onOpenRag={() => setRagOpen(true)} />

          <AboutSection />

          <SkillsSection />

          <NetworkBento
            activeDomain={activeDomain}
            hoveredDomain={hoveredDomain}
            selectedSlug={selectedSlug}
            onSelectDomain={setActiveDomain}
            onHoverDomain={setHoveredDomain}
            onSelectProject={handleSelectProject}
          />

          <CaseStudyCard project={selectedProject} />

          <EducationAndCertsSection />

          <PracticalExperienceSection />

          <GitHubSection />

          <ResumeSection />

          <ContactSection />
        </main>

        <footer id="footer" className="border-t border-border bg-surface/40">
          <div className="mx-auto flex max-w-6xl flex-col justify-between gap-4 px-4 py-8 text-xs text-muted sm:flex-row sm:items-center sm:px-6">
            <div className="space-y-1">
              <p className="font-mono text-text">{resume.name}</p>
              <p>
                {resume.location} · Last updated {resume.lastUpdated}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <a
                href={`mailto:${resume.email}`}
                className="inline-flex items-center gap-1.5 hover:text-text"
              >
                <Mail className="h-3.5 w-3.5" />
                {resume.email}
              </a>
              <a
                href={resume.github}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-text"
              >
                <Github className="h-3.5 w-3.5" />
                GitHub
              </a>
              <a
                href={resume.linkedin}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-text"
              >
                <Linkedin className="h-3.5 w-3.5" />
                LinkedIn
              </a>
            </div>
          </div>
        </footer>

        {/* Highlighted floating RAG Assistant button */}
        <button
          type="button"
          onClick={() => setRagOpen(true)}
          aria-label="Ask AI Portfolio Assistant"
          className="no-print fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full border border-accent/70 bg-surface/95 px-4 py-2.5 font-mono text-xs font-semibold text-accent shadow-lg backdrop-blur-md transition-transform duration-fast hover:scale-105 hover:bg-accent hover:text-slate-950"
        >
          <Sparkles className="h-4 w-4" />
          Ask AI Portfolio
        </button>

        <CommandPalette
          open={paletteOpen}
          onClose={() => setPaletteOpen(false)}
          onSelectProject={handleSelectProject}
        />

        <RagDrawer open={ragOpen} onClose={() => setRagOpen(false)} />
      </div>
    </div>
  );
}
