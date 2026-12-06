import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { authService } from '../services/authService';
import type { AuthMode } from '../types/auth';

interface StatusMessage {
  text: string;
  tone: 'error' | 'success' | 'info';
}

const STATUS_STYLES: Record<StatusMessage['tone'], string> = {
  error: 'border-red-200 bg-red-50 text-red-700',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  info: 'border-brand-100 bg-brand-50 text-brand-700',
};

export function LoginPage() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();

  const [mode, setMode] = useState<AuthMode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<StatusMessage | null>(null);

  if (!authLoading && user) {
    return <Navigate to="/" replace />;
  }

  function handleModeChange(nextMode: AuthMode) {
    setMode(nextMode);
    setStatus(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedEmail = email.trim();

    if (!trimmedEmail || !password) {
      setStatus({ text: 'Enter your email and password.', tone: 'error' });
      return;
    }

    if (mode === 'signup' && password.length < 6) {
      setStatus({
        text: 'Use a password with at least 6 characters.',
        tone: 'error',
      });
      return;
    }

    setSubmitting(true);
    setStatus({
      text: mode === 'signin' ? 'Signing in…' : 'Creating account…',
      tone: 'info',
    });

    const result =
      mode === 'signin'
        ? await authService.signIn(trimmedEmail, password)
        : await authService.signUp(trimmedEmail, password);

    setSubmitting(false);

    if (result.error) {
      setStatus({ text: result.error, tone: 'error' });
      return;
    }

    if (result.needsEmailConfirmation) {
      setStatus({
        text: 'Account created. Check your email to confirm the account, then sign in here.',
        tone: 'success',
      });
      setMode('signin');
      return;
    }

    navigate('/', { replace: true });
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-surface px-4 py-10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-40 -z-0 flex justify-center blur-3xl"
      >
        <div className="h-80 w-[38rem] rounded-full bg-gradient-to-tr from-brand-500/20 via-indigo-400/15 to-emerald-300/15" />
      </div>

      <div className="relative z-10 w-full max-w-md">
        <header className="mb-7 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-500 text-white shadow-lg shadow-brand-500/25">
            <svg
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z"
              />
            </svg>
          </div>
          <p className="text-[11px] font-bold tracking-[0.14em] text-brand-500 uppercase">
            Your 60-day execution system
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-ink">
            Job Switch Tracker
          </h1>
          <p className="mt-2 text-sm text-muted">
            Sign in with the same email on each device to sync your tracker.
          </p>
        </header>

        <main className="rounded-2xl bg-white p-6 shadow-xl shadow-slate-900/5 ring-1 ring-slate-900/5 sm:p-7">
          <div
            className="mb-6 grid grid-cols-2 gap-1.5 rounded-xl bg-surface p-1"
            role="tablist"
            aria-label="Authentication mode"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signin'}
              onClick={() => handleModeChange('signin')}
              disabled={submitting}
              className={`rounded-lg py-2 text-sm font-semibold transition ${
                mode === 'signin'
                  ? 'bg-white text-ink shadow-xs ring-1 ring-slate-900/5'
                  : 'text-muted hover:text-ink'
              }`}
            >
              Sign in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signup'}
              onClick={() => handleModeChange('signup')}
              disabled={submitting}
              className={`rounded-lg py-2 text-sm font-semibold transition ${
                mode === 'signup'
                  ? 'bg-white text-ink shadow-xs ring-1 ring-slate-900/5'
                  : 'text-muted hover:text-ink'
              }`}
            >
              Create account
            </button>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit} noValidate>
            <div>
              <label
                htmlFor="authEmail"
                className="mb-1.5 block text-xs font-semibold text-muted"
              >
                Email address
              </label>
              <input
                id="authEmail"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={submitting}
                required
                className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-slate-400 transition focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 focus:outline-none disabled:bg-slate-50"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="authPassword"
                  className="block text-xs font-semibold text-muted"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="text-xs font-medium text-brand-500 hover:text-brand-600"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              <input
                id="authPassword"
                type={showPassword ? 'text' : 'password'}
                autoComplete={
                  mode === 'signin' ? 'current-password' : 'new-password'
                }
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={submitting}
                required
                className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-slate-400 transition focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 focus:outline-none disabled:bg-slate-50"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || authLoading}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-brand-500/20 transition hover:bg-brand-600 focus:ring-4 focus:ring-brand-500/20 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting && (
                <span
                  className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
                  aria-hidden="true"
                />
              )}
              {submitting
                ? mode === 'signin'
                  ? 'Signing in…'
                  : 'Creating account…'
                : mode === 'signin'
                  ? 'Sign in'
                  : 'Create account'}
            </button>
          </form>

          {status && (
            <p
              className={`mt-4 rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed font-medium ${STATUS_STYLES[status.tone]}`}
              role="status"
              aria-live="polite"
            >
              {status.text}
            </p>
          )}
        </main>

        <p className="mt-6 text-center text-xs text-muted">
          A realistic system beats an intense plan you cannot sustain.
        </p>
      </div>
    </div>
  );
}
