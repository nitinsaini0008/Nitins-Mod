import { useEffect, useState, type FormEvent } from 'react';
import {
  CloudUpload,
  FolderOpen,
  Download,
  Trash2,
  Loader2,
  LogOut,
  HardDrive,
  FileText,
  Lock,
  KeyRound,
  Mail,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';

type Mode = 'signin' | 'signup' | 'forgot';

interface StorageInfo {
  used_bytes: number;
  total_bytes: number | null;
  per_file_limit: number | null;
}

interface UserFile {
  name: string;
  size: number;
  created_at: string;
}

function fmtBytes(b: number | null | undefined): string {
  if (b === null || b === undefined) return '—';
  if (b < 1024) return `${b} B`;
  if (b < 1048576) return `${(b / 1024).toFixed(1)} KB`;
  if (b < 1073741824) return `${(b / 1048576).toFixed(1)} MB`;
  return `${(b / 1073741824).toFixed(2)} GB`;
}

export function CloudStoragePage() {
  const { user, loading: authLoading } = useAuth();

  if (authLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 flex justify-center">
        <Loader2 size={28} className="animate-spin" style={{ color: 'var(--accent)' }} />
      </div>
    );
  }

  return user ? <FileManager /> : <AuthScreens />;
}

function AuthScreens() {
  const [mode, setMode] = useState<Mode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);

    if (mode === 'signin') {
      const { error: err } = await supabase.auth.signInWithPassword({ email, password });
      if (err) {
        setError(
          err.message === 'Invalid login credentials'
            ? 'Wrong email or password. Try again.'
            : err.message
        );
        setBusy(false);
        return;
      }
    } else if (mode === 'signup') {
      const { error: err } = await supabase.auth.signUp({ email, password });
      if (err) {
        setError(
          err.message.includes('already registered')
            ? 'That email already has an account — sign in instead.'
            : err.message
        );
        setBusy(false);
        return;
      }
      setNotice('Account created — you are signed in.');
    } else {
      const { error: err } = await supabase.auth.resetPasswordForEmail(email);
      if (err) {
        setError(err.message);
        setBusy(false);
        return;
      }
      setNotice('Password reset email sent — check your inbox.');
      setBusy(false);
      return;
    }
    setBusy(false);
  };

  const titles: Record<Mode, string> = {
    signin: 'Sign in to Cloud Storage',
    signup: 'Create your account',
    forgot: 'Reset your password',
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="text-center mb-8">
        <span
          className="inline-flex items-center justify-center w-14 h-14 rounded-2xl text-white mb-4"
          style={{ background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)' }}
        >
          <FolderOpen size={26} />
        </span>
        <h1 className="font-display text-2xl font-bold" style={{ color: 'var(--text-strong)' }}>
          {titles[mode]}
        </h1>
        <p className="mt-2 text-sm" style={{ color: 'var(--text-dim)' }}>
          A private folder for every account. Files are visible only to you.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="card p-6 sm:p-8 space-y-5">
        <div>
          <label htmlFor="cs-email" className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>
            Email
          </label>
          <input
            id="cs-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input-field"
            placeholder="you@example.com"
          />
        </div>

        {mode !== 'forgot' && (
          <div>
            <label htmlFor="cs-password" className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>
              Password
            </label>
            <input
              id="cs-password"
              type="password"
              required
              minLength={6}
              autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-field"
              placeholder="••••••••"
            />
          </div>
        )}

        {error && (
          <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3">{error}</p>
        )}
        {notice && (
          <p className="text-sm rounded-xl px-4 py-3" style={{ background: 'rgba(59,130,246,0.1)', color: 'var(--accent)', border: '1px solid rgba(59,130,246,0.3)' }}>
            {notice}
          </p>
        )}

        <button type="submit" disabled={busy} className="btn-primary w-full">
          {busy ? (
            <Loader2 size={16} className="animate-spin" />
          ) : mode === 'signin' ? (
            <Lock size={15} />
          ) : mode === 'signup' ? (
            <Mail size={15} />
          ) : (
            <KeyRound size={15} />
          )}
          {mode === 'signin' ? 'Sign in' : mode === 'signup' ? 'Create account' : 'Send reset link'}
        </button>

        <div className="flex flex-wrap justify-between gap-2 text-sm">
          {mode === 'signin' ? (
            <>
              <button type="button" onClick={() => { setMode('signup'); setError(null); setNotice(null); }} className="font-medium" style={{ color: 'var(--accent)' }}>
                Need an account? Sign up
              </button>
              <button type="button" onClick={() => { setMode('forgot'); setError(null); setNotice(null); }} className="font-medium" style={{ color: 'var(--text-dim)' }}>
                Forgot password?
              </button>
            </>
          ) : (
            <button type="button" onClick={() => { setMode('signin'); setError(null); setNotice(null); }} className="font-medium mx-auto" style={{ color: 'var(--accent)' }}>
              Back to sign in
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

function FileManager() {
  const { user, signOut } = useAuth();
  const [info, setInfo] = useState<StorageInfo | null>(null);
  const [files, setFiles] = useState<UserFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [opError, setOpError] = useState<string | null>(null);
  const [confirmName, setConfirmName] = useState<string | null>(null);

  const refresh = async () => {
    const { data: infoData } = await supabase.rpc('get_storage_info');
    if (infoData && infoData.length > 0) {
      setInfo({
        used_bytes: Number(infoData[0].used_bytes),
        total_bytes: infoData[0].total_bytes === null ? null : Number(infoData[0].total_bytes),
        per_file_limit: infoData[0].per_file_limit === null ? null : Number(infoData[0].per_file_limit),
      });
    }
    const { data: list } = await supabase.storage
      .from('user-files')
      .list(`${user!.id}/`, { limit: 200, sortBy: { column: 'created_at', order: 'desc' } });
    setFiles(
      (list ?? [])
        .filter((f) => f.name !== '.emptyFolderPlaceholder')
        .map((f) => ({
          name: f.name,
          size: (f.metadata as { size?: number } | null)?.size ?? 0,
          created_at: f.created_at ?? '',
        }))
    );
    setLoading(false);
  };

  useEffect(() => {
    (async () => {
      setLoading(true);
      await refresh();
      setLoading(false);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setOpError(null);

    if (info?.per_file_limit && file.size > info.per_file_limit) {
      setOpError(`That file is larger than the per-file limit (${fmtBytes(info.per_file_limit)}).`);
      return;
    }
    if (info?.total_bytes && info.used_bytes + file.size > info.total_bytes) {
      setOpError('Not enough quota left for that file — delete something first.');
      return;
    }

    setUploading(true);
    const { error: err } = await supabase.storage
      .from('user-files')
      .upload(`${user!.id}/${file.name}`, file, { upsert: false });
    setUploading(false);
    if (err) {
      setOpError(
        err.message.includes('quota') || err.message.includes('exceed')
          ? 'Upload rejected — you are over your storage quota.'
          : err.message
      );
      return;
    }
    await refresh();
  };

  const handleDownload = async (f: UserFile) => {
    const { data } = await supabase.storage.from('user-files').createSignedUrl(`${user!.id}/${f.name}`, 60);
    if (data?.signedUrl) window.open(data.signedUrl, '_blank', 'noopener,noreferrer');
  };

  const handleDelete = async (f: UserFile) => {
    if (confirmName !== f.name) {
      setConfirmName(f.name);
      return;
    }
    setConfirmName(null);
    await supabase.storage.from('user-files').remove([`${user!.id}/${f.name}`]);
    await refresh();
  };

  const pct =
    info?.total_bytes && info.total_bytes > 0
      ? Math.min(100, (info.used_bytes / info.total_bytes) * 100)
      : null;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold" style={{ color: 'var(--text-strong)' }}>
            Cloud <span className="gradient-text">Storage</span>
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-dim)' }}>
            Signed in as {user!.email}
          </p>
        </div>
        <button onClick={() => signOut()} className="btn-secondary !py-2 !text-xs inline-flex items-center gap-1.5">
          <LogOut size={14} />
          Sign out
        </button>
      </div>

      {/* Real quota from the backend */}
      <div className="card p-6 mb-8">
        <div className="flex items-center justify-between mb-3">
          <p className="font-display font-semibold text-sm inline-flex items-center gap-2" style={{ color: 'var(--text-strong)' }}>
            <HardDrive size={16} style={{ color: 'var(--accent)' }} />
            Your storage
          </p>
          {info?.per_file_limit && (
            <span className="text-xs font-mono" style={{ color: 'var(--text-dim)' }}>
              Max {fmtBytes(info.per_file_limit)} per file
            </span>
          )}
        </div>
        {pct !== null && info?.total_bytes ? (
          <>
            <div className="h-2.5 rounded-full overflow-hidden mb-2" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
              <div
                className="h-full rounded-full transition-all"
                style={{ width: `${pct}%`, background: 'linear-gradient(90deg, #3b82f6, #8b5cf6)' }}
              />
            </div>
            <p className="text-xs" style={{ color: 'var(--text-dim)' }}>
              {fmtBytes(info.used_bytes)} used of {fmtBytes(info.total_bytes)} ({fmtBytes(Math.max(0, info.total_bytes - info.used_bytes))} available)
            </p>
          </>
        ) : (
          <p className="text-xs" style={{ color: 'var(--text-dim)' }}>
            {fmtBytes(info?.used_bytes ?? 0)} used
          </p>
        )}
      </div>

      {/* Upload */}
      <label className="card card-hover p-6 flex items-center justify-center gap-3 cursor-pointer mb-6">
        <input type="file" className="hidden" onChange={handleUpload} disabled={uploading} />
        {uploading ? (
          <Loader2 size={18} className="animate-spin" style={{ color: 'var(--accent)' }} />
        ) : (
          <CloudUpload size={20} style={{ color: 'var(--accent)' }} />
        )}
        <span className="font-display font-semibold text-sm" style={{ color: 'var(--text-strong)' }}>
          {uploading ? 'Uploading…' : 'Upload a file'}
        </span>
      </label>

      {opError && (
        <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 mb-6">{opError}</p>
      )}

      {/* File list */}
      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 size={26} className="animate-spin" style={{ color: 'var(--accent)' }} />
        </div>
      ) : files.length === 0 ? (
        <div className="card p-12 text-center">
          <FolderOpen size={32} className="mx-auto mb-3" style={{ color: 'var(--text-dim)' }} />
          <p className="font-display font-semibold" style={{ color: 'var(--text-strong)' }}>
            Your storage is empty
          </p>
          <p className="mt-2 text-sm" style={{ color: 'var(--text-dim)' }}>
            Upload your first file above — only you can see it.
          </p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          {files.map((f) => (
            <div
              key={f.name}
              className="flex items-center gap-3 px-5 py-3.5"
              style={{ borderBottom: '1px solid var(--border)' }}
            >
              <FileText size={16} style={{ color: 'var(--text-dim)' }} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium truncate" style={{ color: 'var(--text-strong)' }}>
                  {f.name}
                </p>
                <p className="text-xs font-mono" style={{ color: 'var(--text-dim)' }}>
                  {fmtBytes(f.size)}
                  {f.created_at && ` · ${new Date(f.created_at).toLocaleDateString()}`}
                </p>
              </div>
              <button
                onClick={() => handleDownload(f)}
                className="p-2 rounded-lg transition-colors"
                style={{ color: 'var(--accent)' }}
                title="Download"
              >
                <Download size={16} />
              </button>
              <button
                onClick={() => handleDelete(f)}
                className="p-2 rounded-lg transition-colors"
                style={{ color: confirmName === f.name ? '#ef4444' : 'var(--text-dim)' }}
                title={confirmName === f.name ? 'Click again to confirm' : 'Delete'}
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
