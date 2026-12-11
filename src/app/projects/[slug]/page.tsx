import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { CaseStudyCard } from '@/components/CaseStudyCard';
import { Header } from '@/components/Header';
import { getProjectBySlug, projects } from '@/lib/data';

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }) {
  const project = getProjectBySlug(params.slug);
  if (!project) return { title: 'Project Not Found' };
  return {
    title: `${project.title} — Harshit Singla`,
    description: project.impact,
  };
}

export default function ProjectDetailPage({ params }: { params: { slug: string } }) {
  const project = getProjectBySlug(params.slug);
  if (!project) notFound();

  return (
    <div className="min-h-screen bg-bg text-text">
      <Header />
      <main>
        <div className="mx-auto max-w-4xl px-4 pt-8 sm:px-6">
          <Link
            href={`/#${project.slug}`}
            className="inline-flex items-center gap-1.5 font-mono text-xs text-muted transition-colors duration-fast hover:text-accent"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to portfolio
          </Link>
        </div>
        <CaseStudyCard project={project} standalone />
      </main>
    </div>
  );
}
