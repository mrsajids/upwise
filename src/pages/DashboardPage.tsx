import { Link } from 'react-router-dom';
import { useTracker } from '../hooks/useTracker';
import type { EnergyMode } from '../types/tracker';
import {
  calculateDashboardMetrics,
  getActiveTasks,
  getCurrentWeekDates,
  getDayEntry,
} from '../utils/trackerMetrics';

const ENERGY_OPTIONS: { value: EnergyMode; label: string; duration: string }[] =
  [
    { value: 'minimum', label: 'Low', duration: '20 min' },
    { value: 'normal', label: 'Normal', duration: '75–90 min' },
    { value: 'high', label: 'High', duration: '2 hrs' },
  ];

export function DashboardPage() {
  const {
    state,
    syncStatus,
    syncError,
    setStartDate,
    setEnergyMode,
    toggleTask,
  } = useTracker();

  const metrics = calculateDashboardMetrics(state);
  const { phases, taskSets, weeklyTargets } = state.planConfig;
  const todayEntry = getDayEntry(state, metrics.today);
  const todayTasks = getActiveTasks(
    taskSets[todayEntry.energy] ?? taskSets.normal
  );
  const completedCount = todayTasks.filter(({ index }) =>
    todayEntry.checks.includes(index)
  ).length;
  const dailyPct =
    todayTasks.length > 0
      ? Math.round((completedCount / todayTasks.length) * 100)
      : 0;
  const weekDates = getCurrentWeekDates(
    state.start,
    metrics.currentDay,
    metrics.totalDays
  );

  const habitStatus =
    completedCount === 0
      ? { label: 'Not started', style: 'bg-slate-100 text-slate-600' }
      : completedCount >= 2
        ? { label: 'Habit protected', style: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/15' }
        : { label: 'In progress', style: 'bg-amber-50 text-amber-700 ring-1 ring-amber-600/15' };

  const syncBadge =
    syncStatus === 'synced'
      ? { label: 'Cloud synced', style: 'bg-emerald-50 text-emerald-700' }
      : syncStatus === 'saving'
        ? { label: 'Saving…', style: 'bg-amber-50 text-amber-700' }
        : syncStatus === 'error'
          ? { label: 'Sync issue', style: 'bg-red-50 text-red-700' }
          : { label: 'Loading…', style: 'bg-slate-100 text-slate-600' };

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-500 via-brand-600 to-indigo-700 p-6 text-white shadow-lg shadow-brand-500/15">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-white/10 blur-2xl"
        />
        <div className="relative flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div className="max-w-xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-xs">
                Day {metrics.currentDay} of {metrics.totalDays} · {metrics.phase}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${syncBadge.style}`}
              >
                {syncBadge.label}
              </span>
            </div>
            <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
              Consistency beats intensity.
            </h2>
            <p className="mt-1.5 text-sm text-indigo-100">
              Protect the 20-minute minimum on busy days and keep moving
              through your 60-day job switch plan.
            </p>
            <div className="mt-4 max-w-md">
              <div className="mb-1.5 flex items-center justify-between text-xs text-indigo-100">
                <span>Overall 60-day timeline</span>
                <span className="font-semibold text-white">{metrics.planPct}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-white/20">
                <div
                  className="h-full rounded-full bg-white transition-all duration-300"
                  style={{ width: `${metrics.planPct}%` }}
                />
              </div>
            </div>
          </div>

          <div className="shrink-0 rounded-2xl bg-white/12 p-4 backdrop-blur-sm ring-1 ring-white/20">
            <label
              htmlFor="planStartDate"
              className="block text-[11px] font-semibold tracking-wide text-indigo-100 uppercase"
            >
              Plan start date
            </label>
            <input
              id="planStartDate"
              type="date"
              value={state.start}
              onChange={(e) => setStartDate(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/25 bg-white/15 px-3 py-2 text-sm font-semibold text-white scheme-dark focus:border-white focus:outline-none"
            />
          </div>
        </div>
      </section>

      {syncError && (
        <div
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
          role="alert"
        >
          {syncError} — changes are still saved locally in your browser.
        </div>
      )}

      {/* 4 KPI Metric Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl bg-card p-5 shadow-xs ring-1 ring-line">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted">Plan progress</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold tracking-tight text-ink">
            Day {metrics.currentDay}{' '}
            <span className="text-base font-medium text-muted">
              / {metrics.totalDays}
            </span>
          </p>
          <p className="mt-1 text-xs text-muted">{metrics.phase}</p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface">
            <div
              className="h-full rounded-full bg-brand-500 transition-all"
              style={{ width: `${metrics.planPct}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl bg-card p-5 shadow-xs ring-1 ring-line">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted">Study consistency</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold tracking-tight text-ink">
            {metrics.consistencyPct}%
          </p>
          <p className="mt-1 text-xs text-muted">
            {metrics.completedDays} of {metrics.possibleDays} days with minimum effort
          </p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all"
              style={{ width: `${metrics.consistencyPct}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl bg-card p-5 shadow-xs ring-1 ring-line">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted">DSA solved</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 6.75L22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3l-4.5 16.5" />
              </svg>
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold tracking-tight text-ink">
            {metrics.dsaTotal}{' '}
            <span className="text-base font-medium text-muted">
              / {metrics.dsaTarget}
            </span>
          </p>
          <p className="mt-1 text-xs text-muted">
            Target: {metrics.dsaTarget} Java DSA problems
          </p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface">
            <div
              className="h-full rounded-full bg-amber-500 transition-all"
              style={{ width: `${metrics.dsaPct}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl bg-card p-5 shadow-xs ring-1 ring-line">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted">Applications</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 00.75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 00-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A23.978 23.978 0 0112 15.75c-2.648 0-5.195-.429-7.577-1.22a2.016 2.016 0 01-.673-.38m0 0A2.18 2.18 0 013 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48.111 48.111 0 013.413-.387m7.5 0V5.25A2.25 2.25 0 0013.5 3h-3a2.25 2.25 0 00-2.25 2.25v.894m7.5 0a48.667 48.667 0 00-7.5 0" />
              </svg>
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold tracking-tight text-ink">
            {metrics.applications}
          </p>
          <p className="mt-1 text-xs text-muted">
            Target: {metrics.applicationsTarget} quality applications
          </p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface">
            <div
              className="h-full rounded-full bg-indigo-500 transition-all"
              style={{ width: `${metrics.appsPct}%` }}
            />
          </div>
        </div>
      </section>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column */}
        <div className="space-y-6 lg:col-span-7">
          {/* Today's Execution */}
          <section className="rounded-2xl bg-card p-6 shadow-xs ring-1 ring-line">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-ink">
                  Today&apos;s execution
                </h3>
                <p className="mt-0.5 text-xs text-muted">
                  Choose an energy mode. Completing 2+ tasks protects your streak.
                </p>
              </div>
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${habitStatus.style}`}
              >
                {habitStatus.label}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-surface p-1">
              {ENERGY_OPTIONS.map((option) => {
                const selected = todayEntry.energy === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setEnergyMode(metrics.today, option.value)}
                    className={`rounded-lg px-2 py-2 text-center transition ${
                      selected
                        ? 'bg-card text-brand-600 shadow-xs ring-1 ring-brand-500/20'
                        : 'text-muted hover:text-ink'
                    }`}
                  >
                    <span className="block text-xs font-bold">{option.label}</span>
                    <span className="block text-[11px] opacity-80">
                      {state.planConfig.energyDurations[option.value] ??
                        option.duration}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4">
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="font-medium text-muted">
                  {completedCount} of {todayTasks.length} tasks completed
                </span>
                <span className="font-semibold text-ink">{dailyPct}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-surface">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all duration-200"
                  style={{ width: `${dailyPct}%` }}
                />
              </div>
            </div>

            <div className="mt-4 space-y-2.5">
              {todayTasks.map(({ task, index }) => {
                const checked = todayEntry.checks.includes(index);
                return (
                  <label
                    key={`${index}-${task.title}`}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${
                      checked
                        ? 'border-emerald-200 bg-emerald-50/60'
                        : 'border-line bg-card hover:bg-surface/60'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleTask(metrics.today, index)}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-emerald-600"
                    />
                    <div className="min-w-0 flex-1">
                      <span
                        className={`block text-sm font-semibold ${
                          checked ? 'text-emerald-900 line-through' : 'text-ink'
                        }`}
                      >
                        {task.title}
                      </span>
                      <span className="block text-xs text-muted">
                        {task.detail}
                      </span>
                    </div>
                  </label>
                );
              })}
            </div>

            <div className="mt-4 flex justify-end">
              <Link
                to="/daily"
                className="text-xs font-semibold text-brand-500 hover:text-brand-600"
              >
                Open full daily tracker & notes →
              </Link>
            </div>
          </section>

          {/* 60-Day Roadmap Phases */}
          <section className="rounded-2xl bg-card p-6 shadow-xs ring-1 ring-line">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-ink">
                  {metrics.totalDays}-day roadmap
                </h3>
                <p className="mt-0.5 text-xs text-muted">
                  Primary track: React + Full Stack. Secondary: Java & Spring.
                </p>
              </div>
              <Link
                to="/customize"
                className="text-xs font-semibold text-brand-500 hover:text-brand-600"
              >
                Customize plan →
              </Link>
            </div>

            <div className="mt-4 space-y-3">
              {phases.map((phase) => {
                const isActive =
                  metrics.currentDay >= phase.startDay &&
                  metrics.currentDay <= phase.endDay;
                const isCompleted = metrics.currentDay > phase.endDay;

                return (
                  <div
                    key={phase.id}
                    className={`rounded-xl border p-3.5 transition ${
                      isActive
                        ? 'border-brand-500/30 bg-brand-50/70'
                        : isCompleted
                          ? 'border-emerald-200 bg-emerald-50/40'
                          : 'border-line bg-card'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-ink">
                        Days {phase.startDay}–{phase.endDay} · {phase.title}
                      </span>
                      {isActive && (
                        <span className="rounded-full bg-brand-500 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                          Current
                        </span>
                      )}
                      {isCompleted && (
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                          Completed
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-muted">{phase.topics}</p>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right Column */}
        <div className="space-y-6 lg:col-span-5">
          {/* This Week Strip */}
          <section className="rounded-2xl bg-card p-6 shadow-xs ring-1 ring-line">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-ink">This week</h3>
                <p className="mt-0.5 text-xs text-muted">
                  Green = minimum 2 tasks completed.
                </p>
              </div>
              <Link
                to="/calendar"
                className="text-xs font-semibold text-brand-500 hover:text-brand-600"
              >
                Full calendar →
              </Link>
            </div>

            <div className="mt-4 grid grid-cols-7 gap-1.5">
              {weekDates.map((day) => {
                const entry = getDayEntry(state, day.iso);
                const done = entry.checks.length >= 2;
                const isToday = day.iso === metrics.today;

                return (
                  <div
                    key={day.iso}
                    className={`rounded-xl border px-1 py-2.5 text-center ${
                      isToday
                        ? 'border-brand-500 bg-brand-50 text-brand-700'
                        : done
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                          : 'border-line bg-surface/50 text-muted'
                    }`}
                  >
                    <span className="block text-[11px] font-bold">
                      {day.weekday}
                    </span>
                    <span className="mt-0.5 block text-[10px]">
                      {day.dateLabel}
                    </span>
                    <span className="mt-1.5 inline-block text-xs font-bold">
                      {done ? '✓' : '·'}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Job Pipeline Snapshot */}
          <section className="rounded-2xl bg-card p-6 shadow-xs ring-1 ring-line">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-ink">
                  Job search pipeline
                </h3>
                <p className="mt-0.5 text-xs text-muted">
                  Current totals across stages.
                </p>
              </div>
              <Link
                to="/pipeline"
                className="text-xs font-semibold text-brand-500 hover:text-brand-600"
              >
                Update →
              </Link>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              {[
                { label: 'Applications', value: state.pipeline.applications },
                { label: 'Recruiter calls', value: state.pipeline.recruiterCalls },
                { label: 'Technical rounds', value: state.pipeline.technicalRounds },
                { label: 'HR / final rounds', value: state.pipeline.finalRounds },
                { label: 'DSA total', value: state.pipeline.dsaTotal },
                { label: 'Mock interviews', value: state.pipeline.mockTotal },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-line bg-surface/50 p-3"
                >
                  <span className="block text-[11px] font-medium text-muted">
                    {item.label}
                  </span>
                  <span className="mt-0.5 block text-lg font-bold text-ink">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Weekly Targets */}
          <section className="rounded-2xl bg-card p-6 shadow-xs ring-1 ring-line">
            <h3 className="text-base font-bold text-ink">Weekly targets</h3>
            <p className="mt-0.5 text-xs text-muted">
              Use these as direction, not pressure.
            </p>
            <dl className="mt-4 divide-y divide-line text-sm">
              {weeklyTargets.map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0"
                >
                  <dt className="text-muted">{row.label}</dt>
                  <dd className="font-semibold text-ink">
                    {row.minimum === row.stretch
                      ? `${row.minimum}${row.unit ? ` ${row.unit}` : ''}`
                      : `${row.minimum}–${row.stretch}${row.unit ? ` ${row.unit}` : ''}`}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </div>
    </div>
  );
}
