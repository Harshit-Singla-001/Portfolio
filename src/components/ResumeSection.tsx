'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Download, ExternalLink, FileText } from 'lucide-react';
import { getProjectsForRole, roles } from '@/lib/data';
import type { RoleId } from '@/types/portfolio';

export function ResumeSection() {
  const [selectedRole, setSelectedRole] = useState<RoleId>('ai');
  const activeRole = roles.find((r) => r.id === selectedRole) ?? roles[0];
  const filteredProjects = getProjectsForRole(activeRole.id);

  return (
    <section id="resume" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-accent">
            08 // Tailored Resumes
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-text">
            Resume by Role
          </h2>
        </div>

        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Select resume role">
          {roles.map((role) => {
            const active = role.id === activeRole.id;
            return (
              <button
                key={role.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedRole(role.id)}
                className={`rounded-lg border px-3 py-1.5 font-mono text-xs transition-colors duration-fast ${
                  active
                    ? 'border-accent bg-accent/15 text-accent'
                    : 'border-border bg-surface text-muted hover:text-text'
                }`}
              >
                {role.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="card-base p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-lg font-semibold text-text">
              Harshit Singla — {activeRole.label}
            </h3>
            <p className="mt-1 max-w-2xl text-sm text-muted">{activeRole.summary}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href={`/resume/${activeRole.id}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-bg px-3.5 py-2 text-xs font-medium text-text transition-colors duration-fast hover:border-secondary/60"
            >
              <FileText className="h-3.5 w-3.5 text-secondary" />
              View Print Resume
              <ExternalLink className="h-3 w-3 text-muted" />
            </Link>

            <a
              href={
                process.env.NEXT_PUBLIC_STATIC_EXPORT === 'true'
                  ? `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/resumes/${activeRole.pdfFilename}`
                  : `/api/resume/${activeRole.id}`
              }
              download={activeRole.pdfFilename}
              className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-2 text-xs font-semibold text-slate-950 transition-opacity duration-fast hover:opacity-90"
            >
              <Download className="h-3.5 w-3.5" />
              Download PDF
            </a>
          </div>
        </div>

        <div className="mt-5 grid gap-6 md:grid-cols-3">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-muted">
              Role-Highlighted Skills
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {activeRole.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-md border border-border bg-bg px-2.5 py-1 font-mono text-xs text-text"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div className="md:col-span-2">
            <p className="font-mono text-xs uppercase tracking-wider text-muted">
              Selected Projects (max 4, featured first)
            </p>
            <ul className="mt-3 space-y-3">
              {filteredProjects.map((project) => (
                <li
                  key={project.slug}
                  className="rounded-lg border border-border bg-bg/60 p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Link
                      href={`/projects/${project.slug}`}
                      className="font-medium text-text hover:text-accent"
                    >
                      {project.title}
                    </Link>
                    <span className="font-mono text-[11px] text-muted">
                      {project.tags.slice(0, 3).join(' · ')}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-muted">• {project.impact}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
