export type EnergyMode = 'minimum' | 'normal' | 'high';

export type ApplicationStatus =
  | 'applied'
  | 'recruiter_call'
  | 'technical_round'
  | 'final_round'
  | 'offer'
  | 'rejected';

export interface DayEntry {
  energy: EnergyMode;
  checks: number[];
  note: string;
}

export interface PipelineData {
  applications: number;
  recruiterCalls: number;
  technicalRounds: number;
  finalRounds: number;
  dsaTotal: number;
  mockTotal: number;
}

export interface JobApplication {
  id: string;
  company: string;
  role: string;
  status: ApplicationStatus;
  appliedDate: string;
  jobUrl: string;
  notes: string;
}

export interface QuickApplicationLog {
  id: string;
  appliedDate: string;
  role: string;
  platform: string;
  count: number;
  notes: string;
}

export interface WeekReview {
  dsa: number;
  apps: number;
  mocks: number;
  sprint: number;
  notes: string;
}

export interface TaskDefinition {
  title: string;
  detail: string;
  enabled?: boolean;
}

export interface RoadmapPhase {
  id: string;
  title: string;
  topics: string;
  startDay: number;
  endDay: number;
}

export interface WeeklyTargetItem {
  label: string;
  minimum: number;
  stretch: number;
  unit: string;
}

export interface PlanConfig {
  totalDays: number;
  dsaTarget: number;
  applicationsTarget: number;
  phases: RoadmapPhase[];
  energyDurations: Record<EnergyMode, string>;
  taskSets: Record<EnergyMode, TaskDefinition[]>;
  weeklyTargets: WeeklyTargetItem[];
}

export interface TrackerState {
  start: string;
  planConfig: PlanConfig;
  days: Record<string, DayEntry>;
  pipeline: PipelineData;
  applicationsList: JobApplication[];
  quickApplicationsList: QuickApplicationLog[];
  weeks: Record<string, WeekReview>;
}

export type SyncStatus = 'loading' | 'saving' | 'synced' | 'error';
