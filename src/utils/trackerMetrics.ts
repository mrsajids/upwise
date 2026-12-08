import type {
  DayEntry,
  EnergyMode,
  JobApplication,
  PipelineData,
  PlanConfig,
  QuickApplicationLog,
  RoadmapPhase,
  TaskDefinition,
  TrackerState,
  WeeklyTargetItem,
} from '../types/tracker';

export const TASK_SETS: Record<EnergyMode, TaskDefinition[]> = {
  minimum: [
    {
      title: 'DSA practice / revision',
      detail: '10 min · Solve one small problem or revise a previous solution',
    },
    {
      title: 'Technical revision',
      detail: '10 min · Review one concept or explain it aloud',
    },
  ],
  normal: [
    {
      title: 'Java DSA',
      detail: '20 min · Solve or revisit one problem',
    },
    {
      title: 'Main technical topic',
      detail: '30 min · Follow the planned subject for today',
    },
    {
      title: 'Practical coding',
      detail: '15 min · Implement a small example or feature',
    },
    {
      title: 'Interview speaking / revision',
      detail: '10–15 min · Explain one answer without notes',
    },
  ],
  high: [
    {
      title: 'Java DSA',
      detail: '30 min · Solve and analyze a problem',
    },
    {
      title: 'Main technical topic',
      detail: '45 min · Deep focused learning',
    },
    {
      title: 'Practical coding / testing',
      detail: '30 min · Implement and test',
    },
    {
      title: 'Interview speaking / revision',
      detail: '15 min · Practice explaining trade-offs',
    },
    {
      title: 'SprintIQ / job search',
      detail: '20 min · Feature, application or recruiter follow-up',
    },
  ],
};

export const ROADMAP_PHASES: RoadmapPhase[] = [
  {
    id: 'phase-1',
    title: 'Fundamentals',
    topics: 'JavaScript, React, TypeScript, testing, arrays & strings in Java',
    startDay: 1,
    endDay: 14,
  },
  {
    id: 'phase-2',
    title: 'Full Stack',
    topics: 'Node.js, Express, REST APIs, JWT, PostgreSQL, Prisma & core DSA',
    startDay: 15,
    endDay: 28,
  },
  {
    id: 'phase-3',
    title: 'Engineering Interviews',
    topics: 'Frontend/backend system design, MFE, Docker, AWS, Nginx & mocks',
    startDay: 29,
    endDay: 42,
  },
  {
    id: 'phase-4',
    title: 'Interview Execution',
    topics: 'Revision, timed DSA, mock interviews, follow-ups & offer prep',
    startDay: 43,
    endDay: 60,
  },
];

export const DEFAULT_ENERGY_DURATIONS: Record<EnergyMode, string> = {
  minimum: '20–30 min',
  normal: '60–90 min',
  high: '2+ hours',
};

export const DEFAULT_WEEKLY_TARGETS: WeeklyTargetItem[] = [
  { label: 'Study days', minimum: 4, stretch: 6, unit: 'days' },
  { label: 'DSA problems', minimum: 5, stretch: 8, unit: 'problems' },
  { label: 'Technical topics', minimum: 2, stretch: 3, unit: 'topics' },
  { label: 'SprintIQ sessions', minimum: 2, stretch: 4, unit: 'sessions' },
  { label: 'Applications', minimum: 5, stretch: 10, unit: 'apps' },
];

function normalizeWeeklyTargets(raw: unknown): WeeklyTargetItem[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    return DEFAULT_WEEKLY_TARGETS.map((w) => ({ ...w }));
  }

  return raw.map((item, idx) => {
    const fallback = DEFAULT_WEEKLY_TARGETS[idx] ?? {
      label: 'Target',
      minimum: 1,
      stretch: 2,
      unit: '',
    };
    if (!item || typeof item !== 'object') return { ...fallback };
    const obj = item as Partial<WeeklyTargetItem> & { target?: string };

    if (typeof obj.minimum === 'number' && typeof obj.stretch === 'number') {
      return {
        label: typeof obj.label === 'string' && obj.label ? obj.label : fallback.label,
        minimum: Math.max(0, Math.round(obj.minimum)),
        stretch: Math.max(0, Math.round(obj.stretch)),
        unit: typeof obj.unit === 'string' ? obj.unit : fallback.unit,
      };
    }

    // Backward compatibility for legacy { label, target: "5–6" }
    const legacyNums =
      typeof obj.target === 'string'
        ? obj.target.match(/\d+/g)?.map(Number) ?? []
        : [];
    const minimum = legacyNums[0] ?? fallback.minimum;
    const stretch = legacyNums[1] ?? Math.max(minimum, fallback.stretch);

    return {
      label: typeof obj.label === 'string' && obj.label ? obj.label : fallback.label,
      minimum,
      stretch,
      unit: fallback.unit,
    };
  });
}

export function createDefaultPlanConfig(): PlanConfig {
  return {
    totalDays: 60,
    dsaTarget: 64,
    applicationsTarget: 60,
    phases: ROADMAP_PHASES.map((p) => ({ ...p })),
    energyDurations: { ...DEFAULT_ENERGY_DURATIONS },
    taskSets: {
      minimum: TASK_SETS.minimum.map((t) => ({ ...t })),
      normal: TASK_SETS.normal.map((t) => ({ ...t })),
      high: TASK_SETS.high.map((t) => ({ ...t })),
    },
    weeklyTargets: DEFAULT_WEEKLY_TARGETS.map((w) => ({ ...w })),
  };
}

export function normalizePlanConfig(raw: unknown): PlanConfig {
  const fallback = createDefaultPlanConfig();
  if (!raw || typeof raw !== 'object') return fallback;
  const data = raw as Partial<PlanConfig>;

  return {
    totalDays:
      typeof data.totalDays === 'number' && data.totalDays >= 1
        ? Math.min(365, Math.round(data.totalDays))
        : fallback.totalDays,
    dsaTarget:
      typeof data.dsaTarget === 'number' && data.dsaTarget >= 1
        ? Math.round(data.dsaTarget)
        : fallback.dsaTarget,
    applicationsTarget:
      typeof data.applicationsTarget === 'number' && data.applicationsTarget >= 1
        ? Math.round(data.applicationsTarget)
        : fallback.applicationsTarget,
    phases:
      Array.isArray(data.phases) && data.phases.length > 0
        ? data.phases
        : fallback.phases,
    energyDurations: {
      minimum:
        typeof data.energyDurations?.minimum === 'string' &&
        data.energyDurations.minimum.trim()
          ? data.energyDurations.minimum
          : fallback.energyDurations.minimum,
      normal:
        typeof data.energyDurations?.normal === 'string' &&
        data.energyDurations.normal.trim()
          ? data.energyDurations.normal
          : fallback.energyDurations.normal,
      high:
        typeof data.energyDurations?.high === 'string' &&
        data.energyDurations.high.trim()
          ? data.energyDurations.high
          : fallback.energyDurations.high,
    },
    taskSets: {
      minimum:
        Array.isArray(data.taskSets?.minimum) && data.taskSets.minimum.length > 0
          ? data.taskSets.minimum
          : fallback.taskSets.minimum,
      normal:
        Array.isArray(data.taskSets?.normal) && data.taskSets.normal.length > 0
          ? data.taskSets.normal
          : fallback.taskSets.normal,
      high:
        Array.isArray(data.taskSets?.high) && data.taskSets.high.length > 0
          ? data.taskSets.high
          : fallback.taskSets.high,
    },
    weeklyTargets: normalizeWeeklyTargets(data.weeklyTargets),
  };
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function createDefaultState(): TrackerState {
  return {
    start: todayISO(),
    planConfig: createDefaultPlanConfig(),
    days: {},
    pipeline: {
      applications: 0,
      recruiterCalls: 0,
      technicalRounds: 0,
      finalRounds: 0,
      dsaTotal: 0,
      mockTotal: 0,
    },
    applicationsList: [],
    quickApplicationsList: [],
    weeks: {},
  };
}

export function computePipelineFromApplications(
  applicationsList: JobApplication[],
  dsaTotal: number,
  mockTotal: number,
  quickApplicationsList: QuickApplicationLog[] = []
): PipelineData {
  const quickTotal = quickApplicationsList.reduce(
    (sum, item) => sum + (item.count || 0),
    0
  );
  return {
    applications: applicationsList.length + quickTotal,
    recruiterCalls: applicationsList.filter((a) => a.status === 'recruiter_call')
      .length,
    technicalRounds: applicationsList.filter(
      (a) => a.status === 'technical_round'
    ).length,
    finalRounds: applicationsList.filter(
      (a) => a.status === 'final_round' || a.status === 'offer'
    ).length,
    dsaTotal,
    mockTotal,
  };
}

export function normalizeTrackerState(raw: unknown): TrackerState {
  const fallback = createDefaultState();
  if (!raw || typeof raw !== 'object') return fallback;
  const data = raw as Partial<TrackerState>;
  return {
    start: typeof data.start === 'string' && data.start ? data.start : fallback.start,
    planConfig: normalizePlanConfig(data.planConfig),
    days: data.days && typeof data.days === 'object' ? data.days : {},
    pipeline: {
      ...fallback.pipeline,
      ...(data.pipeline && typeof data.pipeline === 'object' ? data.pipeline : {}),
    },
    applicationsList: Array.isArray(data.applicationsList)
      ? data.applicationsList
      : [],
    quickApplicationsList: Array.isArray(data.quickApplicationsList)
      ? data.quickApplicationsList
      : [],
    weeks: data.weeks && typeof data.weeks === 'object' ? data.weeks : {},
  };
}

export function diffDays(startIso: string, targetIso: string): number {
  const start = new Date(`${startIso}T12:00:00`).getTime();
  const target = new Date(`${targetIso}T12:00:00`).getTime();
  return Math.floor((target - start) / 86_400_000);
}

export function getDayEntry(state: TrackerState, dateIso: string): DayEntry {
  return state.days[dateIso] ?? { energy: 'normal', checks: [], note: '' };
}

export function getActiveTasks(
  tasks: TaskDefinition[]
): { task: TaskDefinition; index: number }[] {
  return tasks
    .map((task, index) => ({ task, index }))
    .filter(({ task }) => task.enabled !== false);
}

export function getPhaseForDay(
  dayNumber: number,
  phases: RoadmapPhase[] = ROADMAP_PHASES
): string {
  const match = phases.find(
    (p) => dayNumber >= p.startDay && dayNumber <= p.endDay
  );
  if (match) return match.title;
  return phases[phases.length - 1]?.title ?? 'Execution';
}

export function calculateDashboardMetrics(state: TrackerState) {
  const today = todayISO();
  const { totalDays, dsaTarget, applicationsTarget, phases } = state.planConfig;
  const elapsed = diffDays(state.start, today);
  const currentDay = Math.max(1, Math.min(totalDays, elapsed + 1));
  const possibleDays = Math.max(1, Math.min(totalDays, elapsed + 1));

  const completedDays = Object.entries(state.days).filter(
    ([date, entry]) =>
      date >= state.start && date <= today && (entry.checks?.length ?? 0) >= 2
  ).length;

  const consistencyPct = Math.round((completedDays / possibleDays) * 100);
  const dsaTotal = state.pipeline.dsaTotal ?? 0;
  const dsaPct = Math.min(100, Math.round((dsaTotal / dsaTarget) * 100));
  const applications = state.pipeline.applications ?? 0;
  const appsPct = Math.min(
    100,
    Math.round((applications / applicationsTarget) * 100)
  );

  return {
    today,
    totalDays,
    dsaTarget,
    applicationsTarget,
    currentDay,
    phase: getPhaseForDay(currentDay, phases),
    completedDays,
    possibleDays,
    consistencyPct,
    dsaTotal,
    dsaPct,
    applications,
    appsPct,
    planPct: Math.round((currentDay / totalDays) * 100),
  };
}

export function getCurrentWeekDates(
  startIso: string,
  currentDay: number,
  totalDays = 60
): {
  dayNumber: number;
  iso: string;
  weekday: string;
  dateLabel: string;
}[] {
  const weekOffset = Math.floor((currentDay - 1) / 7) * 7;
  const result = [];

  for (let i = weekOffset; i < Math.min(weekOffset + 7, totalDays); i++) {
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
