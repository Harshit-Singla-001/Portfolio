import projectsRaw from '@/content/projects.json';
import rolesRaw from '@/content/roles.json';
import resumeRaw from '@/content/resume.json';
import type { DomainId, Project, ResumeData, RoleConfig, RoleId } from '@/types/portfolio';

export const projects: Project[] = projectsRaw as Project[];
export const roles: RoleConfig[] = rolesRaw as RoleConfig[];
export const resume: ResumeData = resumeRaw as ResumeData;

export const DOMAIN_META: Record<
  DomainId,
  { id: DomainId; label: string; shortLabel: string; description: string }
> = {
  ai: {
    id: 'ai',
    label: 'AI / GenAI',
    shortLabel: 'AI / GenAI',
    description: 'Structured LLM workflows, rubric evaluation, and RAG pipelines.',
  },
  ml: {
    id: 'ml',
    label: 'Machine Learning',
    shortLabel: 'ML',
    description: 'Feature engineering, unsupervised clustering, and data modeling.',
  },
  fs: {
    id: 'fs',
    label: 'Full Stack & DBMS',
    shortLabel: 'Full Stack',
    description: 'MERN web apps, RBAC APIs, and normalized MySQL schemas.',
  },
  os: {
    id: 'os',
    label: 'Systems & OS',
    shortLabel: 'OS / Python',
    description: 'Win32 process internals, C++ RAII, and file-system automation.',
  },
};

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

export function getRoleById(roleId: string): RoleConfig | undefined {
  return roles.find((r) => r.id === roleId);
}

export function getProjectsForRole(roleId: RoleId): Project[] {
  const role = getRoleById(roleId);
  if (!role) return [];

  const mapped = role.projectSlugs
    .map((slug) => getProjectBySlug(slug))
    .filter((p): p is Project => Boolean(p));

  const featured = mapped.filter((p) => p.featured);
  const nonFeatured = mapped.filter((p) => !p.featured);
  return [...featured, ...nonFeatured].slice(0, 4);
}
