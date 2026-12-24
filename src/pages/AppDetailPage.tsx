import { useEffect, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Download,
  Hourglass,
  CalendarDays,
  HardDrive,
  MonitorSmartphone,
  FileText,
  ShieldCheck,
  Tag,
  Share2,
  Flag,
  X,
  Star,
  MessageSquare,
  Loader2,
  PackageOpen,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { AppListing, AppStats, Comment } from '@/lib/types';
import { CATEGORY_LABELS, PLATFORM_LABELS, isSafeUrl } from '@/lib/types';
import { AppCard } from '@/components/AppCard';
import { CoverBanner } from '@/components/CoverBanner';

export function AppDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [app, setApp] = useState<AppListing | null>(null);
  const [stats, setStats] = useState<AppStats | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [related, setRelated] = useState<AppListing[]>([]);
  const [relatedStats, setRelatedStats] = useState<Map<string, AppStats>>(new Map());
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [copied, setCopied] = useState(false);
  const [reportCount, setReportCount] = useState<number | null>(null);
  const [showReport, setShowReport] = useState(false);
  const [reportName, setReportName] = useState('');
  const [reportIssue, setReportIssue] = useState('');
  const [reportBusy, setReportBusy] = useState(false);
  const [reportDone, setReportDone] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null); const [lightbox, setLightbox] = useState<string | null>(null); useEffect(() => { const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setLightbox(null); }; window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey); }, []);

  useEffect(() => {
    (async () => {
      setLoading(true);
      setNotFound(false);
      const { data, error } = await supabase
        .from('apps')
        .select('*')
        .eq('slug', slug ?? '')
        .eq('status', 'published')
        .maybeSingle();
      if (error || !data) {
        setNotFound(true);
        setLoading(false);
        return;
      }
      setApp(data);

      const [statsRes, commentsRes, relatedRes] = await Promise.all([
        supabase.rpc('get_app_stats'),
        supabase
          .from('comments')
          .select('*')
          .eq('app_id', data.id)
          .eq('status', 'approved')
          .order('created_at', { ascending: false }),
        supabase
          .from('apps')
          .select('*')
          .eq('status', 'published')
          .eq('category', data.category)
          .neq('id', data.id)
          .limit(4),
      ]);

      if (!statsRes.error && statsRes.data) {
        setStats(
          (statsRes.data as AppStats[]).find((s) => s.app_id === data.id) ?? null
        );
      }
      const { data: rc } = await supabase.rpc('get_report_count', { p_slug: data.slug });
      if (rc !== null && rc !== undefined) setReportCount(Number(rc));
      setComments((commentsRes.data as Comment[]) ?? []);
      setRelated((relatedRes.data as AppListing[]) ?? []);
      if (relatedRes.data) {
        const { data: rs } = await supabase.rpc('get_app_stats');
        if (rs) setRelatedStats(new Map((rs as AppStats[]).map((s) => [s.app_id, s])));
      }
      setLoading(false);
    })();
  }, [slug]);

  const handleDownload = async () => {
    if (!app || !isSafeUrl(app.download_url)) return;
    // fire-and-forget click tracking; never block the download
    supabase.from('download_events').insert({ app_id: app.id }).then(() => setStats((s) => s ? { ...s, downloads_total: s.downloads_total + 1 } : s));
    window.open(app.download_url!, '_blank', 'noopener,noreferrer');
  };

  const handleShare = async () => {
    if (!app) return;
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: app.title, url });
      } else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // user cancelled share
    }
  };

  const submitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!app) return;
    setReportBusy(true);
    setReportError(null);
    const { error: err } = await supabase.from('messages').insert({
      kind: 'report',
      name: reportName.trim().slice(0, 120) || 'Anonymous',
      email: 'no-email-provided@report.local',
      subject: `Report: ${app.title}`,
      body: reportIssue.trim().slice(0, 5000),
      app_slug: app.slug,
    });
    setReportBusy(false);
    if (err) {
      setReportError('Could not submit that. Try again in a moment.');
      return;
    }
    setReportDone(true);
    setReportIssue('');
    setReportCount((c) => (c === null ? 1 : c + 1));
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16">
        <div className="card h-96 animate-pulse" />
      </div>
    );
  }

  if (notFound || !app) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-24 text-center">
        <PackageOpen size={44} className="mx-auto mb-4" style={{ color: 'var(--accent)' }} />
        <h1 className="font-display text-2xl font-bold" style={{ color: 'var(--text-strong)' }}>
          This listing doesn't exist
        </h1>
        <p className="mt-2" style={{ color: 'var(--text-dim)' }}>
          It may have been removed or isn't published yet.
        </p>
        <Link to="/" className="btn-secondary mt-6">
          <ArrowLeft size={15} />
          Home
        </Link>
      </div>
    );
  }

  const hasLink = isSafeUrl(app.download_url); const isLive = String(app.platform || '').toLowerCase() === 'web' || app.slug === 'kalilinuxsimulator' || /kali/i.test(app.title);
  const hasRating = (stats?.rating_count ?? 0) > 0;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
      <Link to="/" className="inline-flex items-center gap-1.5 text-sm mb-8 hover:opacity-75" style={{ color: 'var(--text-dim)' }}>
        <ArrowLeft size={15} />
        Home
      </Link>

      <article className="card overflow-hidden">
        {app.image_url && isSafeUrl(app.image_url) ? (
          <div className="h-56 sm:h-72 overflow-hidden" style={{ borderBottom: '1px solid var(--border)' }}>
            <img src={app.image_url} alt={app.title} className="w-full h-full object-cover" />
          </div>
        ) : (
          <CoverBanner app={app} tall />
        )}

        <div className="p-6 sm:p-10">
          <div className="flex flex-wrap items-center gap-2.5 mb-5">
            <span className="badge" style={{ background: 'rgba(59,130,246,0.12)', color: '#60a5fa' }}>
              {CATEGORY_LABELS[app.category]}
            </span>
            {app.version && (
              <span className="badge" style={{ background: 'var(--surface)', color: 'var(--text-dim)', border: '1px solid var(--border)' }}>
                v{app.version}
              </span>
            )}
            {app.license && (
              <span className="badge" style={{ background: 'var(--surface)', color: 'var(--text-dim)', border: '1px solid var(--border)' }}>
                {app.license}
              </span>
            )}
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-bold" style={{ color: 'var(--text-strong)' }}>
            {app.title}
          </h1>
          {app.tagline && <p className="mt-3 text-lg" style={{ color: 'var(--accent)' }}>{app.tagline}</p>}

          {/* Meta row — real data only */}
          <div className="flex flex-wrap items-center gap-5 mt-6 text-sm" style={{ color: 'var(--text-dim)' }}>
            <span className="inline-flex items-center gap-1.5">
              <MonitorSmartphone size={15} />
              {app.platform.length > 0
                ? app.platform.map((p) => PLATFORM_LABELS[p]).join(', ')
                : 'Platform not set'}
            </span>
            {app.size && (
              <span className="inline-flex items-center gap-1.5">
                <HardDrive size={15} />
                {app.size}
              </span>
            )}
            {null}
            {null}
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays size={15} />
              Updated {new Date(app.updated_at).toLocaleDateString()}
            </span>
          </div>

          {app.description && (
            <p className="mt-7 leading-relaxed whitespace-pre-line" style={{ color: 'var(--text)' }}>
              {app.description}
            </p>
          )}

          {/* Screenshots */}
          <div className="mt-8">
            <h2 className="font-display font-semibold mb-3" style={{ color: 'var(--text-strong)' }}>Screenshots</h2>
            {app.screenshots.filter(isSafeUrl).length === 0 ? (
              <div
                className="rounded-xl p-8 text-center text-sm"
                style={{ background: 'var(--surface)', border: '1px dashed var(--border)', color: 'var(--text-dim)' }}
              >
                No screenshots yet for this listing.
              </div>
            ) : (
              <div className="flex gap-3 overflow-x-auto pb-2">
                {app.screenshots.filter(isSafeUrl).map((src) => (
                  <img
                    key={src}
                    src={src}
                    alt={`${app.title} screenshot`}
                    loading="lazy"
                    onClick={() => setLightbox(src)} className="h-44 rounded-xl shrink-0 cursor-zoom-in"
                    style={{ border: '1px solid var(--border)' }}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Changelog */}
          {app.changelog && (
            <div className="mt-8">
              <h2 className="font-display font-semibold mb-3 inline-flex items-center gap-2" style={{ color: 'var(--text-strong)' }}>
                <FileText size={17} />
                Changelog
              </h2>
              <div
                className="rounded-xl p-5 text-sm whitespace-pre-line leading-relaxed"
                style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text)' }}
              >
                {app.changelog}
              </div>
            </div>
          )}

          {/* Checksum */}
          {app.checksum && (
            <div className="mt-6">
              <h2 className="font-display font-semibold mb-3 inline-flex items-center gap-2" style={{ color: 'var(--text-strong)' }}>
                <ShieldCheck size={17} />
                Checksum
              </h2>
              <code
                className="block rounded-xl p-4 text-xs font-mono break-all"
                style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text-dim)' }}
              >
                {app.checksum}
              </code>
            </div>
          )}

          {app.tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 mt-8">
              <Tag size={14} style={{ color: 'var(--text-dim)' }} />
              {app.tags.map((tag) => (
                <span key={tag} className="px-2.5 py-1 rounded-lg text-xs font-mono" style={{ background: 'var(--surface)', color: 'var(--text-dim)', border: '1px solid var(--border)' }}>
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Actions */}
          <div className="mt-10 flex flex-wrap items-center gap-3">
            {hasLink ? (
              <button onClick={handleDownload} className="btn-primary">
                <Download size={17} />
                {isLive ? 'Open Live Website' : `Download${app.version ? ` v${app.version}` : ''}`}
              </button>
            ) : (
              <span className="btn-secondary cursor-default" aria-disabled>
                <Hourglass size={15} />
                Coming Soon
              </span>
            )}
            <button onClick={handleShare} className="btn-secondary">
              <Share2 size={15} />
              {copied ? 'Link copied!' : 'Share'}
            </button>
            <button
              onClick={() => { setShowReport(true); setReportDone(false); setReportError(null); }}
              className="btn-secondary !text-xs"
              style={{ color: 'var(--text-dim)' }}
            >
              <Flag size={13} />
              Report broken/expired link
            </button>
            {null}
          </div>

          {showReport && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" onClick={() => setShowReport(false)}>
              <div
                className="card w-full max-w-md p-6"
                style={{ background: 'var(--surface-solid)' }}
                onClick={(e) => e.stopPropagation()}
              >
                {reportDone ? (
                  <div className="text-center py-4">
                    <p className="font-display font-semibold" style={{ color: 'var(--accent)' }}>Report received</p>
                    <p className="text-sm mt-2" style={{ color: 'var(--text-dim)' }}>
                      Thanks — the owner will review it and fix or remove the link if needed.
                    </p>
                    <button onClick={() => setShowReport(false)} className="btn-secondary mt-5 !py-2 !text-xs">
                      Close
                    </button>
                  </div>
                ) : (
                  <form onSubmit={submitReport} className="space-y-4">
                    <div className="flex items-center justify-between">
                      <p className="font-display font-semibold" style={{ color: 'var(--text-strong)' }}>
                        Report {app.title}
                      </p>
                      <button type="button" onClick={() => setShowReport(false)} className="p-1.5" style={{ color: 'var(--text-dim)' }}>
                        <X size={16} />
                      </button>
                    </div>
                    <input
                      value={reportName}
                      onChange={(e) => setReportName(e.target.value)}
                      maxLength={120}
                      placeholder="Name (optional)"
                      className="input-field"
                    />
                    <textarea
                      required
                      rows={4}
                      value={reportIssue}
                      onChange={(e) => setReportIssue(e.target.value)}
                      maxLength={5000}
                      placeholder="What's wrong? (dead link, wrong file, unsafe…)"
                      className="input-field resize-y"
                    />
                    {reportError && (
                      <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3">{reportError}</p>
                    )}
                    <button type="submit" disabled={reportBusy} className="btn-primary w-full">
                      {reportBusy ? <Loader2 size={15} className="animate-spin" /> : <Flag size={14} />}
                      Submit report
                    </button>
                  </form>
                )}
              </div>
            </div>
          )}

          <p className="mt-4 text-xs" style={{ color: 'var(--text-dim)' }}>
            {isLive ? 'No sign-in needed. This opens the live website in a new tab.' : 'No sign-in needed to download. Downloads open the owner-configured external link'}
            {isLive ? '' : '(Google Drive, GitHub Releases, or the official site).'}
          </p>
        </div>
      </article>

      {lightbox && (<div className="fixed inset-0 z-[1000] bg-black/95 flex items-center justify-center p-4" onClick={() => setLightbox(null)} role="dialog" aria-label="Screenshot preview"><button type="button" aria-label="Close" onClick={() => setLightbox(null)} className="absolute top-4 right-4 z-[1001] flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white"><X size={24} /></button><img src={lightbox} alt={`${app.title} screenshot`} onClick={(e) => e.stopPropagation()} className="max-h-[92vh] max-w-[96vw] object-contain rounded-xl" /></div>)} {/* Comments & ratings */}
      <section className="mt-12">
        <h2 className="font-display text-2xl font-semibold inline-flex items-center gap-2 mb-6" style={{ color: 'var(--text-strong)' }}>
          <MessageSquare size={20} />
          Ratings &amp; comments
        </h2>

        {comments.length === 0 ? (
          <div className="card p-8 text-center mb-8">
            <p className="text-sm" style={{ color: 'var(--text-dim)' }}>
              No approved comments yet. Be the first to rate {app.title} — new comments appear
              after the owner approves them.
            </p>
          </div>
        ) : (
          <div className="space-y-4 mb-8">
            {comments.map((c) => (
              <div key={c.id} className="card p-5">
                <div className="flex items-center gap-3 mb-2">
                  <span className="font-medium text-sm" style={{ color: 'var(--text-strong)' }}>
                    {c.name?.trim() || 'Anonymous'}
                  </span>
                  <span className="inline-flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        size={12}
                        className={i < c.rating ? 'fill-yellow-400 text-yellow-400' : 'text-slate-600'}
                      />
                    ))}
                  </span>
                  <span className="text-xs font-mono ml-auto" style={{ color: 'var(--text-dim)' }}>
                    {new Date(c.created_at).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text)' }}>
                  {c.body}
                </p>
              </div>
            ))}
          </div>
        )}

        <RateForm appId={app.id} />
      </section>

      {/* Related */}
      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="font-display text-2xl font-semibold mb-6" style={{ color: 'var(--text-strong)' }}>
            Related apps
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {related.map((r) => (
              <AppCard key={r.id} app={r} stats={relatedStats.get(r.id)} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function RateForm({ appId }: { appId: string }) {
  const [name, setName] = useState('');
  const [rating, setRating] = useState(5);
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error: err } = await supabase.from('comments').insert({
      app_id: appId,
      name: name.trim().slice(0, 120) || null,
      rating,
      body: body.trim().slice(0, 5000),
    });
    if (err) {
      setError('Could not submit that. Try again in a moment.');
    } else {
      setDone(true);
      setName('');
      setBody('');
      setRating(5);
    }
    setBusy(false);
  };

  if (done) {
    return (
      <div className="card p-8 text-center" style={{ borderColor: 'rgba(59,130,246,0.4)' }}>
        <p className="font-display font-semibold" style={{ color: 'var(--accent)' }}>
          Thanks for the feedback!
        </p>
        <p className="mt-2 text-sm" style={{ color: 'var(--text-dim)' }}>
          Your comment will show up here once it's approved.
        </p>
        <button onClick={() => setDone(false)} className="btn-secondary mt-5 !py-2 !text-xs">
          Write another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="card p-6 sm:p-8 space-y-5">
      <p className="font-display font-semibold" style={{ color: 'var(--text-strong)' }}>
        Rate &amp; review
      </p>
      <div>
        <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text)' }}>
          Your rating
        </label>
        <div className="flex items-center gap-1.5">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setRating(n)}
              aria-label={`${n} star${n > 1 ? 's' : ''}`}
              className="transition-transform hover:scale-110"
            >
              <Star size={26} className={n <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-slate-600'} />
            </button>
          ))}
        </div>
      </div>
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Name (optional)"
        maxLength={120}
        className="input-field"
      />
      <textarea
        required
        rows={4}
        maxLength={5000}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="How was it? (required)"
        className="input-field resize-y"
      />
      {error && (
        <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3">
          {error}
        </p>
      )}
      <button type="submit" disabled={busy} className="btn-primary">
        {busy ? <Loader2 size={16} className="animate-spin" /> : null}
        Submit review
      </button>
      <p className="text-xs" style={{ color: 'var(--text-dim)' }}>
        Reviews are held for moderation and only appear once approved.
      </p>
    </form>
  );
}

