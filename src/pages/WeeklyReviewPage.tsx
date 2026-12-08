import { useState, type FormEvent } from 'react';
import { useTracker } from '../hooks/useTracker';
import type { WeekReview } from '../types/tracker';
import { calculateDashboardMetrics } from '../utils/trackerMetrics';

const EMPTY_WEEK: WeekReview = {
  dsa: 0,
  apps: 0,
  mocks: 0,
  sprint: 0,
  notes: '',
};

export function WeeklyReviewPage() {
  const { state, syncStatus, saveWeeklyReview } = useTracker();
  const metrics = calculateDashboardMetrics(state);
  const totalWeeks = Math.max(
    1,
    Math.min(9, Math.ceil(metrics.totalDays / 7))
  );
  const currentWeek = Math.max(
    1,
    Math.min(totalWeeks, Math.ceil(metrics.currentDay / 7))
  );

  const [selectedWeek, setSelectedWeek] = useState(currentWeek);
  const [drafts, setDrafts] = useState<Record<number, WeekReview>>({});
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const savedWeek = state.weeks[String(selectedWeek)] ?? EMPTY_WEEK;
  const activeDraft = drafts[selectedWeek] ?? savedWeek;

  function updateField(patch: Partial<WeekReview>) {
    setDrafts((prev) => ({
      ...prev,
      [selectedWeek]: {
        ...(prev[selectedWeek] ?? savedWeek),
        ...patch,
      },
    }));
    setSavedNotice(null);
  }

  function handleSave(event: FormEvent) {
    event.preventDefault();
    saveWeeklyReview(selectedWeek, activeDraft);
    setDrafts((prev) => {
      const next = { ...prev };
      delete next[selectedWeek];
      return next;
    });
    setSavedNotice(`Week ${selectedWeek} review saved to cloud.`);
  }

  const weekNumbers = Array.from({ length: totalWeeks }, (_, i) => i + 1);

  return (
    <div className="space-y-6">
      {/* Week Selector */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-card p-5 shadow-xs ring-1 ring-line">
        <div>
          <h2 className="text-lg font-bold text-ink">Weekly Review</h2>
          <p className="mt-0.5 text-xs text-muted">
            A successful week means steady progress, not perfection.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {weekNumbers.map((wk) => {
            const hasData = Boolean(state.weeks[String(wk)]);
            const isSelected = wk === selectedWeek;
            return (
              <button
                key={wk}
                type="button"
                onClick={() => {
                  setSelectedWeek(wk);
                  setSavedNotice(null);
                }}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  isSelected
                    ? 'bg-brand-500 text-white shadow-xs'
                    : hasData
                      ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/15 hover:bg-emerald-100'
                      : 'bg-surface text-muted hover:text-ink'
                }`}
              >
                W{wk}
              </button>
            );
          })}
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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Form */}
        <form
          onSubmit={handleSave}
          className="space-y-5 rounded-2xl bg-card p-6 shadow-xs ring-1 ring-line lg:col-span-8"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-ink">
              Week {selectedWeek} check-in
            </h3>
            {selectedWeek === currentWeek && (
              <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-600">
                Current week
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="weekDsa"
                className="mb-1.5 block text-xs font-semibold text-muted"
              >
                DSA problems solved
              </label>
              <input
                id="weekDsa"
                type="number"
                min={0}
                value={activeDraft.dsa}
                onChange={(e) =>
                  updateField({ dsa: Math.max(0, Number(e.target.value) || 0) })
                }
                className="w-full rounded-xl border border-line px-3 py-2 text-sm text-ink focus:border-brand-500 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="weekApps"
                className="mb-1.5 block text-xs font-semibold text-muted"
              >
                Quality applications sent
              </label>
              <input
                id="weekApps"
                type="number"
                min={0}
                value={activeDraft.apps}
                onChange={(e) =>
                  updateField({ apps: Math.max(0, Number(e.target.value) || 0) })
                }
                className="w-full rounded-xl border border-line px-3 py-2 text-sm text-ink focus:border-brand-500 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="weekMocks"
                className="mb-1.5 block text-xs font-semibold text-muted"
              >
                Mock interviews completed
              </label>
              <input
                id="weekMocks"
                type="number"
                min={0}
                value={activeDraft.mocks}
                onChange={(e) =>
                  updateField({
                    mocks: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                className="w-full rounded-xl border border-line px-3 py-2 text-sm text-ink focus:border-brand-500 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="weekSprint"
                className="mb-1.5 block text-xs font-semibold text-muted"
              >
                SprintIQ sessions
              </label>
              <input
                id="weekSprint"
                type="number"
                min={0}
                value={activeDraft.sprint}
                onChange={(e) =>
                  updateField({
                    sprint: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                className="w-full rounded-xl border border-line px-3 py-2 text-sm text-ink focus:border-brand-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="weekNotes"
              className="mb-1.5 block text-xs font-semibold text-muted"
            >
              Wins, blockers & next week&apos;s adjustment
            </label>
            <textarea
              id="weekNotes"
              rows={4}
              value={activeDraft.notes}
              onChange={(e) => updateField({ notes: e.target.value })}
              placeholder="What went well this week? What will you adjust next week?"
              className="w-full rounded-xl border border-line p-3.5 text-sm text-ink placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 focus:outline-none"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={syncStatus === 'saving'}
              className="rounded-xl bg-brand-500 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-brand-500/20 transition hover:bg-brand-600 disabled:opacity-60"
            >
              {syncStatus === 'saving'
                ? 'Saving…'
                : `Save Week ${selectedWeek} review`}
            </button>
          </div>
        </form>

        {/* Weekly Targets Sidebar */}
        <aside className="space-y-6 lg:col-span-4">
          <section className="rounded-2xl bg-card p-6 shadow-xs ring-1 ring-line">
            <h3 className="text-base font-bold text-ink">Weekly targets</h3>
            <p className="mt-0.5 text-xs text-muted">
              Direction benchmarks from your plan.
            </p>
            <dl className="mt-4 divide-y divide-line text-sm">
              {state.planConfig.weeklyTargets.map((row) => (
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
        </aside>
      </div>
    </div>
  );
}
