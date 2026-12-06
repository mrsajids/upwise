import type {
  DayEntry,
  EnergyMode,
  JobApplication,
  PipelineData,
  TaskDefinition,
  TrackerState,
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

export const ROADMAP_PHASES = [
  {
    id: 1,
    range: 'Days 1–14',
    title: 'Fundamentals',
    topics: 'JavaScript, React, TypeScript, testing, arrays & strings in Java',
    startDay: 1,
    endDay: 14,
  },
  {
    id: 2,
    range: 'Days 15–28',
    title: 'Full Stack',
    topics: 'Node.js, Express, REST APIs, JWT, PostgreSQL, Prisma & core DSA',
    startDay: 15,
    endDay: 28,
  },
  {
    id: 3,
    range: 'Days 29–42',
    title: 'Engineering Interviews',
    topics: 'Frontend/backend system design, MFE, Docker, AWS, Nginx & mocks',
    startDay: 29,
    endDay: 42,
  },
  {
    id: 4,
    range: 'Days 43–60',
    title: 'Interview Execution',
    topics: 'Revision, timed DSA, mock interviews, follow-ups & offer prep',
    startDay: 43,
    endDay: 60,
  },
];

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function createDefaultState(): TrackerState {
  return {
    start: todayISO(),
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
    weeks: {},
  };
}

export function computePipelineFromApplications(
  applicationsList: JobApplication[],
  dsaTotal: number,
  mockTotal: number
): PipelineData {
  return {
    applications: applicationsList.length,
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
    days: data.days && typeof data.days === 'object' ? data.days : {},
    pipeline: {
      ...fallback.pipeline,
      ...(data.pipeline && typeof data.pipeline === 'object' ? data.pipeline : {}),
    },
    applicationsList: Array.isArray(data.applicationsList)
      ? data.applicationsList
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

export function getPhaseForDay(dayNumber: number): string {
  if (dayNumber <= 14) return 'Fundamentals';
  if (dayNumber <= 28) return 'Full Stack';
  if (dayNumber <= 42) return 'Engineering Interviews';
  return 'Interview Execution';
}

export function calculateDashboardMetrics(state: TrackerState) {
  const today = todayISO();
  const elapsed = diffDays(state.start, today);
  const currentDay = Math.max(1, Math.min(60, elapsed + 1));
  const possibleDays = Math.max(1, Math.min(60, elapsed + 1));

  const completedDays = Object.entries(state.days).filter(
    ([date, entry]) =>
      date >= state.start && date <= today && (entry.checks?.length ?? 0) >= 2
  ).length;

  const consistencyPct = Math.round((completedDays / possibleDays) * 100);
  const dsaTotal = state.pipeline.dsaTotal ?? 0;
  const dsaPct = Math.min(100, Math.round((dsaTotal / 64) * 100));
  const applications = state.pipeline.applications ?? 0;
  const appsPct = Math.min(100, Math.round((applications / 60) * 100));

  return {
    today,
    currentDay,
    phase: getPhaseForDay(currentDay),
    completedDays,
    possibleDays,
    consistencyPct,
    dsaTotal,
    dsaPct,
    applications,
    appsPct,
    planPct: Math.round((currentDay / 60) * 100),
  };
}

export function getCurrentWeekDates(startIso: string, currentDay: number): {
  dayNumber: number;
  iso: string;
  weekday: string;
  dateLabel: string;
}[] {
  const weekOffset = Math.floor((currentDay - 1) / 7) * 7;
  const result = [];

  for (let i = weekOffset; i < Math.min(weekOffset + 7, 60); i++) {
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
