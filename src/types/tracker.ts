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

export interface WeekReview {
  dsa: number;
  apps: number;
  mocks: number;
  sprint: number;
  notes: string;
}

export interface TrackerState {
  start: string;
  days: Record<string, DayEntry>;
  pipeline: PipelineData;
  applicationsList: JobApplication[];
  weeks: Record<string, WeekReview>;
}

export type SyncStatus = 'loading' | 'saving' | 'synced' | 'error';

export interface TaskDefinition {
  title: string;
  detail: string;
}
