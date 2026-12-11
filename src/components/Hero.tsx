'use client';

import { useEffect, useRef } from 'react';
import { ArrowDownRight, Download, Github } from 'lucide-react';
import { resume } from '@/lib/data';

export function Hero() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let rafId = 0;
    let idleId = 0;
    let cleanup = () => {};

    const initParticles = () => {
      const canvas = canvasRef.current;
      const section = sectionRef.current;
      if (!canvas || !section) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const mouse = { x: -9999, y: -9999, active: false };

      const onMouseMove = (e: MouseEvent) => {
        const rect = canvas.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
        mouse.active = true;
      };

      const onMouseLeave = () => {
        mouse.active = false;
      };

      section.addEventListener('mousemove', onMouseMove);
      section.addEventListener('mouseleave', onMouseLeave);

      const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = canvas.offsetWidth * dpr;
        canvas.height = canvas.offsetHeight * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      resize();
      window.addEventListener('resize', resize);

      const count = window.innerWidth < 640 ? 24 : 46;
      const nodes = Array.from({ length: count }, () => ({
        x: Math.random() * canvas.offsetWidth,
        y: Math.random() * canvas.offsetHeight,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        r: Math.random() * 1.6 + 1,
      }));

      const draw = () => {
        const w = canvas.offsetWidth;
        const h = canvas.offsetHeight;
        ctx.clearRect(0, 0, w, h);

        const isLight = document.documentElement.classList.contains('light');
        const dotColor = isLight ? 'rgba(10, 125, 90, 0.45)' : 'rgba(61, 220, 151, 0.5)';
        const lineColor = isLight ? 'rgba(59, 91, 219, 0.16)' : 'rgba(124, 156, 255, 0.16)';
        const mouseLineColor = isLight ? 'rgba(10, 125, 90, 0.35)' : 'rgba(61, 220, 151, 0.38)';

        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];

          if (mouse.active) {
            const dx = mouse.x - n.x;
            const dy = mouse.y - n.y;
            const distToMouse = Math.hypot(dx, dy);
            if (distToMouse < 150 && distToMouse > 1) {
              n.x += (dx / distToMouse) * 0.45;
              n.y += (dy / distToMouse) * 0.45;

              ctx.beginPath();
              ctx.moveTo(n.x, n.y);
              ctx.lineTo(mouse.x, mouse.y);
              ctx.strokeStyle = mouseLineColor;
              ctx.lineWidth = 1;
              ctx.stroke();
            }
          }

          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 0 || n.x > w) n.vx *= -1;
          if (n.y < 0 || n.y > h) n.vy *= -1;

          ctx.beginPath();
          ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
          ctx.fillStyle = dotColor;
          ctx.fill();

          for (let j = i + 1; j < nodes.length; j++) {
            const m = nodes[j];
            const dist = Math.hypot(n.x - m.x, n.y - m.y);
            if (dist < 115) {
              ctx.beginPath();
              ctx.moveTo(n.x, n.y);
              ctx.lineTo(m.x, m.y);
              ctx.strokeStyle = lineColor;
              ctx.lineWidth = 1;
              ctx.stroke();
            }
          }
        }
        rafId = requestAnimationFrame(draw);
      };

      rafId = requestAnimationFrame(draw);
      cleanup = () => {
        cancelAnimationFrame(rafId);
        window.removeEventListener('resize', resize);
        section.removeEventListener('mousemove', onMouseMove);
        section.removeEventListener('mouseleave', onMouseLeave);
      };
    };

    if ('requestIdleCallback' in window) {
      idleId = window.requestIdleCallback(initParticles, { timeout: 600 });
    } else {
      const t = setTimeout(initParticles, 120);
      cleanup = () => clearTimeout(t);
    }

    return () => {
      if (idleId && 'cancelIdleCallback' in window) {
        window.cancelIdleCallback(idleId);
      }
      cleanup();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden border-b border-border bg-gradient-to-b from-surface/60 to-bg"
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-75"
      />

      <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <p className="mb-4 font-mono text-xs text-accent">
          loading portfolio… epoch 42/42 · B.Tech AI &amp; Data Science (8.74 CGPA)
        </p>

        <h1 className="max-w-3xl text-3xl font-bold tracking-tight text-text sm:text-5xl">
          {resume.name}
        </h1>

        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
          {resume.tagline}
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <a
            href="#resume"
            className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-slate-950 transition-opacity duration-fast hover:opacity-90"
          >
            <Download className="h-4 w-4" />
            Download Resume
          </a>

          <a
            href={resume.github}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-medium text-text transition-colors duration-fast hover:border-accent/50"
          >
            <Github className="h-4 w-4" />
            GitHub
          </a>

          <a
            href="#network"
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-medium text-text transition-colors duration-fast hover:border-secondary/60"
          >
            Explore Projects
            <ArrowDownRight className="h-4 w-4 text-secondary" />
          </a>
        </div>
      </div>
    </section>
  );
}
