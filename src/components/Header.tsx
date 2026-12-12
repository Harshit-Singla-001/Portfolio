'use client';

import Link from 'next/link';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from './ThemeProvider';
import { resume } from '@/lib/data';

export function Header() {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="no-print sticky top-0 z-40 border-b border-border bg-bg/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="font-mono text-sm font-semibold tracking-tight text-text transition-colors duration-fast hover:text-accent"
        >
          ~/{resume.handle}
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-5 text-sm text-muted md:flex">
          <Link href="/" className="transition-colors duration-fast hover:text-text">
            Home
          </Link>
          <Link href="/#about" className="transition-colors duration-fast hover:text-text">
            About
          </Link>
          <Link href="/#skills" className="transition-colors duration-fast hover:text-text">
            Skills
          </Link>
          <Link href="/projects" className="transition-colors duration-fast hover:text-text">
            Projects
          </Link>
          <Link href="/#education" className="transition-colors duration-fast hover:text-text">
            Education
          </Link>
          <Link href="/#certificates" className="transition-colors duration-fast hover:text-text">
            Certificates
          </Link>
          <Link href="/#resume" className="transition-colors duration-fast hover:text-text">
            Resume
          </Link>
          <Link href="/#contact" className="transition-colors duration-fast hover:text-text">
            Contact
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface text-muted transition-colors duration-fast hover:border-accent/50 hover:text-text"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
