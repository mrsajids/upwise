import { Link } from 'react-router-dom';
import { useTracker } from '../hooks/useTracker';
import { calculateDashboardMetrics } from '../utils/trackerMetrics';

const CONSISTENCY_RULES = [
  {
    title: 'Never miss twice',
    detail: 'After a missed day, return with the 20-minute minimum.',
  },
  {
    title: 'No backlog pressure',
    detail: "Drop or reschedule missed tasks; don't stack them.",
  },
  {
    title: 'Code, don’t just watch',
    detail: 'Every study session should produce a small output.',
  },
  {
    title: 'Attend interviews',
    detail: 'Use each interview to identify what to improve next.',
  },
];

export function RoadmapPage() {
  const { state } = useTracker();
  const metrics = calculateDashboardMetrics(state);
  const { phases, totalDays } = state.planConfig;

  function handleExportJson() {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `job-switch-${totalDays}-day-backup.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-card p-5 shadow-xs ring-1 ring-line">
        <div>
          <h2 className="text-lg font-bold text-ink">
            {totalDays}-Day Roadmap
          </h2>
          <p className="mt-0.5 text-xs text-muted">
            Currently on Day {metrics.currentDay} of {totalDays} ({metrics.phase}
            ). Don&apos;t wait to feel 100% ready before applying.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportJson}
            className="rounded-xl border border-line bg-card px-3.5 py-2 text-xs font-semibold text-ink transition hover:bg-surface"
          >
            Export JSON backup
          </button>
          <Link
            to="/customize"
            className="rounded-xl bg-brand-500 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-brand-500/20 transition hover:bg-brand-600"
          >
            Customize plan
          </Link>
        </div>
      </section>

      {/* Phases List */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {phases.map((phase, idx) => {
          const isCompleted = metrics.currentDay > phase.endDay;
          const isActive =
            metrics.currentDay >= phase.startDay &&
            metrics.currentDay <= phase.endDay;
          const phaseLength = Math.max(1, phase.endDay - phase.startDay + 1);
          const phasePct = isCompleted
            ? 100
            : isActive
              ? Math.round(
                  ((metrics.currentDay - phase.startDay + 1) / phaseLength) *
                    100
                )
              : 0;
          const topicList = phase.topics
            .split(/[,&]/)
            .map((t) => t.trim())
            .filter(Boolean);

          return (
            <div
              key={phase.id}
              className={`rounded-2xl border p-5 shadow-xs transition ${
                isActive
                  ? 'border-brand-500/40 bg-brand-50/40'
                  : isCompleted
                    ? 'border-emerald-200 bg-emerald-50/30 dark:border-emerald-500/25 dark:bg-emerald-500/10'
                    : 'border-line bg-card'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-bold tracking-wider text-brand-600 uppercase">
                  Phase {String(idx + 1).padStart(2, '0')}
                </span>

                {isActive && (
                  <span className="rounded-full bg-brand-500 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                    Active
                  </span>
                )}
                {isCompleted && (
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                    Completed
                  </span>
                )}
                {!isActive && !isCompleted && (
                  <span className="rounded-full bg-surface px-2.5 py-0.5 text-[11px] font-semibold text-muted">
                    Upcoming
                  </span>
                )}
              </div>

              <h3 className="mt-2.5 text-base font-bold text-ink">
                {phase.title}
              </h3>

              <div className="mt-1.5 flex items-center gap-2 text-xs text-muted">
                <span>
                  Day {phase.startDay}–{phase.endDay}
                </span>
                <span className="rounded-full bg-surface px-2 py-0.5 text-[11px] font-semibold text-ink ring-1 ring-line">
                  {phaseLength} {phaseLength === 1 ? 'day' : 'days'}
                </span>
              </div>

              <div className="mt-3.5 border-t border-line/70 pt-3">
                <p className="text-[10px] font-bold tracking-wider text-muted uppercase">
                  Focus topics
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {topicList.map((topic, tIdx) => (
                    <span
                      key={`${phase.id}-${tIdx}`}
                      className="rounded-full border border-line bg-surface/60 px-2.5 py-0.5 text-xs font-medium text-ink"
                    >
                      {topic}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4">
                <div className="mb-1 flex items-center justify-between text-[11px] font-semibold text-muted">
                  <span>Phase progress</span>
                  <span>{phasePct}%</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-surface ring-1 ring-line">
                  <div
                    className={`h-full rounded-full transition-all ${
                      isCompleted ? 'bg-emerald-500' : 'bg-brand-500'
                    }`}
                    style={{ width: `${phasePct}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Consistency Rules & Track Note */}
      <section className="rounded-2xl bg-card p-6 shadow-xs ring-1 ring-line">
        <h3 className="text-base font-bold text-ink">
          Consistency & strategy guidelines
        </h3>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {CONSISTENCY_RULES.map((rule) => (
            <div
              key={rule.title}
              className="flex items-start gap-3 rounded-xl border border-line bg-surface/50 p-3.5"
            >
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-700">
                ✓
              </span>
              <div>
                <p className="text-sm font-semibold text-ink">{rule.title}</p>
                <p className="mt-0.5 text-xs text-muted">{rule.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
