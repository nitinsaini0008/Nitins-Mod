import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { AppListing, AppStats, Category } from '@/lib/types';
import { CATEGORIES, isSafeUrl } from '@/lib/types';

export function CategoryMenu({ active, onSelect }: { active: Category | 'all'; onSelect: (c: Category | 'all') => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [open]);

  const items: (Category | 'all')[] = ['all', ...CATEGORIES.map((c) => c.slug)];

  return (
    <div className="relative z-[999] inline-block text-left" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="btn-secondary !py-2.5 !px-4 inline-flex items-center gap-2 relative z-[999]"
      >
        <Menu size={16} />
        Categories
      </button>
      {open && (
        <div
          className="absolute left-0 z-[999] mt-2 w-64 rounded-xl p-1.5 shadow-2xl bg-[#0f172a]"
          style={{ background: '#0f172a', border: '1px solid var(--border)', maxHeight: 'min(24rem, 60vh)', overflowY: 'auto' }}
        >
          <div className="flex items-center justify-between px-3 pt-1.5 pb-2">
            <span className="text-[10px] font-mono uppercase tracking-[0.2em]" style={{ color: 'var(--text-dim)' }}>
              Categories
            </span>
            <button
              onClick={() => setOpen(false)}
              aria-label="Close categories menu"
              className="p-1 rounded-lg hover:opacity-70"
              style={{ color: 'var(--text-dim)' }}
            >
              <X size={14} />
            </button>
          </div>
          {items.map((c) => {
            const isActive = active === c;
            return (
              <button
                key={c}
                onClick={() => {
                  setOpen(false);
                  onSelect(c);
                }}
                className="w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors"
                style={
                  isActive
                    ? { background: 'rgba(59,130,246,0.15)', color: '#60a5fa' }
                    : { color: 'var(--text-strong)' }
                }
              >
                {c === 'all' ? 'All categories' : CATEGORIES.find((x) => x.slug === c)?.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function useAppData() {
  const [apps, setApps] = useState<AppListing[]>([]);
  const [stats, setStats] = useState<Map<string, AppStats>>(new Map());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { data, error: err } = await supabase
        .from('apps')
        .select('*')
        .eq('status', 'published')
        .order('created_at', { ascending: false });
      if (err) {
        setError('Could not load the catalog. Please refresh the page.');
        setLoading(false);
        return;
      }
      setApps(data ?? []);
      const { data: statsData, error: statsErr } = await supabase.rpc('get_app_stats');
      if (!statsErr && statsData) {
        setStats(new Map((statsData as AppStats[]).map((s) => [s.app_id, s])));
      }
      setLoading(false);
    })();
  }, []);

  return { apps, stats, loading, error };
}

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="card p-10 text-center">
      <p className="font-display font-semibold text-lg" style={{ color: 'var(--text-strong)' }}>
        {title}
      </p>
      {hint && (
        <p className="mt-2 text-sm" style={{ color: 'var(--text-dim)' }}>
          {hint}
        </p>
      )}
      <Link to="/request" className="btn-secondary mt-6 !py-2 !text-xs">
        Request something
      </Link>
    </div>
  );
}

export { isSafeUrl };
