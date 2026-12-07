import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTracker } from '../hooks/useTracker';
import {
  getActiveTasks,
  getDayEntry,
  getPhaseForDay,
  todayISO,
} from '../utils/trackerMetrics';

interface CalendarDay {
  dayNumber: number;
  iso: string;
  weekday: string;
  dateLabel: string;
}

function buildPlanDays(startIso: string, totalDays: number): CalendarDay[] {
  const result: CalendarDay[] = [];
  for (let i = 0; i < totalDays; i++) {
    const dt = new Date(`${startIso}T12:00:00`);
    dt.setDate(dt.getDate() + i);
    result.push({
      dayNumber: i + 1,
      iso: dt.toISOString().slice(0, 10),
      weekday: dt.toLocaleDateString(undefined, { weekday: 'short' }),
      dateLabel: `${dt.getDate()} ${dt.toLocaleDateString(undefined, { month: 'short' })}`,
    });
  }
  return result;
}

export function CalendarPage() {
  const { state } = useTracker();
  const today = todayISO();
  const [selectedIso, setSelectedIso] = useState(today);

  const { totalDays, phases, taskSets } = state.planConfig;
  const allDays = buildPlanDays(state.start, totalDays);

  const weeks: CalendarDay[][] = [];
  for (let i = 0; i < allDays.length; i += 7) {
    weeks.push(allDays.slice(i, i + 7));
  }

  const completedDaysCount = allDays.filter(
    (d) => getDayEntry(state, d.iso).checks.length >= 2
  ).length;
  const partialDaysCount = allDays.filter(
    (d) => getDayEntry(state, d.iso).checks.length === 1
  ).length;

  const selectedDayObj = allDays.find((d) => d.iso === selectedIso);
  const selectedEntry = getDayEntry(state, selectedIso);
  const selectedTasks = getActiveTasks(
    taskSets[selectedEntry.energy] ?? taskSets.normal
  );
  const selectedCompletedCount = selectedTasks.filter(({ index }) =>
    selectedEntry.checks.includes(index)
  ).length;

  return (
    <div className="space-y-6">
      {/* Summary Header */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-card p-5 shadow-xs ring-1 ring-line">
        <div>
          <h2 className="text-lg font-bold text-ink">
            {totalDays}-Day Execution Calendar
          </h2>
          <p className="mt-0.5 text-xs text-muted">
            Click any day to inspect its check-in or open it in the Daily
            Tracker.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-emerald-700 ring-1 ring-emerald-600/15">
            {completedDaysCount} habit-protected
          </span>
          <span className="rounded-full bg-amber-50 px-3 py-1 text-amber-700 ring-1 ring-amber-600/15">
            {partialDaysCount} partial
          </span>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Weeks Grid */}
        <section className="space-y-4 lg:col-span-8">
          {weeks.map((weekDays, weekIdx) => (
            <div
              key={weekIdx}
              className="rounded-2xl bg-card p-4 shadow-xs ring-1 ring-line"
            >
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-xs font-bold tracking-wide text-muted uppercase">
                  Week {weekIdx + 1} · Days {weekDays[0].dayNumber}–
                  {weekDays[weekDays.length - 1].dayNumber}
                </h3>
                <span className="text-[11px] font-medium text-muted">
                  {getPhaseForDay(weekDays[0].dayNumber, phases)}
                </span>
              </div>

              <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
                {weekDays.map((day) => {
                  const entry = getDayEntry(state, day.iso);
                  const count = entry.checks.length;
                  const isProtected = count >= 2;
                  const isPartial = count === 1;
                  const isSelected = day.iso === selectedIso;
                  const isToday = day.iso === today;

                  return (
                    <button
                      key={day.iso}
                      type="button"
                      onClick={() => setSelectedIso(day.iso)}
                      className={`rounded-xl border p-2 text-center transition ${
                        isSelected
                          ? 'border-brand-500 bg-brand-50 text-brand-700 ring-2 ring-brand-500/20'
                          : isProtected
                            ? 'border-emerald-200 bg-emerald-50/70 text-emerald-800 hover:bg-emerald-50'
                            : isPartial
                              ? 'border-amber-200 bg-amber-50/70 text-amber-800 hover:bg-amber-50'
                              : 'border-line bg-surface/40 text-muted hover:bg-surface'
                      }`}
                    >
                      <span className="block text-[10px] font-bold">
                        D{day.dayNumber}
                      </span>
                      <span className="block text-[11px] font-semibold">
                        {day.weekday}
                      </span>
                      <span className="hidden text-[10px] opacity-80 sm:block">
                        {day.dateLabel}
                      </span>
                      <span className="mt-1 block text-xs font-bold">
                        {isProtected ? '✓' : isToday ? '•' : isPartial ? '◐' : '·'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </section>

        {/* Selected Day Inspector */}
        <aside className="lg:col-span-4">
          <div className="sticky top-20 rounded-2xl bg-card p-6 shadow-xs ring-1 ring-line">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-600">
                {selectedDayObj
                  ? `Day ${selectedDayObj.dayNumber} · ${getPhaseForDay(selectedDayObj.dayNumber, phases)}`
                  : selectedIso}
              </span>
              <span className="text-xs font-medium text-muted capitalize">
                {selectedEntry.energy} mode
              </span>
            </div>

            <h3 className="mt-3 text-base font-bold text-ink">
              {new Date(`${selectedIso}T12:00:00`).toLocaleDateString(
                undefined,
                {
                  weekday: 'long',
                  month: 'short',
                  day: 'numeric',
                }
              )}
            </h3>

            <p className="mt-1 text-xs text-muted">
              {selectedCompletedCount} of {selectedTasks.length} tasks
              completed
            </p>

            <ul className="mt-4 space-y-2">
              {selectedTasks.map(({ task, index }) => {
                const done = selectedEntry.checks.includes(index);
                return (
                  <li
                    key={`${index}-${task.title}`}
                    className={`flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs ${
                      done
                        ? 'bg-emerald-50 text-emerald-800'
                        : 'bg-surface/60 text-muted'
                    }`}
                  >
                    <span className="font-bold">{done ? '✓' : '○'}</span>
                    <span className={done ? 'line-through' : ''}>
                      {task.title}
                    </span>
                  </li>
                );
              })}
            </ul>

            <div className="mt-4 rounded-xl bg-surface p-3">
              <p className="text-[11px] font-semibold text-muted uppercase">
                Reflection note
              </p>
              <p className="mt-1 text-xs leading-relaxed text-ink">
                {selectedEntry.note.trim() || 'No note saved for this day.'}
              </p>
            </div>

            <Link
              to={`/daily?date=${selectedIso}`}
              className="mt-4 flex w-full items-center justify-center rounded-xl bg-brand-500 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-brand-500/20 transition hover:bg-brand-600"
            >
              Edit in Daily Tracker →
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
