import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, X, PackageOpen, CloudUpload } from 'lucide-react';
import { useAppData, EmptyState, CategoryMenu } from '@/components/HomeSections';
import { AppCardGrid } from '@/components/AppCard';
import type { Category } from '@/lib/types';

export function HomePage() {
  const { apps, stats, loading, error } = useAppData();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<Category | 'all'>('all');
  const navigate = useNavigate();

  const q = query.trim().toLowerCase();
  const filtered = apps.filter((a) => {
    if (category !== 'all' && a.category !== category) return false;
    if (!q) return true;
    return (
      a.title.toLowerCase().includes(q) ||
      (a.tagline ?? '').toLowerCase().includes(q) ||
      a.tags.some((t) => t.toLowerCase().includes(q))
    );
  });

  return (
    <div>
      {/* Hero: pitch + Cloud Storage + search + category hamburger */}
      <section className="relative">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-20 pb-14 text-center">
          <Link
            to="/cloud-storage"
            className="animate-fade-up inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold text-white mb-8 transition-all hover:brightness-110"
            style={{
              background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
              boxShadow: '0 8px 24px -8px rgba(59,130,246,0.5)',
              animationDelay: '0ms',
            }}
          >
            <CloudUpload size={16} />
            Cloud Storage
          </Link>
          <h1
            className="animate-fade-up font-display text-4xl sm:text-6xl font-bold leading-[1.1] tracking-tight"
            style={{ color: 'var(--text-strong)', animationDelay: '80ms' }}
          >
            Welcome to <span className="gradient-text">Nitin's Mod</span>
          </h1>
          <p className="animate-fade-up max-w-xl mx-auto mt-5 text-lg" style={{ color: 'var(--text-dim)', animationDelay: '160ms' }}>
            Android apps, games, PC software, and cybersecurity tools — curated by Nitin Kumar Saini,
            all in one place.
          </p>

          <div className="animate-fade-up max-w-xl mx-auto mt-9 relative" style={{ animationDelay: '240ms' }}>
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-dim)' }} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search apps, games, tools…"
              className="input-field !pl-11 !pr-11 !py-4 !rounded-2xl text-base"
              aria-label="Search downloads"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full hover:opacity-70"
                style={{ color: 'var(--text-dim)' }}
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="relative z-[999] animate-fade-up mt-6" style={{ animationDelay: '320ms' }}>
            <CategoryMenu
              active={category}
              onSelect={(c) => {
                setCategory(c);
                navigate('/');
              }}
            />
          </div>
        </div>
        <div className="h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(59,130,246,0.4), rgba(139,92,246,0.4), transparent)' }} />
      </section>

      {/* Single files grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <h2 className="font-display text-2xl font-semibold" style={{ color: 'var(--text-strong)' }}>
            {category === 'all' && !q ? (
              'All files'
            ) : (
              <>
                {filtered.length} result{filtered.length === 1 ? '' : 's'}
                {q && <span className="text-base font-normal" style={{ color: 'var(--text-dim)' }}> for “{query.trim()}”</span>}
              </>
            )}
          </h2>
          <Link to="/downloads" className="text-sm hover:opacity-75" style={{ color: 'var(--accent)' }}>
            View all
          </Link>
        </div>

        {error && (
          <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3">{error}</p>
        )}

        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="card h-64 animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            title={q || category !== 'all' ? 'Nothing matches yet' : 'The catalog is empty — for now'}
            hint={
              q || category !== 'all'
                ? 'Try a different search or category — or request it.'
                : 'New releases are added regularly. Check back soon or request an app.'
            }
          />
        ) : (
          <AppCardGrid apps={filtered} stats={stats} />
        )}
      </div>
    </div>
  );
}
