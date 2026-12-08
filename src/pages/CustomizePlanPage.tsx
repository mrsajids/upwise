import { useState, type ReactNode } from 'react';
import { useTracker } from '../hooks/useTracker';
import type {
  EnergyMode,
  PlanConfig,
  RoadmapPhase,
  TaskDefinition,
  WeeklyTargetItem,
} from '../types/tracker';

const ENERGY_MODES: { value: EnergyMode; label: string; duration: string }[] = [
  { value: 'minimum', label: 'Low', duration: '20–30 min' },
  { value: 'normal', label: 'Normal', duration: '60–90 min' },
  { value: 'high', label: 'High', duration: '2+ hours' },
];

function splitTaskDetail(detail: string): { duration: string | null; description: string } {
  const parts = detail.split('·');
  if (parts.length > 1) {
    return {
      duration: parts[0].trim(),
      description: parts.slice(1).join('·').trim(),
    };
  }
  return { duration: null, description: detail };
}

function getTargetIcon(label: string): ReactNode {
  const lower = label.toLowerCase();
  if (lower.includes('day') || lower.includes('calendar')) {
    return (
      <svg className="h-4 w-4 text-muted" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
      </svg>
    );
  }
  if (lower.includes('dsa') || lower.includes('code') || lower.includes('problem')) {
    return (
      <svg className="h-4 w-4 text-muted" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 6.75L22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3l-4.5 16.5" />
      </svg>
    );
  }
  if (lower.includes('topic') || lower.includes('learn') || lower.includes('study')) {
    return (
      <svg className="h-4 w-4 text-muted" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
      </svg>
    );
  }
  if (lower.includes('sprint') || lower.includes('project') || lower.includes('session')) {
    return (
      <svg className="h-4 w-4 text-muted" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.59 14.37a6 6 0 01-5.84 7.38v-4.8m5.84-2.58a14.98 14.98 0 006.16-12.12A14.98 14.98 0 009.631 8.41m5.96 5.96a14.926 14.926 0 01-5.841 2.58m-.119-8.54a6 6 0 00-7.381 5.84h4.8m2.581-5.84a14.927 14.927 0 00-2.58 5.84m2.699 2.7c-.103.021-.207.041-.311.06a15.09 15.09 0 01-2.448-2.448 14.9 14.9 0 01.06-.312m-2.24 2.39a4.493 4.493 0 00-1.757 4.306 4.493 4.493 0 004.306-1.758M16.5 9a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
      </svg>
    );
  }
  return (
    <svg className="h-4 w-4 text-muted" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
    </svg>
  );
}

export function CustomizePlanPage() {
  const {
    state,
    syncStatus,
    setStartDate,
    updatePlanConfig,
    resetPlanConfig,
  } = useTracker();
  const [draftOverride, setDraftOverride] = useState<PlanConfig | null>(null);
  const [startDateDraft, setStartDateDraft] = useState<string | null>(null);
  const [activeEnergy, setActiveEnergy] = useState<EnergyMode>('normal');
  const [editingGoals, setEditingGoals] = useState(false);
  const [editingPhaseId, setEditingPhaseId] = useState<string | null>(null);
  const [editingTaskKey, setEditingTaskKey] = useState<string | null>(null);
  const [editingTiming, setEditingTiming] = useState(false);
  const [editingTargets, setEditingTargets] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const draft = draftOverride ?? state.planConfig;
  const startDateValue = startDateDraft ?? state.start;

  function setDraft(updater: (prev: PlanConfig) => PlanConfig) {
    setDraftOverride((prev) => updater(prev ?? state.planConfig));
  }

  function handleSave() {
    updatePlanConfig(draft);
    if (startDateDraft && startDateDraft !== state.start) {
      setStartDate(startDateDraft);
    }
    setDraftOverride(null);
    setStartDateDraft(null);
    setEditingGoals(false);
    setEditingPhaseId(null);
    setEditingTaskKey(null);
    setEditingTiming(false);
    setEditingTargets(false);
    setSavedNotice('Custom plan saved and synced to cloud.');
  }

  function handleReset() {
    resetPlanConfig();
    setDraftOverride(null);
    setSavedNotice('Plan reset to the default 60-day template.');
  }

  function updatePhase(
    index: number,
    patch: Partial<RoadmapPhase>
  ) {
    setDraft((prev) => ({
      ...prev,
      phases: prev.phases.map((p, i) => (i === index ? { ...p, ...patch } : p)),
    }));
  }

  function addPhase() {
    const newId = `phase-${Date.now()}`;
    setDraft((prev) => {
      const lastEnd = prev.phases[prev.phases.length - 1]?.endDay ?? 0;
      const startDay = Math.min(prev.totalDays, lastEnd + 1);
      return {
        ...prev,
        phases: [
          ...prev.phases,
          {
            id: newId,
            title: 'New phase',
            topics: 'Topic 1, Topic 2',
            startDay,
            endDay: prev.totalDays,
          },
        ],
      };
    });
    setEditingPhaseId(newId);
  }

  function removePhase(index: number) {
    setDraft((prev) => {
      if (prev.phases.length <= 1) return prev;
      return {
        ...prev,
        phases: prev.phases.filter((_, i) => i !== index),
      };
    });
  }

  function updateTask(
    mode: EnergyMode,
    index: number,
    patch: Partial<TaskDefinition>
  ) {
    setDraft((prev) => ({
      ...prev,
      taskSets: {
        ...prev.taskSets,
        [mode]: prev.taskSets[mode].map((t, i) =>
          i === index ? { ...t, ...patch } : t
        ),
      },
    }));
  }

  function addTask(mode: EnergyMode) {
    const nextIndex = draft.taskSets[mode].length;
    setDraft((prev) => ({
      ...prev,
      taskSets: {
        ...prev.taskSets,
        [mode]: [
          ...prev.taskSets[mode],
          { title: 'New study task', detail: '20 min · Describe the output' },
        ],
      },
    }));
    setEditingTaskKey(`${mode}-${nextIndex}`);
  }

  function removeTask(mode: EnergyMode, index: number) {
    setDraft((prev) => {
      if (prev.taskSets[mode].length <= 1) return prev;
      return {
        ...prev,
        taskSets: {
          ...prev.taskSets,
          [mode]: prev.taskSets[mode].filter((_, i) => i !== index),
        },
      };
    });
  }

  function updateWeeklyTarget(
    index: number,
    patch: Partial<WeeklyTargetItem>
  ) {
    setDraft((prev) => ({
      ...prev,
      weeklyTargets: prev.weeklyTargets.map((item, i) =>
        i === index ? { ...item, ...patch } : item
      ),
    }));
  }

  function addWeeklyTarget() {
    setDraft((prev) => ({
      ...prev,
      weeklyTargets: [
        ...prev.weeklyTargets,
        { label: 'New target', minimum: 1, stretch: 2, unit: 'items' },
      ],
    }));
  }

  function removeWeeklyTarget(index: number) {
    setDraft((prev) => {
      if (prev.weeklyTargets.length <= 1) return prev;
      return {
        ...prev,
        weeklyTargets: prev.weeklyTargets.filter((_, i) => i !== index),
      };
    });
  }

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-card p-5 shadow-xs ring-1 ring-line">
        <div>
          <h2 className="text-lg font-bold text-ink">Customize your plan</h2>
          <p className="mt-0.5 text-xs text-muted">
            Adjust duration, targets, roadmap phases, and daily energy-mode
            tasks to fit your schedule.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleReset}
            className="rounded-xl border border-line bg-card px-3.5 py-2 text-xs font-semibold text-ink transition hover:bg-surface"
          >
            Reset to default
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={syncStatus === 'saving'}
            className="rounded-xl bg-brand-500 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-brand-500/20 transition hover:bg-brand-600 disabled:opacity-60"
          >
            {syncStatus === 'saving' ? 'Saving…' : 'Save custom plan'}
          </button>
        </div>
      </div>

      {savedNotice && (
        <div
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-700"
          role="status"
        >
          {savedNotice}
        </div>
      )}

      {/* General & Targets */}
      <section className="rounded-2xl bg-card p-6 shadow-xs ring-1 ring-line">
        <div>
          <h3 className="text-base font-bold text-ink">
            Plan duration & goals
          </h3>
          <p className="mt-1 text-xs text-muted">
            Define the overall targets for your learning journey.
          </p>
        </div>

        {editingGoals ? (
          <>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label
                  htmlFor="planStartDate"
                  className="mb-1.5 block text-xs font-semibold text-muted"
                >
                  Plan start date
                </label>
                <input
                  id="planStartDate"
                  type="date"
                  value={startDateValue}
                  onChange={(e) => setStartDateDraft(e.target.value)}
                  className="w-full rounded-xl border border-line bg-surface/50 px-3 py-2 text-sm font-semibold text-ink focus:border-brand-500 focus:bg-card focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="totalDays"
                  className="mb-1.5 block text-xs font-semibold text-muted"
                >
                  Total plan days
                </label>
                <input
                  id="totalDays"
                  type="number"
                  min={7}
                  max={365}
                  value={draft.totalDays}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      totalDays: Math.max(7, Number(e.target.value) || 60),
                    }))
                  }
                  className="w-full rounded-xl border border-line bg-surface/50 px-3 py-2 text-sm font-semibold text-ink focus:border-brand-500 focus:bg-card focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="dsaTarget"
                  className="mb-1.5 block text-xs font-semibold text-muted"
                >
                  DSA problems target
                </label>
                <input
                  id="dsaTarget"
                  type="number"
                  min={1}
                  value={draft.dsaTarget}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      dsaTarget: Math.max(1, Number(e.target.value) || 64),
                    }))
                  }
                  className="w-full rounded-xl border border-line bg-surface/50 px-3 py-2 text-sm font-semibold text-ink focus:border-brand-500 focus:bg-card focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="appsTarget"
                  className="mb-1.5 block text-xs font-semibold text-muted"
                >
                  Applications target
                </label>
                <input
                  id="appsTarget"
                  type="number"
                  min={1}
                  value={draft.applicationsTarget}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      applicationsTarget: Math.max(
                        1,
                        Number(e.target.value) || 60
                      ),
                    }))
                  }
                  className="w-full rounded-xl border border-line bg-surface/50 px-3 py-2 text-sm font-semibold text-ink focus:border-brand-500 focus:bg-card focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setStartDateDraft(null);
                  setEditingGoals(false);
                }}
                className="rounded-full border border-line bg-card px-4 py-1.5 text-xs font-semibold text-muted transition hover:text-ink"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={syncStatus === 'saving'}
                className="rounded-full bg-ink px-4 py-1.5 text-xs font-semibold text-card transition hover:opacity-90 disabled:opacity-60"
              >
                {syncStatus === 'saving' ? 'Saving…' : 'Save goals'}
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div>
                <svg className="h-4 w-4 text-muted" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
                </svg>
                <p className="mt-2 text-lg font-bold text-ink">
                  {new Date(`${startDateValue}T12:00:00`).toLocaleDateString(
                    undefined,
                    { month: 'short', day: 'numeric', year: 'numeric' }
                  )}
                </p>
                <p className="mt-0.5 text-xs text-muted">Plan start date</p>
              </div>

              <div>
                <svg className="h-4 w-4 text-muted" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="mt-2 text-2xl font-bold text-ink">
                  {draft.totalDays}
                </p>
                <p className="mt-0.5 text-xs text-muted">Total plan days</p>
              </div>

              <div>
                <svg className="h-4 w-4 text-muted" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 6.75L22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3l-4.5 16.5" />
                </svg>
                <p className="mt-2 text-2xl font-bold text-ink">
                  {draft.dsaTarget}
                </p>
                <p className="mt-0.5 text-xs text-muted">DSA problems</p>
              </div>

              <div>
                <svg className="h-4 w-4 text-muted" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 00.75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 00-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A23.978 23.978 0 0112 15.75c-2.648 0-5.195-.429-7.577-1.22a2.016 2.016 0 01-.673-.38m0 0A2.18 2.18 0 013 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48.111 48.111 0 013.413-.387m7.5 0V5.25A2.25 2.25 0 0013.5 3h-3a2.25 2.25 0 00-2.25 2.25v.894m7.5 0a48.667 48.667 0 00-7.5 0" />
                </svg>
                <p className="mt-2 text-2xl font-bold text-ink">
                  {draft.applicationsTarget}
                </p>
                <p className="mt-0.5 text-xs text-muted">Applications</p>
              </div>
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setEditingGoals(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-3.5 py-1.5 text-xs font-semibold text-ink transition hover:bg-surface"
              >
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125" />
                </svg>
                Edit goals
              </button>
            </div>
          </>
        )}
      </section>

      {/* Roadmap Phases */}
      <section className="rounded-2xl bg-card p-6 shadow-xs ring-1 ring-line">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-ink">Roadmap phases</h3>
            <p className="mt-1 text-xs text-muted">
              Organize your learning journey into focused stages.
            </p>
          </div>
          <button
            type="button"
            onClick={addPhase}
            className="rounded-full border border-line bg-card px-3.5 py-1.5 text-xs font-semibold text-ink transition hover:bg-surface"
          >
            + Add phase
          </button>
        </div>

        <div className="mt-4 space-y-3.5">
          {draft.phases.map((phase, idx) => {
            const isEditing = editingPhaseId === phase.id;
            const duration = Math.max(1, phase.endDay - phase.startDay + 1);
            const topicList = phase.topics
              .split(/[,&]/)
              .map((t) => t.trim())
              .filter(Boolean);

            return isEditing ? (
              <div
                key={phase.id}
                className="rounded-xl border border-brand-500/35 bg-surface/50 p-4"
              >
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-bold tracking-wider text-brand-600 uppercase">
                    Phase {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => removePhase(idx)}
                      disabled={draft.phases.length <= 1}
                      className="rounded-lg px-2 py-1 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-40"
                    >
                      Remove
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingPhaseId(null)}
                      className="rounded-full border border-line bg-card px-3 py-1 text-xs font-semibold text-ink transition hover:bg-surface"
                    >
                      Done
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                  <div className="sm:col-span-6">
                    <label className="mb-1 block text-[11px] font-semibold text-muted">
                      Phase title
                    </label>
                    <input
                      type="text"
                      value={phase.title}
                      onChange={(e) =>
                        updatePhase(idx, { title: e.target.value })
                      }
                      className="w-full rounded-lg border border-line bg-card px-2.5 py-1.5 text-sm text-ink focus:border-brand-500 focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="mb-1 block text-[11px] font-semibold text-muted">
                      Start day
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={phase.startDay}
                      onChange={(e) =>
                        updatePhase(idx, {
                          startDay: Math.max(1, Number(e.target.value) || 1),
                        })
                      }
                      className="w-full rounded-lg border border-line bg-card px-2.5 py-1.5 text-sm text-ink focus:border-brand-500 focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="mb-1 block text-[11px] font-semibold text-muted">
                      End day
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={phase.endDay}
                      onChange={(e) =>
                        updatePhase(idx, {
                          endDay: Math.max(1, Number(e.target.value) || 1),
                        })
                      }
                      className="w-full rounded-lg border border-line bg-card px-2.5 py-1.5 text-sm text-ink focus:border-brand-500 focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-12">
                    <label className="mb-1 block text-[11px] font-semibold text-muted">
                      Focus topics (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={phase.topics}
                      onChange={(e) =>
                        updatePhase(idx, { topics: e.target.value })
                      }
                      placeholder="JavaScript, React, TypeScript, Testing"
                      className="w-full rounded-lg border border-line bg-card px-2.5 py-1.5 text-sm text-ink focus:border-brand-500 focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleSave}
                  disabled={syncStatus === 'saving'}
                  className="mt-3 w-full rounded-full bg-ink py-2 text-xs font-semibold text-card transition hover:opacity-90 disabled:opacity-60"
                >
                  {syncStatus === 'saving' ? 'Saving…' : 'Save phase changes'}
                </button>
              </div>
            ) : (
              <div
                key={phase.id}
                className="rounded-xl border border-line bg-surface/45 p-4 transition hover:border-brand-500/30"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-bold tracking-wider text-brand-600 uppercase">
                    Phase {String(idx + 1).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    onClick={() => setEditingPhaseId(phase.id)}
                    aria-label={`Edit ${phase.title}`}
                    className="inline-flex items-center gap-1 rounded-full border border-line bg-card px-2.5 py-1 text-[11px] font-semibold text-muted transition hover:text-ink"
                  >
                    <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125" />
                    </svg>
                    Edit
                  </button>
                </div>

                <h4 className="mt-2.5 text-base font-bold text-ink">
                  {phase.title}
                </h4>

                <div className="mt-1.5 flex items-center gap-2 text-xs text-muted">
                  <svg className="h-3.5 w-3.5 shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
                  </svg>
                  <span>
                    Day {phase.startDay}–{phase.endDay}
                  </span>
                  <span className="rounded-full bg-card px-2 py-0.5 text-[11px] font-semibold text-ink ring-1 ring-line">
                    {duration} {duration === 1 ? 'day' : 'days'}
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
                        className="rounded-full border border-line bg-card px-2.5 py-0.5 text-xs font-medium text-ink"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Daily Tasks by Energy Mode */}
      <section className="rounded-2xl bg-card p-6 shadow-xs ring-1 ring-line">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-ink">
              Daily tasks by energy mode
            </h3>
            <p className="mt-1 text-xs text-muted">
              Customize your daily routine based on your available energy.
            </p>
          </div>
          <button
            type="button"
            onClick={() => addTask(activeEnergy)}
            className="rounded-full border border-line bg-card px-3.5 py-1.5 text-xs font-semibold text-ink transition hover:bg-surface"
          >
            + Add task
          </button>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-3">
          {ENERGY_MODES.map((m) => {
            const isSelected = activeEnergy === m.value;
            return (
              <button
                key={m.value}
                type="button"
                onClick={() => {
                  setActiveEnergy(m.value);
                  setEditingTaskKey(null);
                  setEditingTiming(false);
                }}
                className={`rounded-xl border px-3 py-3 text-center transition ${
                  isSelected
                    ? 'border-brand-500/40 bg-brand-50/70 ring-1 ring-brand-500/20'
                    : 'border-line bg-surface/40 hover:bg-surface'
                }`}
              >
                <span className="block text-sm font-bold text-ink">
                  {m.label}
                </span>
                <span className="mt-1 block text-xs text-muted">
                  {draft.energyDurations[m.value]}
                </span>
              </button>
            );
          })}
        </div>

        {(() => {
          const activeMeta =
            ENERGY_MODES.find((m) => m.value === activeEnergy) ??
            ENERGY_MODES[1];
          const activeCount = draft.taskSets[activeEnergy].filter(
            (t) => t.enabled !== false
          ).length;

          return (
            <div className="mt-5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-bold text-ink">
                    {activeMeta.label} energy tasks
                  </h4>
                  <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-semibold text-brand-600">
                    {activeCount} {activeCount === 1 ? 'task' : 'tasks'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingTiming((prev) => !prev)}
                  className="inline-flex items-center gap-1 rounded-full border border-line bg-card px-2.5 py-1 text-[11px] font-semibold text-muted transition hover:text-ink"
                >
                  <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {editingTiming ? 'Close timing' : 'Edit timing'}
                </button>
              </div>

              {editingTiming && (
                <div className="flex flex-wrap items-center gap-2 rounded-xl border border-brand-500/30 bg-surface/50 p-3">
                  <label
                    htmlFor="energyTimingInput"
                    className="text-xs font-semibold text-muted"
                  >
                    {activeMeta.label} timing:
                  </label>
                  <input
                    id="energyTimingInput"
                    type="text"
                    value={draft.energyDurations[activeEnergy]}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        energyDurations: {
                          ...prev.energyDurations,
                          [activeEnergy]: e.target.value,
                        },
                      }))
                    }
                    placeholder="e.g. 60–90 min"
                    className="min-w-36 flex-1 rounded-lg border border-line bg-card px-2.5 py-1.5 text-xs font-semibold text-ink focus:border-brand-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={syncStatus === 'saving'}
                    className="rounded-full bg-ink px-3.5 py-1.5 text-xs font-semibold text-card transition hover:opacity-90 disabled:opacity-60"
                  >
                    {syncStatus === 'saving' ? 'Saving…' : 'Save timing'}
                  </button>
                </div>
              )}
            </div>
          );
        })()}

        <div className="mt-3 space-y-2.5">
          {draft.taskSets[activeEnergy].map((task, idx) => {
            const isEnabled = task.enabled !== false;
            const taskKey = `${activeEnergy}-${idx}`;
            const isEditing = editingTaskKey === taskKey;
            const { duration, description } = splitTaskDetail(task.detail);

            return isEditing ? (
              <div
                key={taskKey}
                className="rounded-xl border border-brand-500/35 bg-surface/50 p-4"
              >
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-brand-600">
                    Edit task
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => removeTask(activeEnergy, idx)}
                      disabled={draft.taskSets[activeEnergy].length <= 1}
                      className="rounded-lg px-2 py-1 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-40"
                    >
                      Remove
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingTaskKey(null)}
                      className="rounded-full border border-line bg-card px-3 py-1 text-xs font-semibold text-ink transition hover:bg-surface"
                    >
                      Done
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                  <div className="sm:col-span-5">
                    <label className="mb-1 block text-[11px] font-semibold text-muted">
                      Task title
                    </label>
                    <input
                      type="text"
                      value={task.title}
                      onChange={(e) =>
                        updateTask(activeEnergy, idx, { title: e.target.value })
                      }
                      className="w-full rounded-lg border border-line bg-card px-2.5 py-1.5 text-sm text-ink focus:border-brand-500 focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-7">
                    <label className="mb-1 block text-[11px] font-semibold text-muted">
                      Duration & description
                    </label>
                    <input
                      type="text"
                      value={task.detail}
                      onChange={(e) =>
                        updateTask(activeEnergy, idx, { detail: e.target.value })
                      }
                      placeholder="20 min · Describe the output"
                      className="w-full rounded-lg border border-line bg-card px-2.5 py-1.5 text-sm text-ink focus:border-brand-500 focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleSave}
                  disabled={syncStatus === 'saving'}
                  className="mt-3 w-full rounded-full bg-ink py-2 text-xs font-semibold text-card transition hover:opacity-90 disabled:opacity-60"
                >
                  {syncStatus === 'saving' ? 'Saving…' : 'Save task changes'}
                </button>
              </div>
            ) : (
              <div
                key={taskKey}
                className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line px-4 py-3.5 transition ${
                  isEnabled
                    ? 'bg-surface/45 hover:border-brand-500/30'
                    : 'bg-surface/20 opacity-60'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-ink">{task.title}</p>
                  <p className="mt-0.5 text-xs text-muted">{description}</p>
                </div>

                <div className="flex shrink-0 items-center gap-2.5">
                  {duration && (
                    <span className="rounded-full bg-card px-2.5 py-0.5 text-[11px] font-semibold text-muted ring-1 ring-line">
                      {duration}
                    </span>
                  )}

                  <button
                    type="button"
                    role="switch"
                    aria-checked={isEnabled}
                    aria-label={
                      isEnabled
                        ? `Hide ${task.title} for later`
                        : `Show ${task.title}`
                    }
                    title={isEnabled ? 'Active (click to save for later)' : 'Saved for later (click to activate)'}
                    onClick={() =>
                      updateTask(activeEnergy, idx, { enabled: !isEnabled })
                    }
                    className={`relative inline-flex h-5.5 w-10 shrink-0 cursor-pointer items-center rounded-full transition-colors focus:ring-2 focus:ring-brand-500/30 focus:outline-none ${
                      isEnabled ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-600'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
                        isEnabled ? 'translate-x-5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => setEditingTaskKey(taskKey)}
                    aria-label={`Edit ${task.title}`}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-line bg-card text-muted transition hover:text-ink"
                  >
                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125" />
                    </svg>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Weekly Targets */}
      <section className="rounded-2xl bg-card p-6 shadow-xs ring-1 ring-line">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2.5">
              <h3 className="text-base font-bold text-ink">Weekly targets</h3>
              <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-semibold text-brand-600">
                Per week
              </span>
            </div>
            <p className="mt-1 text-xs text-muted">
              Customize your weekly learning benchmarks.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {editingTargets ? (
              <>
                <button
                  type="button"
                  onClick={addWeeklyTarget}
                  className="rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-semibold text-ink transition hover:bg-slate-200/60"
                >
                  + Add target
                </button>
                <button
                  type="button"
                  onClick={() => setEditingTargets(false)}
                  className="rounded-full border border-line bg-card px-3.5 py-1.5 text-xs font-semibold text-muted transition hover:text-ink"
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setEditingTargets(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-3.5 py-1.5 text-xs font-semibold text-ink transition hover:bg-surface"
              >
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125" />
                </svg>
                Edit
              </button>
            )}
          </div>
        </div>

        {editingTargets ? (
          <div className="mt-4 divide-y divide-line">
            {draft.weeklyTargets.map((item, idx) => (
              <div key={idx} className="py-4 first:pt-2 last:pb-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <input
                    type="text"
                    value={item.label}
                    onChange={(e) =>
                      updateWeeklyTarget(idx, { label: e.target.value })
                    }
                    aria-label="Target metric name"
                    placeholder="Metric name"
                    className="rounded-lg border border-line bg-card px-2.5 py-1 text-sm font-bold text-ink focus:border-brand-500 focus:outline-none"
                  />

                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={item.unit}
                      onChange={(e) =>
                        updateWeeklyTarget(idx, { unit: e.target.value })
                      }
                      aria-label="Unit"
                      placeholder="unit (e.g. days)"
                      className="w-24 rounded-lg border border-line bg-surface/60 px-2 py-1 text-xs text-muted focus:border-brand-500 focus:bg-card focus:text-ink focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => removeWeeklyTarget(idx)}
                      disabled={draft.weeklyTargets.length <= 1}
                      className="rounded-lg px-2 py-1 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-40"
                    >
                      Remove
                    </button>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-muted">
                      Min
                    </label>
                    <div className="mt-1 flex items-baseline gap-1.5">
                      <input
                        type="number"
                        min={0}
                        value={item.minimum}
                        onChange={(e) =>
                          updateWeeklyTarget(idx, {
                            minimum: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        aria-label={`${item.label} minimum`}
                        className="w-20 rounded-lg border border-line bg-surface/50 px-2.5 py-1 text-lg font-bold text-emerald-600 dark:text-emerald-400 focus:border-brand-500 focus:bg-card focus:outline-none"
                      />
                      {item.unit && (
                        <span className="text-xs text-muted">
                          {item.unit} / week
                        </span>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-muted">
                      Max
                    </label>
                    <div className="mt-1 flex items-baseline gap-1.5">
                      <input
                        type="number"
                        min={0}
                        value={item.stretch}
                        onChange={(e) =>
                          updateWeeklyTarget(idx, {
                            stretch: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        aria-label={`${item.label} max`}
                        className="w-20 rounded-lg border border-line bg-surface/50 px-2.5 py-1 text-lg font-bold text-ink focus:border-brand-500 focus:bg-card focus:outline-none"
                      />
                      {item.unit && (
                        <span className="text-xs text-muted">
                          {item.unit} / week
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {draft.weeklyTargets.map((item, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-line bg-surface/45 p-3.5 transition hover:border-brand-500/30"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-card ring-1 ring-line">
                      {getTargetIcon(item.label)}
                    </span>
                    <span className="truncate text-sm font-bold text-ink">
                      {item.label}
                    </span>
                  </div>
                  <span className="shrink-0 text-[11px] font-medium text-muted">
                    {item.unit ? `${item.unit} / wk` : 'per wk'}
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-3 border-t border-line/70 pt-2.5">
                  <div>
                    <span className="block text-[11px] font-medium text-muted">
                      Min
                    </span>
                    <span className="mt-0.5 block text-xl leading-tight font-bold text-emerald-500">
                      {item.minimum}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[11px] font-medium text-muted">
                      Max
                    </span>
                    <span className="mt-0.5 block text-xl leading-tight font-bold text-ink">
                      {item.stretch}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {editingTargets && (
          <button
            type="button"
            onClick={handleSave}
            disabled={syncStatus === 'saving'}
            className="mt-5 w-full rounded-full bg-ink py-2.5 text-sm font-semibold text-card shadow-xs transition hover:opacity-90 disabled:opacity-60"
          >
            {syncStatus === 'saving' ? 'Saving…' : 'Save weekly targets'}
          </button>
        )}
      </section>
    </div>
  );
}
