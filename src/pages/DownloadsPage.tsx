import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, X, ArrowDownWideNarrow } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { AppListing, AppStats, Category, Platform } from '@/lib/types';
import { CATEGORIES, PLATFORMS } from '@/lib/types';
import { AppCardGrid } from '@/components/AppCard';
import { EmptyState, CategoryMenu } from '@/components/HomeSections';

const PAGE_SIZE = 25;

export type SortKey = 'newest' | 'popular' | 'trending' | 'rating' | 'name';

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: 'newest', label: 'Newest' },
  { key: 'popular', label: 'Most downloaded' },
  { key: 'trending', label: 'Trending' },
  { key: 'rating', label: 'Top rated' },
  { key: 'name', label: 'A–Z' },
];

export function useCatalog(category: Category | 'all') {
  const [searchParams, setSearchParams] = useSearchParams();
  const [apps, setApps] = useState<AppListing[]>([]);
  const [stats, setStats] = useState<Map<string, AppStats>>(new Map());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const q = searchParams.get('q') ?? '';
  const platform = (searchParams.get('platform') ?? 'all') as Platform | 'all';
  const sort = (searchParams.get('sort') ?? 'newest') as SortKey;
  const paramCategory = searchParams.get('category');
  const activeCategory: Category | 'all' =
    paramCategory && CATEGORIES.some((c) => c.slug === paramCategory)
      ? (paramCategory as Category)
      : category;
  const [search, setSearch] = useState(q);

  useEffect(() => {
    setSearch(q);
  }, [q]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      setError(null);
      let query = supabase.from('apps').select('*').eq('status', 'published');
      if (activeCategory !== 'all') query = query.eq('category', activeCategory);
      const { data, error: err } = await query.order('created_at', { ascending: false });
      if (err) {
        setError('Could not load the catalog. Please refresh the page.');
        setApps([]);
      } else {
        setApps(data ?? []);
        const { data: statsData, error: statsErr } = await supabase.rpc('get_app_stats');
        if (!statsErr && statsData) {
          setStats(new Map((statsData as AppStats[]).map((s) => [s.app_id, s])));
        }
      }
      setLoading(false);
      setPage(1);
    })();
  }, [activeCategory]);

  const filtered = useMemo(() => {
    let list = apps;
    const needle = search.trim().toLowerCase();
    if (needle) {
      list = list.filter(
        (a) =>
          a.title.toLowerCase().includes(needle) ||
          (a.tagline ?? '').toLowerCase().includes(needle) ||
          a.tags.some((t) => t.toLowerCase().includes(needle))
      );
    }
    if (platform !== 'all') {
      list = list.filter((a) => a.platform.includes(platform));
    }
    const byKey = (a: AppListing) => stats.get(a.id);
    switch (sort) {
      case 'popular':
        list = [...list].sort((a, b) => (byKey(b)?.downloads_total ?? 0) - (byKey(a)?.downloads_total ?? 0));
        break;
      case 'trending':
        list = [...list].sort(
          (a, b) =>
            (byKey(b)?.downloads_7d ?? 0) - (byKey(a)?.downloads_7d ?? 0) ||
            (byKey(b)?.downloads_total ?? 0) - (byKey(a)?.downloads_total ?? 0)
        );
        break;
      case 'rating':
        list = [...list].sort((a, b) => (byKey(b)?.rating_avg ?? 0) - (byKey(a)?.rating_avg ?? 0));
        break;
      case 'name':
        list = [...list].sort((a, b) => a.title.localeCompare(b.title));
        break;
      default:
        break;
    }
    return list;
  }, [apps, stats, search, platform, sort]);

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all') next.delete(key);
    else next.set(key, value);
    setSearchParams(next, { replace: true });
  };

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const shown = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return {
    activeCategory,
    search,
    setSearch,
    q,
    platform,
    sort,
    setParam,
    filtered,
    stats,
    loading,
    error,
    page,
    setPage,
    totalPages,
    shown,
  };
}

export function CatalogView({ category }: { category: Category | 'all' }) {
  const cat = useCatalog(category);
  const navigate = useNavigate();

  const goCategory = (c: Category | 'all') => {
    const params = new URLSearchParams();
    if (cat.q) params.set('q', cat.q);
    if (cat.platform !== 'all') params.set('platform', cat.platform);
    if (cat.sort !== 'newest') params.set('sort', cat.sort);
    const qs = params.toString();
    navigate(c === 'all' ? `/downloads${qs ? `?${qs}` : ''}` : `/category/${c}${qs ? `?${qs}` : ''}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <header className="mb-8">
        <h1 className="font-display text-3xl sm:text-4xl font-bold" style={{ color: 'var(--text-strong)' }}>
          {cat.activeCategory === 'all' ? (
            <>All <span className="gradient-text">Downloads</span></>
          ) : (
            <span className="gradient-text">{CATEGORIES.find((c) => c.slug === cat.activeCategory)?.label}</span>
          )}
        </h1>
        <p className="mt-2 text-sm" style={{ color: 'var(--text-dim)' }}>
          {cat.loading ? 'Loading…' : `${cat.filtered.length} listing${cat.filtered.length === 1 ? '' : 's'}`}
        </p>
      </header>

      {/* Search + filters + sort */}
      <div className="flex flex-col lg:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-dim)' }} />
          <input
            value={cat.search}
            onChange={(e) => cat.setSearch(e.target.value)}
            placeholder="Search by name, tag…"
            className="input-field !pl-10 !pr-10"
            aria-label="Search"
          />
          {cat.search && (
            <button
              onClick={() => cat.setSearch('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full hover:opacity-70"
              style={{ color: 'var(--text-dim)' }}
            >
              <X size={14} />
            </button>
          )}
        </div>
        <select
          value={cat.platform}
          onChange={(e) => cat.setParam('platform', e.target.value)}
          className="input-field lg:!w-40"
          aria-label="Platform filter"
        >
          <option value="all">All platforms</option>
          {PLATFORMS.map((p) => (
            <option key={p.slug} value={p.slug}>{p.label}</option>
          ))}
        </select>
        <select
          value={cat.sort}
          onChange={(e) => cat.setParam('sort', e.target.value)}
          className="input-field lg:!w-48"
          aria-label="Sort"
        >
          {SORT_OPTIONS.map((s) => (
            <option key={s.key} value={s.key}>{s.label}</option>
          ))}
        </select>
      </div>

      {/* Category hamburger */}
      <div className="relative z-[999] flex mb-8">
        <CategoryMenu active={cat.activeCategory} onSelect={(c) => goCategory(c)} />
      </div>

      {cat.error && (
        <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3">{cat.error}</p>
      )}

      {cat.loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="card h-64 animate-pulse" />
          ))}
        </div>
      ) : cat.shown.length === 0 ? (
        <EmptyState
          title="No downloads here yet"
          hint={
            cat.search || cat.platform !== 'all'
              ? 'Try clearing the search or filters.'
              : 'New listings land here as soon as the owner publishes them.'
          }
        />
      ) : (
        <>
          <AppCardGrid apps={cat.shown} stats={cat.stats} />
          {cat.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 mt-10">
              <button
                onClick={() => cat.setPage((p) => Math.max(1, p - 1))}
                disabled={cat.page === 1}
                className="btn-secondary !px-4 !py-2 !text-xs disabled:opacity-40"
              >
                Prev
              </button>
              <span className="text-xs font-mono" style={{ color: 'var(--text-dim)' }}>
                Page {cat.page} of {cat.totalPages}
              </span>
              <button
                onClick={() => cat.setPage((p) => Math.min(cat.totalPages, p + 1))}
                disabled={cat.page === cat.totalPages}
                className="btn-secondary !px-4 !py-2 !text-xs disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export function DownloadsPage() {
  return <CatalogView category="all" />;
}
