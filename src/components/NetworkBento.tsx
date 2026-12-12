'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowUpRight, Layers } from 'lucide-react';
import { DOMAIN_META, projects } from '@/lib/data';
import type { DomainId, Project } from '@/types/portfolio';

interface NetworkBentoProps {
  activeDomain: DomainId | 'all';
  hoveredDomain: DomainId | null;
  selectedSlug: string;
  onSelectDomain: (domain: DomainId | 'all') => void;
  onHoverDomain: (domain: DomainId | null) => void;
  onSelectProject: (slug: string) => void;
}

const DOMAIN_ORDER: DomainId[] = ['ai', 'ml', 'fs', 'os'];

export function NetworkBento({
  activeDomain,
  hoveredDomain,
  selectedSlug,
  onSelectDomain,
  onHoverDomain,
  onSelectProject,
}: NetworkBentoProps) {
  const focusDomain = hoveredDomain ?? (activeDomain === 'all' ? null : activeDomain);

  const visibleProjects = useMemo(() => {
    if (activeDomain === 'all') return projects;
    return projects.filter((p) => p.domain === activeDomain);
  }, [activeDomain]);

  // Precompute compact 3-layer SVG coordinates (viewBox 0 0 920 330)
  const layout = useMemo(() => {
    const meNode = { x: 82, y: 165, label: 'ME' };
    const domainY = [55, 128, 202, 275];
    const domainNodes = DOMAIN_ORDER.map((id, idx) => ({
      id,
      x: 340,
      y: domainY[idx],
      label: DOMAIN_META[id].shortLabel,
    }));

    const projectSpacing = 280 / Math.max(projects.length - 1, 1);
    const projectNodes = projects.map((p, idx) => ({
      project: p,
      x: 685,
      y: 25 + idx * projectSpacing,
    }));

    return { meNode, domainNodes, projectNodes };
  }, []);

  const handleDomainToggle = (id: DomainId) => {
    onSelectDomain(activeDomain === id ? 'all' : id);
  };

  return (
    <section id="network" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-accent">
            03 // Featured Projects
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <h2 className="text-2xl font-bold tracking-tight text-text">
              Featured Projects &amp; Architecture
            </h2>
            <Link
              href="/projects"
              className="inline-flex items-center gap-1 rounded-md border border-border bg-surface px-2.5 py-1 font-mono text-xs text-secondary transition-colors duration-fast hover:border-accent/50 hover:text-accent"
            >
              View full showcase
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Domain Filter Chips (shared state across SVG & Bento) */}
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter projects by domain">
          <button
            type="button"
            onClick={() => onSelectDomain('all')}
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
                onClick={() => handleDomainToggle(id)}
                onMouseEnter={() => onHoverDomain(id)}
                onMouseLeave={() => onHoverDomain(null)}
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

      {/* Desktop Compact 3-Layer Network SVG (hidden < 700px) */}
      <div className="card-base mb-6 hidden overflow-hidden p-4 md:block">
        <div className="mb-2 flex items-center justify-between font-mono text-[11px] text-muted">
          <span>interactive topology · hover/click a domain or project node</span>
          <span>Tab + Enter supported</span>
        </div>

        <svg
          viewBox="0 0 920 330"
          className="h-auto w-full select-none"
          role="img"
          aria-label="Portfolio project network graph"
        >
          {/* Edges: ME -> Domains */}
          {layout.domainNodes.map((d) => {
            const isHighlighted = !focusDomain || focusDomain === d.id;
            const isFlowing = focusDomain === d.id;
            const dPath = `M ${layout.meNode.x + 36} ${layout.meNode.y} C 210 ${layout.meNode.y}, 210 ${d.y}, ${d.x - 66} ${d.y}`;
            return (
              <path
                key={`edge-me-${d.id}`}
                d={dPath}
                fill="none"
                stroke={isFlowing ? 'var(--accent)' : 'var(--border)'}
                strokeWidth={isFlowing ? 2 : 1.25}
                className={isFlowing ? 'edge-flow transition-opacity duration-fast' : 'transition-opacity duration-fast'}
                style={{ opacity: isHighlighted ? 1 : 0.35 }}
              />
            );
          })}

          {/* Edges: Domains -> Projects */}
          {layout.projectNodes.map(({ project, x, y }) => {
            const domainNode = layout.domainNodes.find((d) => d.id === project.domain)!;
            const isHighlighted = !focusDomain || focusDomain === project.domain;
            const isFlowing = focusDomain === project.domain || selectedSlug === project.slug;
            const pPath = `M ${domainNode.x + 66} ${domainNode.y} C 500 ${domainNode.y}, 520 ${y}, ${x - 108} ${y}`;
            return (
              <path
                key={`edge-${project.slug}`}
                d={pPath}
                fill="none"
                stroke={
                  selectedSlug === project.slug
                    ? 'var(--secondary)'
                    : isFlowing
                    ? 'var(--accent)'
                    : 'var(--border)'
                }
                strokeWidth={isFlowing ? 2 : 1.25}
                className={isFlowing ? 'edge-flow transition-opacity duration-fast' : 'transition-opacity duration-fast'}
                style={{ opacity: isHighlighted ? 1 : 0.35 }}
              />
            );
          })}

          {/* Left Node: ME */}
          <g transform={`translate(${layout.meNode.x}, ${layout.meNode.y})`}>
            <rect
              x={-36}
              y={-20}
              width={72}
              height={40}
              rx={10}
              fill="var(--surface-elevated)"
              stroke="var(--accent)"
              strokeWidth={1.5}
            />
            <text
              textAnchor="middle"
              dominantBaseline="central"
              fill="var(--text)"
              className="font-mono text-xs font-semibold"
            >
              ME
            </text>
          </g>

          {/* Middle Layer: 4 Domain Nodes */}
          {layout.domainNodes.map((d) => {
            const isDimmed = Boolean(focusDomain && focusDomain !== d.id);
            const isActive = focusDomain === d.id;
            return (
              <g
                key={d.id}
                transform={`translate(${d.x}, ${d.y})`}
                tabIndex={0}
                role="button"
                aria-pressed={activeDomain === d.id}
                aria-label={`Filter by ${d.label}`}
                onClick={() => handleDomainToggle(d.id)}
                onMouseEnter={() => onHoverDomain(d.id)}
                onMouseLeave={() => onHoverDomain(null)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleDomainToggle(d.id);
                  }
                }}
                className="cursor-pointer outline-none transition-opacity duration-fast focus-visible:opacity-100"
                style={{ opacity: isDimmed ? 0.35 : 1 }}
              >
                <rect
                  x={-66}
                  y={-18}
                  width={132}
                  height={36}
                  rx={10}
                  fill={isActive ? 'var(--surface-elevated)' : 'var(--surface)'}
                  stroke={isActive ? 'var(--accent)' : 'var(--border)'}
                  strokeWidth={isActive ? 1.5 : 1}
                />
                <text
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={isActive ? 'var(--accent)' : 'var(--text)'}
                  className="font-mono text-xs font-medium"
                >
                  {d.label}
                </text>
              </g>
            );
          })}

          {/* Right Layer: Project Nodes */}
          {layout.projectNodes.map(({ project, x, y }) => {
            const isDimmed = Boolean(focusDomain && focusDomain !== project.domain);
            const isSelected = selectedSlug === project.slug;
            return (
              <g
                key={project.slug}
                transform={`translate(${x}, ${y})`}
                tabIndex={0}
                role="button"
                aria-pressed={isSelected}
                aria-label={`Open case study for ${project.title}`}
                onClick={() => onSelectProject(project.slug)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectProject(project.slug);
                  }
                }}
                className="cursor-pointer outline-none transition-opacity duration-fast focus-visible:opacity-100"
                style={{ opacity: isDimmed ? 0.35 : 1 }}
              >
                <rect
                  x={-108}
                  y={-17}
                  width={216}
                  height={34}
                  rx={9}
                  fill={isSelected ? 'var(--surface-elevated)' : 'var(--surface)'}
                  stroke={isSelected ? 'var(--secondary)' : 'var(--border)'}
                  strokeWidth={isSelected ? 1.5 : 1}
                />
                <text
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={isSelected ? 'var(--text)' : 'var(--muted)'}
                  className="font-mono text-[11px] font-medium"
                >
                  {project.title.length > 26
                    ? `${project.title.slice(0, 24)}…`
                    : project.title}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Hybrid Bento Grid (always visible; primary nav on mobile <700px) */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visibleProjects.map((project: Project, idx: number) => {
          const isSelected = selectedSlug === project.slug;
          return (
            <motion.button
              key={project.slug}
              type="button"
              onClick={() => onSelectProject(project.slug)}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18, delay: idx * 0.03 }}
              className={`card-base group flex flex-col justify-between p-5 text-left transition-colors duration-fast hover:border-accent/60 ${
                isSelected ? 'border-secondary bg-surface-elevated' : ''
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-bg px-2 py-0.5 font-mono text-[11px] text-accent">
                    <Layers className="h-3 w-3" />
                    {DOMAIN_META[project.domain].shortLabel}
                  </span>
                  {project.featured && (
                    <span className="font-mono text-[10px] uppercase tracking-wider text-secondary">
                      Featured
                    </span>
                  )}
                </div>

                <h3 className="mt-3 text-base font-semibold text-text group-hover:text-accent">
                  {project.title}
                </h3>

                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">
                  {project.impact}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-3">
                <div className="flex flex-wrap gap-1.5">
                  {project.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="rounded bg-bg px-1.5 py-0.5 font-mono text-[10px] text-muted"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-muted transition-transform duration-fast group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent" />
              </div>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}
