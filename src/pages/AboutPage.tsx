import { Link } from 'react-router-dom';
import { NLogo } from '@/components/Layout';
import { SITE } from '@/lib/types';
import { Instagram, Github, Linkedin, Mail, Download, HandMetal, ShieldCheck } from 'lucide-react';

export function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
      <div className="flex items-center gap-4 mb-8">
        <NLogo size={52} />
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold" style={{ color: 'var(--text-strong)' }}>
            About <span className="gradient-text">Nitin's Mod</span>
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-dim)' }}>
            {SITE.tagline}
          </p>
        </div>
      </div>

      <div className="space-y-6 leading-relaxed" style={{ color: 'var(--text)' }}>
        <p>
          Nitin's Mod is the download hub run by{' '}
          <span className="font-medium" style={{ color: 'var(--text-strong)' }}>{SITE.founder}</span>{' '}
          — a single place where every modded Android app, game, PC program, and cybersecurity
          tool he publishes lives, organized and one click away.
        </p>
        <p>
          The catalog spans Android apps and games, PC software and games, cybersecurity and
          networking tools, plus productivity, education, entertainment, photo/video editing,
          utilities, and open-source picks — 13 categories in total, each with search, filters and
          sorting.
        </p>
        <div className="card p-6">
          <p className="font-display font-semibold inline-flex items-center gap-2 mb-2" style={{ color: 'var(--text-strong)' }}>
            <ShieldCheck size={18} style={{ color: 'var(--accent)' }} />
            What we will and won't host
          </p>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-dim)' }}>
            Only software the owner has permission to distribute is listed here. Nothing that
            violates a license, and nothing malicious. If you believe a listing crosses that line,
            use the{' '}
            <Link to="/report" style={{ color: 'var(--accent)' }}>report form</Link> or the{' '}
            <Link to="/copyright" style={{ color: 'var(--accent)' }}>takedown page</Link> — every
            report is reviewed.
          </p>
        </div>
        <p>
          Downloads never require an account. Every listing points to a link Nitin configured
          himself — Google Drive, Telegram, GitHub Releases, or the official site — and download
          clicks are counted so you can see what's genuinely popular.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4 mt-10">
        <div className="card p-6">
          <p className="font-display font-semibold mb-3" style={{ color: 'var(--text-strong)' }}>
            Contact
          </p>
          <a href={`mailto:${SITE.email}`} className="flex items-center gap-2 text-sm hover:opacity-75" style={{ color: 'var(--text-dim)' }}>
            <Mail size={15} />
            {SITE.email}
          </a>
        </div>
        <div className="card p-6">
          <p className="font-display font-semibold mb-3" style={{ color: 'var(--text-strong)' }}>
            Follow
          </p>
          <div className="flex items-center gap-3">
            <a href={SITE.socials.instagram} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-sm hover:opacity-70" style={{ color: 'var(--text-dim)' }}>
              <Instagram size={15} /> Instagram
            </a>
            <a href={SITE.socials.github} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-sm hover:opacity-70" style={{ color: 'var(--text-dim)' }}>
              <Github size={15} /> GitHub
            </a>
            <a href={SITE.socials.linkedin} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-sm hover:opacity-70" style={{ color: 'var(--text-dim)' }}>
              <Linkedin size={15} /> LinkedIn
            </a>
          </div>
        </div>
      </div>

      <div className="mt-10 flex flex-col sm:flex-row gap-4">
        <Link to="/downloads" className="btn-primary">
          <Download size={16} />
          Browse downloads
        </Link>
        <Link to="/request" className="btn-secondary">
          <HandMetal size={15} />
          Request an app
        </Link>
      </div>
    </div>
  );
}
