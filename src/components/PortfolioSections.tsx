'use client';

import { useState } from 'react';
import { Award, CheckCircle2, ExternalLink, Github, GraduationCap, Linkedin, Mail, Send } from 'lucide-react';
import { projects, resume } from '@/lib/data';

const SKILL_CATEGORIES = [
  {
    title: 'Programming Languages',
    items: ['Python', 'C++', 'JavaScript'],
  },
  {
    title: 'Web Development',
    items: ['HTML', 'CSS', 'React', 'Node.js', 'Express.js'],
  },
  {
    title: 'AI / Machine Learning',
    items: ['Machine Learning', 'K-Means Clustering', 'Data Analysis', 'Model Evaluation'],
  },
  {
    title: 'Database Management',
    items: ['MySQL', 'MongoDB', 'SQL'],
  },
  {
    title: 'Tools & Platforms',
    items: ['Git', 'GitHub', 'VS Code', 'Vercel', 'Render'],
  },
];

export function AboutSection() {
  return (
    <section id="about" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <p className="font-mono text-xs uppercase tracking-wider text-accent">
        01 // About Me
      </p>
      <h2 className="mt-1 text-2xl font-bold tracking-tight text-text">About Me</h2>

      <div className="card-base mt-5 space-y-3 p-6 text-sm leading-relaxed text-muted sm:p-8 sm:text-base">
        <p>
          I&apos;m <span className="font-medium text-text">Harshit Singla</span>, a B.Tech student
          pursuing Artificial Intelligence and Data Science at{' '}
          <span className="font-medium text-text">
            Chandigarh Group of Colleges, Landran (2024–2028)
          </span>
          .
        </p>
        <p>
          I have a strong interest in Artificial Intelligence, Machine Learning, and software
          development. I enjoy exploring new technologies, understanding how things work, and
          transforming ideas into practical applications.
        </p>
        <p>
          My development experience includes working with Python, C++, JavaScript, databases, and
          web technologies across machine learning, full-stack development, and database management
          projects. I believe in continuous learning, practical implementation, and improving my
          technical abilities through real-world projects.
        </p>
      </div>
    </section>
  );
}

export function SkillsSection() {
  return (
    <section id="skills" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <p className="font-mono text-xs uppercase tracking-wider text-accent">
        02 // Technical Skills
      </p>
      <h2 className="mt-1 text-2xl font-bold tracking-tight text-text">Technical Skills</h2>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SKILL_CATEGORIES.map((category) => (
          <div key={category.title} className="card-base p-5">
            <h3 className="font-mono text-xs uppercase tracking-wider text-secondary">
              {category.title}
            </h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {category.items.map((skill) => (
                <span
                  key={skill}
                  className="rounded-md border border-border bg-bg px-2.5 py-1 font-mono text-xs text-text"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function EducationAndCertsSection() {
  return (
    <section id="education" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-accent">
            04 // Education
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-text">Education</h2>

          <div className="card-base mt-5 p-6">
            <div className="flex items-start gap-3">
              <div className="rounded-lg border border-accent/40 bg-accent/10 p-2 text-accent">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-text">
                  Bachelor of Technology (B.Tech)
                </h3>
                <p className="text-sm text-secondary">
                  Artificial Intelligence and Data Science
                </p>
                <p className="mt-1 text-sm text-muted">
                  Chandigarh Group of Colleges, Landran · Punjab, India
                </p>
                <p className="mt-2 font-mono text-xs text-accent">
                  2024 – 2028 · Pursuing · 8.74 CGPA (till 4th semester)
                </p>
              </div>
            </div>
          </div>
        </div>

        <div id="certificates">
          <p className="font-mono text-xs uppercase tracking-wider text-accent">
            05 // Certifications
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-text">Certifications</h2>

          <div className="card-base mt-5 space-y-3 p-6">
            {resume.certifications.map((cert) => (
              <div
                key={cert}
                className="flex items-start gap-3 rounded-lg border border-border bg-bg/60 p-3"
              >
                <Award className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <span className="text-sm text-text">{cert}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function PracticalExperienceSection() {
  const highlights = [
    'Developing full-stack web applications.',
    'Working with relational and NoSQL databases.',
    'Implementing machine learning algorithms.',
    'Integrating AI APIs into software applications.',
    'Building and deploying applications using modern development platforms.',
  ];

  return (
    <section id="experience" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <p className="font-mono text-xs uppercase tracking-wider text-accent">
        06 // Practical Experience
      </p>
      <h2 className="mt-1 text-2xl font-bold tracking-tight text-text">
        What I&apos;ve Been Working On
      </h2>

      <div className="card-base mt-5 p-6 sm:p-8">
        <p className="text-sm text-muted sm:text-base">
          Through academic and personal projects, I have gained practical experience in:
        </p>
        <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
          {highlights.map((item) => (
            <li key={item} className="flex items-start gap-2.5 text-sm text-text">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-muted">
          I focus on learning through implementation and building projects that solve practical
          problems.
        </p>
      </div>
    </section>
  );
}

export function GitHubSection() {
  return (
    <section id="github" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-accent">
            07 // Open Source &amp; Code
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-text">
            GitHub – Harshit-Singla-001
          </h2>
        </div>

        <a
          href={resume.github}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-3.5 py-2 font-mono text-xs text-text transition-colors duration-fast hover:border-accent/50 hover:text-accent"
        >
          <Github className="h-4 w-4" />
          Visit my GitHub profile
          <ExternalLink className="h-3.5 w-3.5 text-muted" />
        </a>
      </div>

      <div className="card-base mt-5 p-6">
        <p className="mb-3 font-mono text-xs text-muted">
          Contribution activity graph
        </p>
        <div className="overflow-x-auto rounded-lg border border-border bg-bg p-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://ghchart.rshah.org/3ddc97/Harshit-Singla-001"
            alt="Harshit Singla GitHub contribution graph"
            loading="lazy"
            className="min-w-[640px] w-full"
          />
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {projects
            .filter((p) => p.links.github && p.links.github !== resume.github)
            .map((p) => (
              <a
                key={p.slug}
                href={p.links.github}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between rounded-lg border border-border bg-bg/70 px-3.5 py-2.5 text-xs transition-colors duration-fast hover:border-accent/50"
              >
                <span className="font-medium text-text">{p.title}</span>
                <ExternalLink className="h-3.5 w-3.5 text-muted" />
              </a>
            ))}
        </div>
      </div>
    </section>
  );
}

export function ContactSection() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(`Portfolio Inquiry from ${name || 'Visitor'}`);
    const body = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`
    );
    window.location.href = `mailto:${resume.email}?subject=${subject}&body=${body}`;
    setSent(true);
  };

  return (
    <section id="contact" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <p className="font-mono text-xs uppercase tracking-wider text-accent">
        09 // Contact Me
      </p>
      <h2 className="mt-1 text-2xl font-bold tracking-tight text-text">Let&apos;s Connect</h2>

      <div className="mt-5 grid gap-6 md:grid-cols-2">
        <div className="card-base flex flex-col justify-between p-6">
          <div>
            <p className="text-sm leading-relaxed text-muted">
              I&apos;m always interested in connecting with developers, exploring new technologies,
              learning from others, and finding opportunities to work on meaningful projects or
              internships.
            </p>

            <div className="mt-6 space-y-3 text-sm">
              <a
                href={`mailto:${resume.email}`}
                className="flex items-center gap-2.5 text-text hover:text-accent"
              >
                <Mail className="h-4 w-4 text-accent" />
                {resume.email}
              </a>
              <a
                href={resume.linkedin}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2.5 text-text hover:text-secondary"
              >
                <Linkedin className="h-4 w-4 text-secondary" />
                linkedin.com/in/harshit-singla001
              </a>
              <a
                href={resume.github}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2.5 text-text hover:text-accent"
              >
                <Github className="h-4 w-4 text-accent" />
                github.com/Harshit-Singla-001
              </a>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="card-base space-y-3 p-6">
          <div>
            <label htmlFor="contact-name" className="block font-mono text-xs text-muted">
              Name
            </label>
            <input
              id="contact-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm text-text focus:border-accent focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="contact-email" className="block font-mono text-xs text-muted">
              Email
            </label>
            <input
              id="contact-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm text-text focus:border-accent focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="contact-msg" className="block font-mono text-xs text-muted">
              Message
            </label>
            <textarea
              id="contact-msg"
              rows={3}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Internship opportunity, project idea, or hello..."
              className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm text-text focus:border-accent focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-slate-950 transition-opacity duration-fast hover:opacity-90"
          >
            <Send className="h-3.5 w-3.5" />
            Send Message
          </button>

          {sent && (
            <p className="font-mono text-xs text-accent">
              Opening your email client with pre-filled details…
            </p>
          )}
        </form>
      </div>
    </section>
  );
}
