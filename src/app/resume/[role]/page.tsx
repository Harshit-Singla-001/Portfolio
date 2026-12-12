import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Download } from 'lucide-react';
import { Header } from '@/components/Header';
import { PrintButton } from '@/components/PrintButton';
import { getProjectsForRole, getRoleById, resume, roles } from '@/lib/data';

export function generateStaticParams() {
  return roles.map((r) => ({ role: r.id }));
}

export function generateMetadata({ params }: { params: { role: string } }) {
  const role = getRoleById(params.role);
  if (!role) return { title: 'Resume Not Found' };
  return {
    title: `${resume.name} — ${role.label} Resume`,
    description: role.summary,
  };
}

export default function RoleResumePage({ params }: { params: { role: string } }) {
  const role = getRoleById(params.role);
  if (!role) notFound();

  const filteredProjects = getProjectsForRole(role.id);

  return (
    <div className="min-h-screen bg-bg text-text print:bg-white print:text-slate-900">
      <Header />
      {/* Action Bar (hidden when printing) */}
      <div className="no-print border-b border-border bg-surface/80">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link
            href="/#resume"
            className="inline-flex items-center gap-1.5 font-mono text-xs text-muted hover:text-accent"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to portfolio
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            {roles.map((r) => (
              <Link
                key={r.id}
                href={`/resume/${r.id}`}
                className={`rounded-md border px-2.5 py-1 font-mono text-xs ${
                  r.id === role.id
                    ? 'border-accent bg-accent/15 text-accent'
                    : 'border-border bg-bg text-muted hover:text-text'
                }`}
              >
                {r.shortLabel}
              </Link>
            ))}
            <a
              href={
                process.env.NEXT_PUBLIC_STATIC_EXPORT === 'true'
                  ? `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/resumes/${role.pdfFilename}`
                  : `/api/resume/${role.id}`
              }
              download={role.pdfFilename}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-bg px-3 py-1.5 text-xs font-medium text-text hover:border-accent/50"
            >
              <Download className="h-3.5 w-3.5" />
              PDF
            </a>
            <PrintButton />
          </div>
        </div>
      </div>

      {/* Print-Optimized Resume Sheet */}
      <main className="mx-auto max-w-4xl px-6 py-8 print:max-w-none print:px-8 print:py-6">
        <header className="border-b border-border pb-4 print:border-slate-300">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">{resume.name}</h1>
              <p className="font-mono text-xs text-accent print:text-emerald-700">
                {role.label}
              </p>
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs text-muted print:text-slate-600">
              <span>{resume.location}</span>
              <a href={`mailto:${resume.email}`} className="underline">
                {resume.email}
              </a>
              <a href={resume.github} target="_blank" rel="noreferrer" className="underline">
                github.com/Harshit-Singla-001
              </a>
              <a href={resume.linkedin} target="_blank" rel="noreferrer" className="underline">
                linkedin.com/in/harshit-singla001
              </a>
            </div>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-muted print:text-slate-700">
            {role.summary}
          </p>
        </header>

        {/* Skills */}
        <section className="mt-5">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-accent print:text-emerald-700">
            Technical Skills
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed">
            {role.skills.join(' · ')}
          </p>
        </section>

        {/* Projects */}
        <section className="mt-5">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-accent print:text-emerald-700">
            Selected Projects
          </h2>
          <div className="mt-2.5 space-y-3.5">
            {filteredProjects.map((project) => (
              <div key={project.slug}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-sm font-semibold">{project.title}</h3>
                  <span className="font-mono text-[11px] text-muted print:text-slate-600">
                    {project.tags.slice(0, 4).join(' · ')}
                  </span>
                </div>
                <p className="mt-1 text-sm leading-snug text-muted print:text-slate-700">
                  • {project.impact}
                </p>
                <p className="mt-0.5 text-xs leading-snug text-muted print:text-slate-600">
                  • {project.metrics}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Education */}
        <section className="mt-5">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-accent print:text-emerald-700">
            Education
          </h2>
          <div className="mt-2 space-y-2">
            {resume.education.map((edu) => (
              <div key={edu.degree} className="flex flex-wrap justify-between gap-2 text-sm">
                <div>
                  <span className="font-medium">{edu.degree}</span>
                  <span className="text-muted print:text-slate-600"> — {edu.institution}</span>
                </div>
                <div className="font-mono text-xs text-muted print:text-slate-600">
                  {edu.period} · {edu.score}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Achievements & Certifications */}
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <section>
            <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-accent print:text-emerald-700">
              Achievements
            </h2>
            <ul className="mt-1.5 space-y-1 text-xs leading-relaxed text-muted print:text-slate-700">
              {resume.achievements.map((item) => (
                <li key={item}>• {item}</li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-accent print:text-emerald-700">
              Certifications
            </h2>
            <ul className="mt-1.5 space-y-1 text-xs leading-relaxed text-muted print:text-slate-700">
              {resume.certifications.map((cert) => (
                <li key={cert}>• {cert}</li>
              ))}
            </ul>
          </section>
        </div>
      </main>
    </div>
  );
}
