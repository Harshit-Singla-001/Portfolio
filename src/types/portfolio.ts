export type DomainId = 'ml' | 'ai' | 'fs' | 'os';
export type RoleId = 'ai' | 'ml' | 'fs' | 'sys';

export interface ProjectLinks {
  github: string;
  demo: string;
  live: string;
  report?: string;
}

export interface Project {
  slug: string;
  title: string;
  domain: DomainId;
  roles: RoleId[];
  impact: string;
  problem: string;
  data: string;
  approach: string;
  wentWrong: string;
  metrics: string;
  next: string;
  tags: string[];
  links: ProjectLinks;
  featured: boolean;
  timeframe?: string;
}

export interface RoleConfig {
  id: RoleId;
  label: string;
  shortLabel: string;
  pdfFilename: string;
  summary: string;
  skills: string[];
  projectSlugs: string[];
}

export interface EducationItem {
  degree: string;
  institution: string;
  period: string;
  score: string;
}

export interface ResumeData {
  name: string;
  handle: string;
  tagline: string;
  location: string;
  email: string;
  github: string;
  linkedin: string;
  lastUpdated: string;
  summary: string;
  education: EducationItem[];
  skills: {
    languages: string[];
    frameworksAndDb: string[];
    systemsAndTools: string[];
    interests: string[];
  };
  achievements: string[];
  certifications: string[];
  languagesKnown: string[];
}
