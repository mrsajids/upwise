import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme';
import { authService } from '../services/authService';

interface NavbarProps {
  onMenuClick: () => void;
}

const ROUTE_META: Record<string, { title: string; subtitle: string }> = {
  '/': {
    title: 'Dashboard',
    subtitle: 'Your 60-day execution overview',
  },
  '/daily': {
    title: 'Daily Tracker',
    subtitle: 'Protect the habit with Minimum, Normal, or High mode',
  },
  '/roadmap': {
    title: '60-Day Roadmap',
    subtitle: 'Four phases from fundamentals to interview execution',
  },
  '/weekly': {
    title: 'Weekly Review',
    subtitle: 'Steady progress, blockers, and next week adjustments',
  },
  '/pipeline': {
    title: 'Job Pipeline',
    subtitle: 'Track applications, recruiter calls, and interview rounds',
  },
  '/calendar': {
    title: '60-Day Calendar',
    subtitle: 'Review or update any day in your 60-day plan',
  },
  '/customize': {
    title: 'Customize Plan',
    subtitle: 'Tailor duration, targets, phases, and daily tasks',
  },
};

export function Navbar({ onMenuClick }: NavbarProps) {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [signingOut, setSigningOut] = useState(false);

  const meta = ROUTE_META[pathname] ?? {
    title: 'Job Switch Tracker',
    subtitle: '60-day execution system',
  };

  const userInitial = (user?.email?.[0] ?? 'U').toUpperCase();

  async function handleSignOut() {
    setSigningOut(true);
    await authService.signOut();
    setSigningOut(false);
    navigate('/login', { replace: true });
  }

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-card/85 px-4 py-3 backdrop-blur-md sm:px-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Open navigation menu"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line bg-card text-ink transition hover:bg-surface lg:hidden"
          >
            <svg className="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
            </svg>
          </button>

          <div className="min-w-0">
            <h1 className="truncate text-base font-bold tracking-tight text-ink sm:text-lg">
              {meta.title}
            </h1>
            <p className="hidden truncate text-xs text-muted sm:block">
              {meta.subtitle}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
            }
            title={
              theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
            }
            className="inline-flex h-8.5 w-8.5 items-center justify-center rounded-xl border border-line bg-card text-muted transition hover:bg-surface hover:text-ink"
          >
            {theme === 'dark' ? (
              <svg className="h-4 w-4 text-amber-400" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" />
              </svg>
            ) : (
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" />
              </svg>
            )}
          </button>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-600/15 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-400/20">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Synced
          </span>

          <div
            className="hidden items-center gap-2 rounded-xl border border-line bg-surface px-2.5 py-1.5 sm:flex"
            title={user?.email ?? undefined}
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-500 text-[11px] font-bold text-white">
              {userInitial}
            </span>
            <span className="max-w-44 truncate text-xs font-medium text-ink">
              {user?.email ?? 'Signed in'}
            </span>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="rounded-xl border border-line bg-card px-3 py-1.5 text-xs font-semibold text-ink transition hover:bg-surface disabled:cursor-not-allowed disabled:opacity-60"
          >
            {signingOut ? 'Signing out…' : 'Sign out'}
          </button>
        </div>
      </div>
    </header>
  );
}
