import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { authService } from '../services/authService';
import type { AuthMode } from '../types/auth';
import './LoginPage.css';

interface StatusMessage {
  text: string;
  tone: 'error' | 'success' | 'info';
}

export function LoginPage() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();

  const [mode, setMode] = useState<AuthMode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
    <div className="auth-shell">
      <div className="auth-container">
        <header className="auth-header">
          <div className="auth-eyebrow">Your 60-day execution system</div>
          <h1>Job Switch Tracker</h1>
          <p>
            Sign in with the same email on each device to sync your tracker.
          </p>
        </header>

        <main className="auth-card">
          <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signin'}
              className={`auth-tab${mode === 'signin' ? ' active' : ''}`}
              onClick={() => handleModeChange('signin')}
              disabled={submitting}
            >
              Sign in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signup'}
              className={`auth-tab${mode === 'signup' ? ' active' : ''}`}
              onClick={() => handleModeChange('signup')}
              disabled={submitting}
            >
              Create account
            </button>
          </div>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="auth-field">
              <label htmlFor="authEmail">Email</label>
              <input
                id="authEmail"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={submitting}
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="authPassword">Password</label>
              <input
                id="authPassword"
                type="password"
                autoComplete={
                  mode === 'signin' ? 'current-password' : 'new-password'
                }
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={submitting}
                required
              />
            </div>

            <button
              type="submit"
              className="btn primary auth-submit"
              disabled={submitting || authLoading}
            >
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
              className={`auth-status ${status.tone}`}
              role="status"
              aria-live="polite"
            >
              {status.text}
            </p>
          )}
        </main>

        <p className="auth-footer">
          A realistic system beats an intense plan you cannot sustain.
        </p>
      </div>
    </div>
  );
}
