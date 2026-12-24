import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogIn, UserPlus, ShieldCheck, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { SITE } from '@/lib/types';

export function SignInPage() {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/';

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
      navigate(from, { replace: true });
    } else {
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
      setNotice(
        'Account created. You are signed in. Admin access is only available to ' +
          SITE.email +
          '.'
      );
    }
    setBusy(false);
  };

  return (
    <div className="max-w-md mx-auto px-4 py-20">
      <div className="text-center mb-8">
        <span className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-cyan/10 border border-cyan/30 text-cyan mb-4 animate-pulse-glow">
          <ShieldCheck size={26} />
        </span>
        <h1 className="font-display text-2xl font-bold text-white">
          {mode === 'signin' ? 'Sign in' : 'Create an account'}
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          {mode === 'signin'
            ? 'Sign in with the owner account to manage the site.'
            : `Create an account. Admin access is locked to ${SITE.email}.`}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="card p-6 sm:p-8 space-y-5">
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-slate-300 mb-1.5">
            Email
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input-field"
            placeholder="you@example.com"
          />
        </div>
        <div>
          <label htmlFor="password" className="block text-sm font-medium text-slate-300 mb-1.5">
            Password
          </label>
          <input
            id="password"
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

        {error && (
          <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3">
            {error}
          </p>
        )}
        {notice && (
          <p className="text-sm text-cyan bg-cyan/10 border border-cyan/30 rounded-lg px-4 py-3">
            {notice}
          </p>
        )}

        <button type="submit" disabled={busy} className="btn-primary w-full">
          {busy ? (
            <Loader2 size={16} className="animate-spin" />
          ) : mode === 'signin' ? (
            <LogIn size={16} />
          ) : (
            <UserPlus size={16} />
          )}
          {mode === 'signin' ? 'Sign in' : 'Create account'}
        </button>

        <p className="text-center text-sm text-slate-400">
          {mode === 'signin' ? (
            <>
              No account?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setError(null);
                }}
                className="text-cyan hover:text-cyan-soft font-medium"
              >
                Sign up
              </button>
            </>
          ) : (
            <>
              Already registered?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setError(null);
                }}
                className="text-cyan hover:text-cyan-soft font-medium"
              >
                Sign in
              </button>
            </>
          )}
        </p>
      </form>

      <p className="mt-6 text-center text-xs text-slate-600">
        Just here for the downloads?{' '}
        <Link to="/downloads" className="text-cyan/70 hover:text-cyan">
          Browse the arsenal
        </Link>{' '}
        — no account needed.
      </p>
    </div>
  );
}
