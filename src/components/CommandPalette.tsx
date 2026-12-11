'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, FileText, FolderGit2, Search, X } from 'lucide-react';
import { projects, roles } from '@/lib/data';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onSelectProject?: (slug: string) => void;
}

export function CommandPalette({ open, onClose, onSelectProject }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const router = useRouter();

  useEffect(() => {
    if (!open) {
      setQuery('');
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matchedProjects = projects.filter(
      (p) =>
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q)) ||
        p.domain.toLowerCase().includes(q)
    );
    const matchedRoles = roles.filter(
      (r) =>
        !q ||
        r.label.toLowerCase().includes(q) ||
        r.skills.some((s) => s.toLowerCase().includes(q))
    );
    return { matchedProjects, matchedRoles };
  }, [query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-20 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      onClick={onClose}
    >
      <div
        className="card-base w-full max-w-lg overflow-hidden bg-surface shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 border-b border-border px-3.5 py-2.5">
          <Search className="h-4 w-4 text-muted" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to project, skill, or role resume..."
            className="w-full bg-transparent text-sm text-text placeholder:text-muted focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="rounded p-1 text-muted hover:text-text"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {results.matchedProjects.length > 0 && (
            <div className="mb-2">
              <p className="px-2 py-1 font-mono text-[11px] uppercase tracking-wider text-muted">
                Projects
              </p>
              {results.matchedProjects.map((project) => (
                <button
                  key={project.slug}
                  type="button"
                  onClick={() => {
                    onClose();
                    if (onSelectProject) {
                      onSelectProject(project.slug);
                    } else {
                      router.push(`/projects/${project.slug}`);
                    }
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm transition-colors duration-fast hover:bg-surface-elevated"
                >
                  <span className="flex items-center gap-2.5">
                    <FolderGit2 className="h-4 w-4 text-accent" />
                    <span className="font-medium text-text">{project.title}</span>
                  </span>
                  <span className="font-mono text-xs text-muted">{project.domain}</span>
                </button>
              ))}
            </div>
          )}

          {results.matchedRoles.length > 0 && (
            <div>
              <p className="px-2 py-1 font-mono text-[11px] uppercase tracking-wider text-muted">
                Role Resumes
              </p>
              {results.matchedRoles.map((role) => (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => {
                    onClose();
                    router.push(`/resume/${role.id}`);
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm transition-colors duration-fast hover:bg-surface-elevated"
                >
                  <span className="flex items-center gap-2.5">
                    <FileText className="h-4 w-4 text-secondary" />
                    <span className="text-text">{role.label} Resume</span>
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-muted" />
                </button>
              ))}
            </div>
          )}

          {results.matchedProjects.length === 0 && results.matchedRoles.length === 0 && (
            <p className="px-3 py-6 text-center font-mono text-xs text-muted">
              No matching projects or resumes.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
