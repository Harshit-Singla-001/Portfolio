'use client';

import Link from 'next/link';
import { Moon, Search, Sun } from 'lucide-react';
import { useTheme } from './ThemeProvider';
import { resume } from '@/lib/data';

interface HeaderProps {
  onOpenPalette?: () => void;
}

export function Header({ onOpenPalette }: HeaderProps) {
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

        <nav aria-label="Primary" className="hidden items-center gap-6 text-sm text-muted sm:flex">
          <Link href="/#network" className="transition-colors duration-fast hover:text-text">
            Projects
          </Link>
          <Link href="/#case-study" className="transition-colors duration-fast hover:text-text">
            Case Studies
          </Link>
          <Link href="/#resume" className="transition-colors duration-fast hover:text-text">
            Resume
          </Link>
          <Link href="/#footer" className="transition-colors duration-fast hover:text-text">
            Contact
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          {onOpenPalette && (
            <button
              type="button"
              onClick={onOpenPalette}
              aria-label="Open command palette"
              className="flex items-center gap-2 rounded-lg border border-border bg-surface px-2.5 py-1.5 font-mono text-xs text-muted transition-colors duration-fast hover:border-accent/50 hover:text-text"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="rounded bg-surface-elevated px-1.5 py-0.5 text-[10px] text-muted">
                Ctrl+K
              </kbd>
            </button>
          )}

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
