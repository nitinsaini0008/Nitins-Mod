import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Settings,
  Plus,
  Pencil,
  Trash2,
  Upload,
  EyeOff,
  Star,
  Inbox,
  Archive,
  ArchiveRestore,
  Lock,
  X,
  Loader2,
  MessageSquare,
  BarChart3,
  Download as DownloadIcon,
  FileDown,
  Check,
  XCircle,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { AppListing, AppMessage, AppStats, Category, Comment, Platform } from '@/lib/types';
import { CATEGORIES, CATEGORY_LABELS, PLATFORMS, SITE, downloadCsv } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';

const EMPTY = {
  id: '',
  slug: '',
  title: '',
  tagline: '',
  description: '',
  category: 'android-apps' as Category,
  version: '',
  size: '',
  platform: [] as Platform[],
  download_url: '',
  image_url: '',
  screenshots: '',
  changelog: '',
  license: '',
  checksum: '',
  tags: '',
  status: 'draft' as 'draft' | 'published',
  featured: false,
};

type Tab = 'listings' | 'community' | 'inbox' | 'analytics' | 'settings';

export function AdminPage() {
  const { user, isAdmin, loading: authLoading } = useAuth();
  const [tab, setTab] = useState<Tab>('listings');
  const [apps, setApps] = useState<AppListing[]>([]);
  const [stats, setStats] = useState<Map<string, AppStats>>(new Map());
  const [comments, setComments] = useState<Comment[]>([]);
  const [messages, setMessages] = useState<AppMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<AppListing | null>(null);

  const load = async () => {
    const [a, s, c, m] = await Promise.all([
      supabase.from('apps').select('*').order('created_at', { ascending: false }),
      supabase.rpc('get_app_stats'),
      supabase.from('comments').select('*').order('created_at', { ascending: false }),
      supabase.from('messages').select('*').order('created_at', { ascending: false }),
    ]);
    setApps(a.data ?? []);
    setComments(c.data ?? []);
    setMessages(m.data ?? []);
    if (!s.error && s.data) {
      setStats(new Map((s.data as AppStats[]).map((x) => [x.app_id, x])));
    }
  };

  useEffect(() => {
    if (!isAdmin) {
      setLoading(false);
      return;
    }
    (async () => {
      setLoading(true);
      await load();
      setLoading(false);
    })();
  }, [isAdmin]);

  if (authLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 flex justify-center">
        <Loader2 size={28} className="animate-spin" style={{ color: 'var(--accent)' }} />
      </div>
    );
  }

  if (!user) {
    return <OwnerLogin />;
  }

  if (!isAdmin) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center">
        <Lock size={36} className="mx-auto mb-4" style={{ color: 'var(--accent)' }} />
        <h1 className="font-display text-2xl font-bold" style={{ color: 'var(--text-strong)' }}>Not authorized</h1>
        <p className="mt-2 text-sm" style={{ color: 'var(--text-dim)' }}>
          You're signed in as <span style={{ color: 'var(--text)' }}>{user.email}</span>. Admin
          access is locked to {SITE.email} only.
        </p>
        <button onClick={() => supabase.auth.signOut()} className="btn-secondary mt-6">Sign out</button>
      </div>
    );
  }

  const pendingComments = comments.filter((c) => c.status === 'pending').length;

  const TABS: [Tab, string, React.ReactNode, number][] = [
    ['listings', 'Listings', <Settings key="i" size={14} />, apps.length],
    ['community', 'Community', <MessageSquare key="i" size={14} />, pendingComments],
    ['inbox', 'Inbox', <Inbox key="i" size={14} />, messages.filter((m) => m.status === 'new').length],
    ['analytics', 'Analytics', <BarChart3 key="i" size={14} />, 0],
    ['settings', 'Settings', <Settings key="i" size={14} />, 0],
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold" style={{ color: 'var(--text-strong)' }}>
            Admin <span className="gradient-text">Panel</span>
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-dim)' }}>Signed in as {user.email}</p>
        </div>
        {tab === 'listings' && (
          <button className="btn-primary !px-4 !py-2" onClick={() => { setEditing(null); setShowForm(true); }}>
            <Plus size={16} />
            New listing
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-1 mb-8" style={{ borderBottom: '1px solid var(--border)' }}>
        {TABS.map(([key, label, icon, count]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className="px-4 py-2.5 text-sm font-medium transition-colors flex items-center gap-1.5"
            style={{
              borderBottom: '2px solid',
              borderBottomColor: tab === key ? 'var(--accent)' : 'transparent',
              color: tab === key ? 'var(--accent)' : 'var(--text-dim)',
              marginBottom: -1,
            }}
          >
            {icon}
            {label}
            {count > 0 && <span className="text-xs font-mono">({count})</span>}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 size={28} className="animate-spin" style={{ color: 'var(--accent)' }} />
        </div>
      ) : tab === 'listings' ? (
        <Listings apps={apps} stats={stats} onEdit={(a) => { setEditing(a); setShowForm(true); }} onChanged={load} />
      ) : tab === 'community' ? (
        <Community comments={comments} apps={apps} onChanged={load} />
      ) : tab === 'inbox' ? (
        <InboxPanel messages={messages} onChanged={load} />
      ) : tab === 'analytics' ? (
        <Analytics apps={apps} stats={stats} comments={comments} messages={messages} />
      ) : (
        <SettingsPanel />
      )}

      {showForm && (
        <ListingForm
          initial={editing}
          onClose={() => setShowForm(false)}
          onSaved={async () => { setShowForm(false); await load(); }}
        />
      )}
    </div>
  );
}

function Listings({ apps, stats, onEdit, onChanged }: { apps: AppListing[]; stats: Map<string, AppStats>; onEdit: (a: AppListing) => void; onChanged: () => Promise<void> }) {
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const upd = async (id: string, patch: Partial<AppListing>) => {
    await supabase.from('apps').update(patch).eq('id', id);
    await onChanged();
  };
  const del = async (id: string) => {
    if (confirmId !== id) { setConfirmId(id); return; }
    await supabase.from('apps').delete().eq('id', id);
    setConfirmId(null);
    await onChanged();
  };

  const exportCsv = () => downloadCsv('nitinsmod-apps.csv', apps as unknown as Record<string, unknown>[]);

  if (apps.length === 0) {
    return (
      <div className="card p-12 text-center" style={{ color: 'var(--text-dim)' }}>
        No listings yet — create the first one with "New listing".
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-end mb-4">
        <button onClick={exportCsv} className="btn-secondary !py-2 !text-xs">
          <FileDown size={14} />
          Export CSV
        </button>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs font-mono uppercase tracking-wider" style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-dim)' }}>
              <th className="px-5 py-3.5">Title</th>
              <th className="px-5 py-3.5">Category</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5">Real taps (Downloads / Opens)</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {apps.map((a) => (
              <tr key={a.id} className="transition-colors hover:opacity-80" style={{ borderBottom: '1px solid var(--border)' }}>
                <td className="px-5 py-3.5">
                  <Link to={`/apps/${a.slug}`} className="font-medium hover:opacity-75" style={{ color: 'var(--text-strong)' }}>{a.title}</Link>
                  {a.featured && <Star size={12} className="inline ml-2 text-yellow-400 fill-yellow-400" />}
                  <p className="text-xs font-mono mt-0.5" style={{ color: 'var(--text-dim)' }}>/{a.slug}</p>
                </td>
                <td className="px-5 py-3.5" style={{ color: 'var(--text-dim)' }}>{CATEGORY_LABELS[a.category]}</td>
                <td className="px-5 py-3.5">
                  <span className="badge" style={a.status === 'published' ? { background: 'rgba(34,197,94,0.12)', color: '#4ade80' } : { background: 'rgba(100,116,139,0.15)', color: 'var(--text-dim)' }}>
                    {a.status}
                  </span>
                </td>
                <td className="px-5 py-3.5 font-mono" style={{ color: 'var(--text-dim)' }}>{stats.get(a.id)?.downloads_total ?? 0}</td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center justify-end gap-1">
                    <button title={a.status === 'published' ? 'Unpublish' : 'Publish'} onClick={() => upd(a.id, { status: a.status === 'published' ? 'draft' : 'published' })} className="p-2 rounded-lg" style={{ color: 'var(--text-dim)' }}>
                      {a.status === 'published' ? <EyeOff size={15} /> : <Upload size={15} />}
                    </button>
                    <button title={a.featured ? 'Unfeature' : 'Feature'} onClick={() => upd(a.id, { featured: !a.featured })} className="p-2 rounded-lg" style={{ color: a.featured ? '#facc15' : 'var(--text-dim)' }}>
                      <Star size={15} />
                    </button>
                    <button title="Edit" onClick={() => onEdit(a)} className="p-2 rounded-lg" style={{ color: 'var(--text-dim)' }}><Pencil size={15} /></button>
                    <button title={confirmId === a.id ? 'Click again to confirm' : 'Delete'} onClick={() => del(a.id)} className="p-2 rounded-lg" style={{ color: confirmId === a.id ? '#ef4444' : 'var(--text-dim)' }}>
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Community({ comments, apps, onChanged }: { comments: Comment[]; apps: AppListing[]; onChanged: () => Promise<void> }) {
  const [filter, setFilter] = useState<'all' | Comment['status']>('pending');
  const shown = comments.filter((c) => filter === 'all' || c.status === filter);
  const appTitle = (id: string) => apps.find((a) => a.id === id)?.title ?? 'deleted listing';

  const setStatus = async (c: Comment, status: Comment['status']) => {
    await supabase.from('comments').update({ status }).eq('id', c.id);
    await onChanged();
  };
  const del = async (c: Comment) => {
    await supabase.from('comments').delete().eq('id', c.id);
    await onChanged();
  };

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-5">
        {(['pending', 'approved', 'rejected', 'all'] as const).map((f) => (
          <button key={f} onClick={() => setFilter(f)} className="px-3.5 py-1.5 rounded-xl text-xs font-medium capitalize transition-all"
            style={filter === f ? { background: 'rgba(59,130,246,0.15)', color: 'var(--accent)' } : { color: 'var(--text-dim)', border: '1px solid var(--border)' }}>
            {f} {f !== 'all' && `(${comments.filter((c) => c.status === f).length})`}
          </button>
        ))}
      </div>
      {shown.length === 0 ? (
        <div className="card p-12 text-center" style={{ color: 'var(--text-dim)' }}>No {filter === 'all' ? '' : filter + ' '}comments.</div>
      ) : (
        <div className="space-y-4">
          {shown.map((c) => (
            <div key={c.id} className="card p-5">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="font-medium text-sm" style={{ color: 'var(--text-strong)' }}>{c.name?.trim() || 'Anonymous'}</span>
                <span className="text-xs" style={{ color: 'yellow' }}>{'★'.repeat(c.rating)}</span>
                <span className="badge text-xs" style={{ background: 'var(--surface)', color: 'var(--text-dim)', border: '1px solid var(--border)' }}>
                  on {appTitle(c.app_id)}
                </span>
                <span className="badge text-xs capitalize" style={{ background: c.status === 'approved' ? 'rgba(34,197,94,0.12)' : c.status === 'rejected' ? 'rgba(239,68,68,0.12)' : 'rgba(245,158,11,0.12)', color: c.status === 'approved' ? '#4ade80' : c.status === 'rejected' ? '#ef4444' : '#f59e0b' }}>
                  {c.status}
                </span>
                <span className="text-xs font-mono ml-auto" style={{ color: 'var(--text-dim)' }}>{new Date(c.created_at).toLocaleString()}</span>
              </div>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text)' }}>{c.body}</p>
              <div className="flex items-center gap-2 mt-4 pt-3" style={{ borderTop: '1px solid var(--border)' }}>
                {c.status !== 'approved' && (
                  <button onClick={() => setStatus(c, 'approved')} className="btn-secondary !px-3 !py-1.5 !text-xs" style={{ color: '#4ade80' }}>
                    <Check size={13} /> Approve
                  </button>
                )}
                {c.status !== 'rejected' && (
                  <button onClick={() => setStatus(c, 'rejected')} className="btn-secondary !px-3 !py-1.5 !text-xs" style={{ color: '#f59e0b' }}>
                    <XCircle size={13} /> Reject
                  </button>
                )}
                <button onClick={() => del(c)} className="btn-danger !px-3 !py-1.5 !text-xs">
                  <Trash2 size={13} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function InboxPanel({ messages, onChanged }: { messages: AppMessage[]; onChanged: () => Promise<void> }) {
  const [filter, setFilter] = useState<'all' | AppMessage['kind']>('all');
  const shown = messages.filter((m) => filter === 'all' || m.kind === filter);

  const setStatus = async (m: AppMessage, status: AppMessage['status']) => {
    await supabase.from('messages').update({ status }).eq('id', m.id);
    await onChanged();
  };
  const del = async (m: AppMessage) => {
    await supabase.from('messages').delete().eq('id', m.id);
    await onChanged();
  };
  const exportCsv = () => downloadCsv('nitinsmod-messages.csv', messages as unknown as Record<string, unknown>[]);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 mb-5">
        {(['all', 'request', 'contact', 'report'] as const).map((k) => (
          <button key={k} onClick={() => setFilter(k)} className="px-3.5 py-1.5 rounded-xl text-xs font-medium capitalize transition-all"
            style={filter === k ? { background: 'rgba(59,130,246,0.15)', color: 'var(--accent)' } : { color: 'var(--text-dim)', border: '1px solid var(--border)' }}>
            {k}
          </button>
        ))}
        <button onClick={exportCsv} className="btn-secondary !py-1.5 !text-xs ml-auto">
          <FileDown size={13} /> Export CSV
        </button>
      </div>
      {shown.length === 0 ? (
        <div className="card p-12 text-center" style={{ color: 'var(--text-dim)' }}>Inbox zero. Nice.</div>
      ) : (
        <div className="space-y-4">
          {shown.map((m) => (
            <div key={m.id} className="card p-5" style={m.status === 'new' ? { borderColor: 'rgba(59,130,246,0.4)' } : { opacity: 0.7 }}>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="badge capitalize" style={{ background: 'rgba(59,130,246,0.12)', color: 'var(--accent)' }}>{m.kind}</span>
                {m.status === 'new' && <span className="badge" style={{ background: 'rgba(34,197,94,0.12)', color: '#4ade80' }}>new</span>}
                <span className="text-xs font-mono ml-auto" style={{ color: 'var(--text-dim)' }}>{new Date(m.created_at).toLocaleString()}</span>
              </div>
              <p className="font-medium" style={{ color: 'var(--text-strong)' }}>{m.subject || '(no subject)'}</p>
              <p className="text-xs font-mono mt-0.5" style={{ color: 'var(--text-dim)' }}>{m.name} &lt;{m.email}&gt;</p>
              <p className="mt-3 text-sm whitespace-pre-line leading-relaxed" style={{ color: 'var(--text)' }}>{m.body}</p>
              <div className="flex items-center gap-2 mt-4 pt-3" style={{ borderTop: '1px solid var(--border)' }}>
                <button onClick={() => setStatus(m, m.status === 'new' ? 'archived' : 'new')} className="btn-secondary !px-3 !py-1.5 !text-xs">
                  {m.status === 'new' ? <Archive size={13} /> : <ArchiveRestore size={13} />}
                  {m.status === 'new' ? 'Archive' : 'Unarchive'}
                </button>
                <button onClick={() => del(m)} className="btn-danger !px-3 !py-1.5 !text-xs">
                  <Trash2 size={13} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Analytics({ apps, stats, comments, messages }: { apps: AppListing[]; stats: Map<string, AppStats>; comments: Comment[]; messages: AppMessage[] }) {
  const totalDownloads = Array.from(stats.values()).reduce((s, x) => s + x.downloads_total, 0);
  const downloads7d = Array.from(stats.values()).reduce((s, x) => s + x.downloads_7d, 0);
  const byCategory = CATEGORIES.map((c) => ({
    label: c.label,
    count: apps.filter((a) => a.category === c.slug).length,
  })).filter((x) => x.count > 0);
  const maxCat = Math.max(1, ...byCategory.map((x) => x.count));
  const topApps = [...apps]
    .sort((a, b) => (stats.get(b.id)?.downloads_total ?? 0) - (stats.get(a.id)?.downloads_total ?? 0))
    .slice(0, 5)
    .filter((a) => (stats.get(a.id)?.downloads_total ?? 0) > 0);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          ['Published listings', apps.filter((a) => a.status === 'published').length],
          ['Total real taps (Downloads / Opens)', totalDownloads],
          ['Real taps (7 days)', downloads7d],
          ['Pending comments', comments.filter((c) => c.status === 'pending').length],
          ['Inbox messages', messages.length],
          ['New messages', messages.filter((m) => m.status === 'new').length],
          ['Approved reviews', comments.filter((c) => c.status === 'approved').length],
          ['Categories in use', byCategory.length],
        ].map(([label, value]) => (
          <div key={label as string} className="card p-5">
            <p className="font-display text-2xl font-bold gradient-text">{value as number}</p>
            <p className="text-xs mt-1" style={{ color: 'var(--text-dim)' }}>{label as string}</p>
          </div>
        ))}
      </div>

      {byCategory.length > 0 && (
        <div className="card p-6">
          <p className="font-display font-semibold mb-4" style={{ color: 'var(--text-strong)' }}>Listings per category</p>
          <div className="space-y-2">
            {byCategory.map((x) => (
              <div key={x.label} className="flex items-center gap-3 text-sm">
                <span className="w-44 shrink-0 truncate" style={{ color: 'var(--text-dim)' }}>{x.label}</span>
                <div className="flex-1 h-2.5 rounded-full overflow-hidden" style={{ background: 'var(--surface)' }}>
                  <div className="h-full rounded-full" style={{ width: `${(x.count / maxCat) * 100}%`, background: 'linear-gradient(90deg, #3b82f6, #8b5cf6)' }} />
                </div>
                <span className="font-mono text-xs w-6 text-right" style={{ color: 'var(--text-dim)' }}>{x.count}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <div className="flex items-center justify-between mb-4">
          <p className="font-display font-semibold" style={{ color: 'var(--text-strong)' }}>Most downloaded</p>
          <button onClick={() => downloadCsv('nitinsmod-downloads.csv', Array.from(stats.values()) as unknown as Record<string, unknown>[])} className="btn-secondary !py-2 !text-xs">
            <FileDown size={14} /> Export stats CSV
          </button>
        </div>
        {topApps.length === 0 ? (
          <div className="card p-8 text-center text-sm" style={{ color: 'var(--text-dim)' }}>
            No download clicks counted yet. Counts appear here once visitors start downloading.
          </div>
        ) : (
          <div className="card divide-y" style={{ borderColor: 'var(--border)' }}>
            {topApps.map((a, i) => (
              <div key={a.id} className="flex items-center gap-3 px-5 py-3.5 text-sm" style={{ borderBottom: '1px solid var(--border)' }}>
                <span className="font-display font-bold" style={{ color: 'var(--accent)' }}>#{i + 1}</span>
                <Link to={`/apps/${a.slug}`} className="hover:opacity-75" style={{ color: 'var(--text-strong)' }}>{a.title}</Link>
                <span className="ml-auto font-mono text-xs" style={{ color: 'var(--text-dim)' }}>
                  {stats.get(a.id)?.downloads_total ?? 0} total · {stats.get(a.id)?.downloads_7d ?? 0} this week
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function SettingsPanel() {
  const [rows, setRows] = useState<{ key: string; value: string }[]>([]);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from('site_settings').select('*').order('key');
      setRows(
        (data ?? []).map((r: { key: string; value: unknown }) => ({
          key: r.key,
          value: typeof r.value === 'string' ? r.value : JSON.stringify(r.value),
        }))
      );
    })();
  }, []);

  const save = async () => {
    setBusy(true);
    setSaved(false);
    for (const r of rows.filter((r) => r.key.trim() && r.value.trim())) {
      let value: unknown = r.value;
      try { value = JSON.parse(r.value); } catch { /* keep string */ }
      await supabase
        .from('site_settings')
        .upsert({ key: r.key.trim(), value }, { onConflict: 'key' });
    }
    setBusy(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="max-w-2xl">
      <div className="card p-6 sm:p-8">
        <p className="font-display font-semibold mb-2" style={{ color: 'var(--text-strong)' }}>Site settings</p>
        <p className="text-sm mb-6" style={{ color: 'var(--text-dim)' }}>
          Key/value settings stored in the database (public read, admin write). Example keys:
          <code className="font-mono text-xs ml-1">announcement</code>,{' '}
          <code className="font-mono text-xs">telegram_channel</code>.
        </p>
        <div className="space-y-4">
          {rows.map((r, i) => (
            <div key={i} className="grid sm:grid-cols-[1fr_2fr_auto] gap-3 items-center">
              <input
                value={r.key}
                onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, key: e.target.value } : x)))}
                className="input-field font-mono text-xs"
                placeholder="key"
              />
              <input
                value={r.value}
                onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)))}
                className="input-field text-sm"
                placeholder="value"
              />
              <button
                onClick={() => setRows(rows.filter((_, j) => j !== i))}
                className="p-2 rounded-lg mx-auto"
                style={{ color: '#ef4444' }}
                title="Remove setting"
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-3 mt-6">
          <button onClick={() => setRows([...rows, { key: '', value: '' }])} className="btn-secondary !py-2 !text-xs">
            <Plus size={14} /> Add setting
          </button>
          <button onClick={save} disabled={busy} className="btn-primary !py-2 !text-xs">
            {busy ? <Loader2 size={14} className="animate-spin" /> : saved ? <Check size={14} /> : null}
            {saved ? 'Saved' : 'Save settings'}
          </button>
        </div>
      </div>
    </div>
  );
}

function ListingForm({
  initial,
  onClose,
  onSaved,
}: {
  initial: AppListing | null;
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const [form, setForm] = useState(() =>
    initial
      ? {
          id: initial.id,
          slug: initial.slug,
          title: initial.title,
          tagline: initial.tagline ?? '',
          description: initial.description ?? '',
          category: initial.category,
          version: initial.version ?? '',
          size: initial.size ?? '',
          platform: initial.platform,
          download_url: initial.download_url ?? '',
          image_url: initial.image_url ?? '',
          screenshots: initial.screenshots.join('\n'),
          changelog: initial.changelog ?? '',
          license: initial.license ?? '',
          checksum: initial.checksum ?? '',
          tags: initial.tags.join(', '),
          status: initial.status,
          featured: initial.featured,
        }
      : { ...EMPTY }
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm((f) => ({ ...f, [k]: v }));

  const togglePlatform = (p: Platform) =>
    set('platform', form.platform.includes(p) ? form.platform.filter((x) => x !== p) : [...form.platform, p]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);

    const slug = form.slug.trim() || slugify(form.title);
    if (!slug) {
      setError('A slug or title is needed for the page address.');
      setBusy(false);
      return;
    }

    const payload = {
      slug,
      title: form.title.trim(),
      tagline: form.tagline.trim() || null,
      description: form.description.trim() || null,
      category: form.category,
      version: form.version.trim() || null,
      size: form.size.trim() || null,
      platform: form.platform,
      download_url: form.download_url.trim() || null,
      image_url: form.image_url.trim() || null,
      screenshots: form.screenshots.split('\n').map((s) => s.trim()).filter(isHttpUrl),
      changelog: form.changelog.trim() || null,
      license: form.license.trim() || null,
      checksum: form.checksum.trim() || null,
      tags: form.tags.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean),
      status: form.status,
      featured: form.featured,
    };

    const { error: err } = form.id
      ? await supabase.from('apps').update(payload).eq('id', form.id)
      : await supabase.from('apps').insert(payload);

    if (err) {
      setError(
        err.message.includes('duplicate')
          ? 'That page address (slug) is already used by another listing.'
          : err.message
      );
      setBusy(false);
      return;
    }
    await onSaved();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-6 bg-black/70 backdrop-blur-sm overflow-y-auto">
      <div className="card w-full max-w-2xl !rounded-b-none sm:!rounded-xl max-h-[92vh] overflow-y-auto" style={{ background: 'var(--surface-solid)' }}>
        <div className="sticky top-0 flex items-center justify-between px-6 py-4 z-10" style={{ borderBottom: '1px solid var(--border)', background: 'var(--surface-solid)' }}>
          <h2 className="font-display font-semibold text-lg" style={{ color: 'var(--text-strong)' }}>
            {form.id ? 'Edit listing' : 'New listing'}
          </h2>
          <button onClick={onClose} className="p-2 rounded-lg" style={{ color: 'var(--text-dim)' }}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>Title *</label>
              <input required value={form.title} onChange={(e) => { set('title', e.target.value); if (!form.id && !form.slug) set('slug', slugify(e.target.value)); }} className="input-field" placeholder="App name" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>Page address (slug) *</label>
              <input required value={form.slug} onChange={(e) => set('slug', slugify(e.target.value))} className="input-field font-mono text-xs" placeholder="app-name" />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>Category</label>
              <select value={form.category} onChange={(e) => set('category', e.target.value as Category)} className="input-field">
                {CATEGORIES.map((c) => (
                  <option key={c.slug} value={c.slug}>{c.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>Platforms</label>
              <div className="flex flex-wrap gap-2 pt-1">
                {PLATFORMS.map((p) => (
                  <button
                    key={p.slug}
                    type="button"
                    onClick={() => togglePlatform(p.slug)}
                    className="px-3 py-1.5 rounded-xl text-xs font-medium border transition-all"
                    style={form.platform.includes(p.slug) ? { background: 'rgba(59,130,246,0.15)', borderColor: 'rgba(59,130,246,0.5)', color: 'var(--accent)' } : { borderColor: 'var(--border)', color: 'var(--text-dim)' }}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-5">
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>Version</label>
              <input value={form.version} onChange={(e) => set('version', e.target.value)} className="input-field" placeholder="1.0.0" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>Size</label>
              <input value={form.size} onChange={(e) => set('size', e.target.value)} className="input-field" placeholder="e.g. 24 MB" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>License</label>
              <input value={form.license} onChange={(e) => set('license', e.target.value)} className="input-field" placeholder="e.g. MIT / Free" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>Tagline</label>
            <input value={form.tagline} onChange={(e) => set('tagline', e.target.value)} className="input-field" placeholder="One-line summary shown on cards" />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>Description</label>
            <textarea rows={5} value={form.description} onChange={(e) => set('description', e.target.value)} className="input-field resize-y" placeholder="Full description shown on the detail page…" />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>
              Download URL — leave empty to show "Coming Soon" (https only)
            </label>
            <input type="url" value={form.download_url} onChange={(e) => set('download_url', e.target.value)} className="input-field font-mono text-xs" placeholder="https://drive.google.com/… or https://github.com/…/releases" />
          </div>

          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>Cover image URL (https)</label>
              <input type="url" value={form.image_url} onChange={(e) => set('image_url', e.target.value)} className="input-field font-mono text-xs" placeholder="https://…" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>Checksum</label>
              <input value={form.checksum} onChange={(e) => set('checksum', e.target.value)} className="input-field font-mono text-xs" placeholder="sha256…" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>Screenshot URLs (one per line, https)</label>
            <textarea rows={3} value={form.screenshots} onChange={(e) => set('screenshots', e.target.value)} className="input-field font-mono text-xs resize-y" placeholder={'https://…/shot1.png\nhttps://…/shot2.png'} />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>Changelog</label>
            <textarea rows={3} value={form.changelog} onChange={(e) => set('changelog', e.target.value)} className="input-field resize-y" placeholder={'v1.0 — initial release'} />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>Tags (comma separated)</label>
            <input value={form.tags} onChange={(e) => set('tags', e.target.value)} className="input-field" placeholder="modded, video, editor" />
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>Status</label>
              <select value={form.status} onChange={(e) => set('status', e.target.value as 'draft' | 'published')} className="input-field">
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
            <label className="flex items-center gap-3 cursor-pointer select-none pt-5">
              <input type="checkbox" checked={form.featured} onChange={(e) => set('featured', e.target.checked)} className="w-4 h-4" />
              <span className="text-sm" style={{ color: 'var(--text)' }}>Feature on the home page</span>
            </label>
          </div>

          {error && (
            <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3">{error}</p>
          )}

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button type="submit" disabled={busy} className="btn-primary flex-1">
              {busy ? <Loader2 size={16} className="animate-spin" /> : <DownloadIcon size={16} />}
              {form.id ? 'Save changes' : 'Create listing'}
            </button>
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function isHttpUrl(s: string): boolean {
  try {
    return new URL(s).protocol === 'https:';
  } catch {
    return false;
  }
}

function OwnerLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error: err } = await supabase.auth.signInWithPassword({ email, password });
    if (err) {
      setError(
        err.message === 'Invalid login credentials'
          ? 'Wrong email or password. Try again.'
          : err.message
      );
    }
    setBusy(false);
  };

  return (
    <div className="max-w-md mx-auto px-4 py-20">
      <div className="text-center mb-8">
        <Lock size={30} className="mx-auto mb-3" style={{ color: 'var(--accent)' }} />
        <h1 className="font-display text-2xl font-bold" style={{ color: 'var(--text-strong)' }}>
          Owner sign in
        </h1>
        <p className="mt-2 text-sm" style={{ color: 'var(--text-dim)' }}>
          Restricted area — admin access is locked to {SITE.email} only.
        </p>
      </div>
      <form onSubmit={handleSubmit} className="card p-6 sm:p-8 space-y-5">
        <input
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="input-field"
          placeholder="Owner email"
          aria-label="Email"
        />
        <input
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="input-field"
          placeholder="Password"
          aria-label="Password"
        />
        {error && (
          <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3">{error}</p>
        )}
        <button type="submit" disabled={busy} className="btn-primary w-full">
          {busy ? <Loader2 size={16} className="animate-spin" /> : <Lock size={15} />}
          Sign in
        </button>
      </form>
    </div>
  );
}
