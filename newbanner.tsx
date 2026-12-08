
import React from "react";
import {
  CalendarDays,
  RefreshCw,
  CloudCheck,
  Quote,
  Flag,
} from "lucide-react";

interface DailyQuoteBannerProps {
  currentDay: number;
  totalDays: number;
  phase: string;
  quote: string;
  author: string;
  isSynced?: boolean;
  isLoading?: boolean;
  onNewQuote: () => void;
}

const DailyQuoteBanner: React.FC<DailyQuoteBannerProps> = ({
  currentDay,
  totalDays,
  phase,
  quote,
  author,
  isSynced = true,
  isLoading = false,
  onNewQuote,
}) => {
  const progress =
    totalDays > 0
      ? Math.min(100, Math.max(0, Math.round(
        (currentDay / totalDays) * 100
      )))
      : 0;

  return (
    <section className="relative isolate overflow-hidden rounded-3xl
      bg-gradient-to-br from-blue-600 via-indigo-700 to-violet-800
      p-6 text-white shadow-xl shadow-indigo-500/15 md:p-8">

      {/* Decorative background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-32
          h-96 w-96 rounded-full bg-white/10 blur-3xl"
      />

      {/* Mountain illustration */}
      <svg
        aria-hidden="true"
        viewBox="0 0 600 300"
        className="pointer-events-none absolute bottom-0 right-0
          hidden h-full w-[45%] opacity-30 lg:block"
        preserveAspectRatio="xMaxYMax meet"
      >
        <path
          d="M0 300 Q120 200 200 250 T400 130 T600 80 V300 Z"
          fill="#818cf8"
        />
        <path
          d="M0 300 L170 210 L250 260 L450 60 L600 210 V300 Z"
          fill="#312e81"
        />
        <path
          d="M400 110 L450 60 L490 100 L460 90 L440 115 Z"
          fill="#c7d2fe"
        />
        <path
          d="M100 300 L300 230 L400 260 L600 180 V300 Z"
          fill="#7c3aed"
        />
        <path
          d="M450 60 V15 H500 L485 30 H450"
          stroke="white"
          strokeWidth="3"
          fill="#c7d2fe"
        />
      </svg>

      <div className="relative z-10">

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2.5">

            <span className="inline-flex items-center gap-2 rounded-full
              bg-white/15 px-4 py-2 text-xs font-semibold
              ring-1 ring-inset ring-white/10 backdrop-blur-sm">
              <CalendarDays size={15} />
              Day {currentDay} of {totalDays}
              <span className="text-white/50">•</span>
              {phase}
            </span>

            <span className={`inline-flex items-center gap-1.5
              rounded-full px-3 py-2 text-xs font-semibold
              ${isSynced
                ? "bg-emerald-100 text-emerald-700"
                : "bg-amber-100 text-amber-700"}`}>
              <CloudCheck size={15} />
              {isSynced ? "Cloud synced" : "Not synced"}
            </span>

          </div>

          <button
            type="button"
            onClick={onNewQuote}
            disabled={isLoading}
            className="inline-flex items-center gap-2 rounded-xl
              border border-white/20 bg-white/10 px-4 py-2.5
              text-sm font-medium backdrop-blur-sm transition-all
              hover:bg-white/20 active:scale-95
              disabled:cursor-not-allowed disabled:opacity-50
              focus-visible:outline focus-visible:outline-2
              focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            <RefreshCw
              size={15}
              className={isLoading ? "animate-spin" : ""}
            />
            New quote
          </button>
        </div>

        {/* Quote section */}
        <div className="mt-7 max-w-4xl">
          <Quote
            size={36}
            className="mb-3 rotate-180 text-white/35"
            fill="currentColor"
            strokeWidth={0}
          />

          <p className="text-xl font-bold leading-relaxed
            tracking-tight sm:text-2xl lg:text-3xl">
            {quote}
          </p>

          <div className="mt-4 flex items-center gap-3">
            <span className="h-px w-8 bg-white/50" />
            <span className="text-sm font-medium text-indigo-100 md:text-base">
              {author}
            </span>
          </div>
        </div>

        {/* Progress section */}
        <div className="mt-8 flex flex-wrap items-end
          justify-between gap-6">

          <div className="w-full max-w-xl">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-sm font-medium text-indigo-100">
                Overall {totalDays}-day timeline
              </span>
              <span className="text-sm font-bold">
                {progress}%
              </span>
            </div>

            <div
              role="progressbar"
              aria-label="Overall timeline progress"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
              className="h-2.5 overflow-hidden rounded-full bg-white/20"
            >
              <div
                className="h-full rounded-full bg-white
                  transition-all duration-700 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="mt-2 flex justify-between text-xs text-indigo-200">
              <span>Day {currentDay} of {totalDays}</span>
              <span>
                {Math.max(0, totalDays - currentDay)} days remaining
              </span>
            </div>
          </div>

          {/* Current milestone */}
          <div className="hidden items-center gap-3 rounded-2xl
            border border-white/15 bg-white/10 px-5 py-3
            backdrop-blur-md lg:flex">

            <div className="rounded-xl bg-white/15 p-2.5">
              <Flag size={20} />
            </div>

            <div>
              <p className="text-xs text-indigo-200">
                Current milestone
              </p>
              <p className="mt-0.5 text-sm font-semibold">
                {phase}
              </p>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default DailyQuoteBanner;
