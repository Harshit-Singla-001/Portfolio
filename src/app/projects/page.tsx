import type { Metadata } from 'next';
import { Header } from '@/components/Header';
import { ParticleBackground } from '@/components/ParticleBackground';
import { ProjectsShowcase } from '@/components/ProjectsShowcase';

export const metadata: Metadata = {
  title: 'Projects — Harshit Singla',
  description:
    'Extended showcase of AI/ML, Full-Stack, DBMS, and Systems projects built by Harshit Singla.',
};

export default function ProjectsPage() {
  return (
    <div className="relative min-h-screen bg-bg text-text">
      <ParticleBackground />
      <div className="relative z-10">
        <Header />
        <ProjectsShowcase />
      </div>
    </div>
  );
}
