import React from 'react';
import {
  CalendarDays,
  CloudCheck,
  Flag,
  Quote,
  RefreshCw,
} from 'lucide-react';

interface BannerTheme {
  gradient: string;
  m1: string;
  m2: string;
  m3: string;
  highlight: string;
}

const BANNER_THEMES: BannerTheme[] = [
  {
    gradient: 'from-blue-600 via-indigo-700 to-violet-800 shadow-indigo-500/15',
    m1: '#818cf8',
    m2: '#312e81',
    m3: '#7c3aed',
    highlight: '#c7d2fe',
  },
  {
    gradient: 'from-emerald-600 via-teal-700 to-cyan-800 shadow-teal-500/15',
    m1: '#5eead4',
    m2: '#134e4a',
    m3: '#0f766e',
    highlight: '#ccfbf1',
  },
  {
    gradient: 'from-rose-600 via-pink-700 to-indigo-800 shadow-rose-500/15',
    m1: '#fda4af',
    m2: '#4c1d95',
    m3: '#be185d',
    highlight: '#ffe4e6',
  },
  {
    gradient: 'from-sky-600 via-blue-700 to-indigo-900 shadow-sky-500/15',
    m1: '#7dd3fc',
    m2: '#1e3a8a',
    m3: '#1d4ed8',
    highlight: '#e0f2fe',
  },
  {
    gradient: 'from-amber-600 via-orange-700 to-rose-800 shadow-orange-500/15',
    m1: '#fdba74',
    m2: '#7c2d12',
    m3: '#be123c',
    highlight: '#ffedd5',
  },
  {
    gradient: 'from-slate-700 via-indigo-800 to-slate-900 shadow-slate-500/15',
    m1: '#94a3b8',
    m2: '#0f172a',
    m3: '#3730a3',
    highlight: '#e2e8f0',
  },
];

interface DailyQuoteBannerProps {
  currentDay: number;
  totalDays: number;
  phase: string;
  quote: string;
  author: string;
  themeIndex?: number;
  isSynced?: boolean;
  isLoading?: boolean;
  onNewQuote: () => void;
}

export const DailyQuoteBanner: React.FC<DailyQuoteBannerProps> = ({
  currentDay,
  totalDays,
  phase,
  quote,
  author,
  themeIndex = 0,
  isSynced = true,
  isLoading = false,
  onNewQuote,
}) => {
  const theme = BANNER_THEMES[themeIndex % BANNER_THEMES.length] ?? BANNER_THEMES[0];
  const progress =
    totalDays > 0
      ? Math.min(100, Math.max(0, Math.round((currentDay / totalDays) * 100)))
      : 0;

  return (
    <section
      className={`relative isolate overflow-hidden rounded-2xl
      bg-gradient-to-br ${theme.gradient}
      p-4 text-white shadow-lg transition-colors duration-500 sm:p-5`}
    >
      {/* Decorative background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -right-24
          h-96 w-96 rounded-full bg-white/10 blur-3xl"
      />

      {/* Mountain illustration */}
      <svg
        aria-hidden="true"
        viewBox="0 0 600 300"
        className="pointer-events-none absolute right-0 bottom-0
          hidden h-full w-[45%] opacity-30 lg:block"
        preserveAspectRatio="xMaxYMax meet"
      >
        <path
          d="M0 300 Q120 200 200 250 T400 130 T600 80 V300 Z"
          fill={theme.m1}
        />
        <path
          d="M0 300 L170 210 L250 260 L450 60 L600 210 V300 Z"
          fill={theme.m2}
        />
        <path
          d="M400 110 L450 60 L490 100 L460 90 L440 115 Z"
          fill={theme.highlight}
        />
        <path
          d="M100 300 L300 230 L400 260 L600 180 V300 Z"
          fill={theme.m3}
        />
        <path
          d="M450 60 V15 H500 L485 30 H450"
          stroke="white"
          strokeWidth="3"
          fill={theme.highlight}
        />
      </svg>

      <div className="relative z-10">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 rounded-full
              bg-white/15 px-3 py-1 text-xs font-semibold
              ring-1 ring-white/10 backdrop-blur-sm ring-inset"
            >
              <CalendarDays size={13} />
              Day {currentDay} of {totalDays}
              <span className="text-white/50">•</span>
              {phase}
            </span>

            <span
              className={`inline-flex items-center gap-1.5
              rounded-full px-2.5 py-1 text-xs font-semibold
              ${
                isSynced
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-amber-100 text-amber-700'
              }`}
            >
              <CloudCheck size={13} />
              {isSynced ? 'Cloud synced' : 'Not synced'}
            </span>
          </div>

          <button
            type="button"
            onClick={onNewQuote}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 rounded-xl
              border border-white/20 bg-white/10 px-3 py-1.5
              text-xs font-medium backdrop-blur-sm transition-all
              hover:bg-white/20 focus-visible:outline focus-visible:outline-2
              focus-visible:outline-offset-2 focus-visible:outline-white
              active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              size={13}
              className={isLoading ? 'animate-spin' : ''}
            />
            New quote
          </button>
        </div>

        {/* Quote section */}
        <div className="mt-4 max-w-3xl">
          <div className="flex items-start gap-2.5">
            <Quote
              size={22}
              className="mt-0.5 shrink-0 rotate-180 text-white/40"
              fill="currentColor"
              strokeWidth={0}
            />
            <div>
              <p className="text-base leading-snug font-bold tracking-tight sm:text-xl">
                {quote}
              </p>
              <div className="mt-1.5 flex items-center gap-2.5">
                <span className="h-px w-6 bg-white/50" />
                <span className="text-xs font-medium text-indigo-100 sm:text-sm">
                  {author}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Progress section */}
        <div
          className="mt-4 flex flex-wrap items-end
          justify-between gap-4"
        >
          <div className="w-full max-w-xl">
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="font-medium text-indigo-100">
                Overall {totalDays}-day timeline
              </span>
              <span className="font-bold">{progress}%</span>
            </div>

            <div
              role="progressbar"
              aria-label="Overall timeline progress"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
              className="h-2 overflow-hidden rounded-full bg-white/20"
            >
              <div
                className="h-full rounded-full bg-white
                  transition-all duration-700 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="mt-1.5 flex justify-between text-[11px] text-indigo-200">
              <span>
                Day {currentDay} of {totalDays}
              </span>
              <span>{Math.max(0, totalDays - currentDay)} days remaining</span>
            </div>
          </div>

          {/* Current milestone */}
          <div
            className="hidden items-center gap-2.5 rounded-xl
            border border-white/15 bg-white/10 px-3.5 py-2
            backdrop-blur-md lg:flex"
          >
            <div className="rounded-lg bg-white/15 p-2">
              <Flag size={16} />
            </div>

            <div>
              <p className="text-[11px] text-indigo-200">Current milestone</p>
              <p className="text-xs font-semibold">{phase}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
