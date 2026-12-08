import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTracker } from '../hooks/useTracker';
import type { EnergyMode } from '../types/tracker';
import {
  diffDays,
  getActiveTasks,
  getDayEntry,
  getPhaseForDay,
  todayISO,
} from '../utils/trackerMetrics';

const ENERGY_OPTIONS: { value: EnergyMode; label: string; duration: string }[] =
  [
    { value: 'minimum', label: 'Low', duration: '20 min' },
    { value: 'normal', label: 'Normal', duration: '75–90 min' },
    { value: 'high', label: 'High', duration: '2 hrs' },
  ];

function shiftDate(iso: string, delta: number): string {
  const dt = new Date(`${iso}T12:00:00`);
  dt.setDate(dt.getDate() + delta);
  return dt.toISOString().slice(0, 10);
}

export function DailyTrackerPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialDate = searchParams.get('date') || todayISO();
  const [selectedDate, setSelectedDate] = useState(initialDate);
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const {
    state,
    syncStatus,
    setEnergyMode,
    toggleTask,
    saveDayNote,
    clearDayChecks,
  } = useTracker();

  const { totalDays, phases, taskSets } = state.planConfig;
  const entry = getDayEntry(state, selectedDate);
  const tasks = getActiveTasks(taskSets[entry.energy] ?? taskSets.normal);
  const completedCount = tasks.filter(({ index }) =>
    entry.checks.includes(index)
  ).length;
  const dailyPct =
    tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  const dayNumber = diffDays(state.start, selectedDate) + 1;
  const clampedDay = Math.max(1, Math.min(totalDays, dayNumber));
  const phaseName = getPhaseForDay(clampedDay, phases);
  const noteValue = noteDrafts[selectedDate] ?? entry.note;

  const habitStatus =
    completedCount === 0
      ? { label: 'Not started', style: 'bg-slate-100 text-slate-600' }
      : completedCount >= 2
        ? {
            label: 'Habit protected',
            style: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/15',
          }
        : {
            label: 'In progress',
            style: 'bg-amber-50 text-amber-700 ring-1 ring-amber-600/15',
          };

  function selectDate(nextIso: string) {
    if (!nextIso) return;
    setSelectedDate(nextIso);
    setSearchParams({ date: nextIso }, { replace: true });
    setSavedNotice(null);
  }

  function handleSaveNote() {
    saveDayNote(selectedDate, noteValue);
    setNoteDrafts((prev) => {
      const next = { ...prev };
      delete next[selectedDate];
      return next;
    });
    setSavedNotice('Daily reflection saved to cloud.');
  }

  function handleClearChecks() {
    if (completedCount === 0) return;
    clearDayChecks(selectedDate);
    setSavedNotice('Task checks cleared for this date.');
  }

  const formattedDate = new Date(`${selectedDate}T12:00:00`).toLocaleDateString(
    undefined,
    { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' }
  );

  return (
    <div className="space-y-6">
      {/* Date Navigation Card */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-card p-5 shadow-xs ring-1 ring-line">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-600">
              {dayNumber >= 1 && dayNumber <= totalDays
                ? `Day ${dayNumber} of ${totalDays} · ${phaseName}`
                : formattedDate}
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${habitStatus.style}`}
            >
              {habitStatus.label}
            </span>
          </div>
          <h2 className="mt-2 text-lg font-bold text-ink">{formattedDate}</h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => selectDate(shiftDate(selectedDate, -1))}
            className="rounded-xl border border-line bg-card px-3 py-2 text-xs font-semibold text-ink transition hover:bg-surface"
          >
            ← Prev
          </button>
          <button
            type="button"
            onClick={() => selectDate(todayISO())}
            className="rounded-xl border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink transition hover:bg-slate-200/60"
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => selectDate(shiftDate(selectedDate, 1))}
            className="rounded-xl border border-line bg-card px-3 py-2 text-xs font-semibold text-ink transition hover:bg-surface"
          >
            Next →
          </button>
          <input
            type="date"
            aria-label="Select date"
            value={selectedDate}
            onChange={(e) => selectDate(e.target.value)}
            className="rounded-xl border border-line bg-card px-3 py-1.5 text-xs font-semibold text-ink focus:border-brand-500 focus:outline-none"
          />
        </div>
      </section>

      {savedNotice && (
        <div
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-700"
          role="status"
        >
          {savedNotice}
        </div>
      )}

      {/* Energy Mode & Tasks */}
      <section className="rounded-2xl bg-card p-6 shadow-xs ring-1 ring-line">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-ink">
              Energy mode & daily tasks
            </h3>
            <p className="mt-0.5 text-xs text-muted">
              Choose an energy level for this date. Completing 2+ tasks protects
              your streak.
            </p>
          </div>
          <span className="text-xs font-semibold text-muted">
            {completedCount} / {tasks.length} completed ({dailyPct}%)
          </span>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-surface p-1">
          {ENERGY_OPTIONS.map((option) => {
            const selected = entry.energy === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => setEnergyMode(selectedDate, option.value)}
                className={`rounded-lg px-2 py-2.5 text-center transition ${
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

        <div className="mt-4 h-2 overflow-hidden rounded-full bg-surface">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all duration-200"
            style={{ width: `${dailyPct}%` }}
          />
        </div>

        <div className="mt-4 space-y-2.5">
          {tasks.map(({ task, index }) => {
            const checked = entry.checks.includes(index);
            return (
              <label
                key={`${index}-${task.title}`}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition ${
                  checked
                    ? 'border-emerald-200 bg-emerald-50/60'
                    : 'border-line bg-card hover:bg-surface/60'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleTask(selectedDate, index)}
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
                  <span className="block text-xs text-muted">{task.detail}</span>
                </div>
              </label>
            );
          })}
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={handleClearChecks}
            disabled={completedCount === 0}
            className="rounded-xl border border-line bg-card px-3.5 py-2 text-xs font-semibold text-muted transition hover:bg-surface hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
          >
            Clear checks
          </button>
        </div>
      </section>

      {/* Learning Note / Blocker */}
      <section className="rounded-2xl bg-card p-6 shadow-xs ring-1 ring-line">
        <label
          htmlFor="dailyReflection"
          className="block text-base font-bold text-ink"
        >
          Learning note & blockers
        </label>
        <p className="mt-0.5 text-xs text-muted">
          Capture what you learned today, key takeaways, or what to revisit.
        </p>
        <textarea
          id="dailyReflection"
          rows={4}
          value={noteValue}
          onChange={(e) =>
            setNoteDrafts((prev) => ({
              ...prev,
              [selectedDate]: e.target.value,
            }))
          }
          placeholder="What did you practice or build today? Any blockers?"
          className="mt-3 w-full rounded-xl border border-line bg-card p-3.5 text-sm text-ink placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 focus:outline-none"
        />
        <div className="mt-3 flex justify-end">
          <button
            type="button"
            onClick={handleSaveNote}
            disabled={syncStatus === 'saving'}
            className="rounded-xl bg-brand-500 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-brand-500/20 transition hover:bg-brand-600 disabled:opacity-60"
          >
            {syncStatus === 'saving' ? 'Saving…' : 'Save reflection'}
          </button>
        </div>
      </section>
    </div>
  );
}
