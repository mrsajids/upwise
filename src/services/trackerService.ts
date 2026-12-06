import type {
  ApplicationStatus,
  DayEntry,
  EnergyMode,
  JobApplication,
  PlanConfig,
  QuickApplicationLog,
  TrackerState,
  WeekReview,
} from '../types/tracker';
import {
  computePipelineFromApplications,
  createDefaultState,
  normalizePlanConfig,
  normalizeTrackerState,
  todayISO,
} from '../utils/trackerMetrics';
import { supabase } from './supabaseClient';

const STORAGE_KEY = 'jobSwitch60Tracker_v2';

interface ProfileRow {
  user_id: string;
  plan_start_date: string;
  dsa_total: number;
  mock_total: number;
  plan_config: unknown;
}

interface DailyLogRow {
  log_date: string;
  energy_mode: EnergyMode;
  completed_tasks: number[];
  note: string;
}

interface WeeklyReviewRow {
  week_number: number;
  dsa_count: number;
  apps_count: number;
  mocks_count: number;
  sprint_count: number;
  notes: string;
}

interface JobApplicationRow {
  id: string;
  company: string;
  role: string;
  status: ApplicationStatus;
  applied_date: string;
  job_url: string;
  notes: string;
}

interface QuickApplicationRow {
  id: string;
  applied_date: string;
  role: string;
  platform: string;
  count: number;
  notes: string;
}

export const trackerService = {
  loadLocal(): TrackerState {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? normalizeTrackerState(JSON.parse(raw)) : createDefaultState();
    } catch {
      return createDefaultState();
    }
  },

  saveLocal(state: TrackerState): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  },

  async loadFromCloud(userId: string): Promise<TrackerState> {
    const [profileRes, daysRes, weeksRes, appsRes, quickRes] =
      await Promise.all([
        supabase
          .from('tracker_profiles')
          .select('user_id, plan_start_date, dsa_total, mock_total, plan_config')
          .eq('user_id', userId)
          .maybeSingle<ProfileRow>(),
        supabase
          .from('daily_logs')
          .select('log_date, energy_mode, completed_tasks, note')
          .eq('user_id', userId)
          .returns<DailyLogRow[]>(),
        supabase
          .from('weekly_reviews')
          .select(
            'week_number, dsa_count, apps_count, mocks_count, sprint_count, notes'
          )
          .eq('user_id', userId)
          .returns<WeeklyReviewRow[]>(),
        supabase
          .from('job_applications')
          .select('id, company, role, status, applied_date, job_url, notes')
          .eq('user_id', userId)
          .order('applied_date', { ascending: false })
          .returns<JobApplicationRow[]>(),
        supabase
          .from('quick_application_logs')
          .select('id, applied_date, role, platform, count, notes')
          .eq('user_id', userId)
          .order('applied_date', { ascending: false })
          .returns<QuickApplicationRow[]>(),
      ]);

    if (profileRes.error) throw profileRes.error;
    if (daysRes.error) throw daysRes.error;
    if (weeksRes.error) throw weeksRes.error;
    if (appsRes.error) throw appsRes.error;
    if (quickRes.error) throw quickRes.error;

    let profile = profileRes.data;
    if (!profile) {
      const defaultProfile: ProfileRow = {
        user_id: userId,
        plan_start_date: todayISO(),
        dsa_total: 0,
        mock_total: 0,
        plan_config: null,
      };
      const { error: insertErr } = await supabase
        .from('tracker_profiles')
        .insert(defaultProfile);
      if (insertErr) throw insertErr;
      profile = defaultProfile;
    }

    const days: Record<string, DayEntry> = {};
    for (const row of daysRes.data ?? []) {
      days[row.log_date] = {
        energy: row.energy_mode,
        checks: row.completed_tasks ?? [],
        note: row.note ?? '',
      };
    }

    const weeks: Record<string, WeekReview> = {};
    for (const row of weeksRes.data ?? []) {
      weeks[String(row.week_number)] = {
        dsa: row.dsa_count,
        apps: row.apps_count,
        mocks: row.mocks_count,
        sprint: row.sprint_count,
        notes: row.notes ?? '',
      };
    }

    const applicationsList: JobApplication[] = (appsRes.data ?? []).map(
      (row) => ({
        id: row.id,
        company: row.company,
        role: row.role,
        status: row.status,
        appliedDate: row.applied_date,
        jobUrl: row.job_url ?? '',
        notes: row.notes ?? '',
      })
    );

    const quickApplicationsList: QuickApplicationLog[] = (
      quickRes.data ?? []
    ).map((row) => ({
      id: row.id,
      appliedDate: row.applied_date,
      role: row.role,
      platform: row.platform,
      count: row.count,
      notes: row.notes ?? '',
    }));

    const state: TrackerState = {
      start: profile.plan_start_date,
      planConfig: normalizePlanConfig(profile.plan_config),
      days,
      weeks,
      applicationsList,
      quickApplicationsList,
      pipeline: computePipelineFromApplications(
        applicationsList,
        profile.dsa_total,
        profile.mock_total,
        quickApplicationsList
      ),
    };

    this.saveLocal(state);
    return state;
  },

  async upsertProfile(
    userId: string,
    patch: Partial<{
      planStartDate: string;
      dsaTotal: number;
      mockTotal: number;
      planConfig: PlanConfig | null;
    }>
  ): Promise<void> {
    const payload: Record<string, unknown> = { user_id: userId };
    if (patch.planStartDate !== undefined) {
      payload.plan_start_date = patch.planStartDate;
    }
    if (patch.dsaTotal !== undefined) payload.dsa_total = patch.dsaTotal;
    if (patch.mockTotal !== undefined) payload.mock_total = patch.mockTotal;
    if (patch.planConfig !== undefined) payload.plan_config = patch.planConfig;

    const { error } = await supabase
      .from('tracker_profiles')
      .upsert(payload, { onConflict: 'user_id' });

    if (error) throw error;
  },

  async upsertDailyLog(
    userId: string,
    logDate: string,
    entry: DayEntry
  ): Promise<void> {
    const { error } = await supabase.from('daily_logs').upsert(
      {
        user_id: userId,
        log_date: logDate,
        energy_mode: entry.energy,
        completed_tasks: entry.checks,
        note: entry.note,
      },
      { onConflict: 'user_id,log_date' }
    );

    if (error) throw error;
  },

  async upsertWeeklyReview(
    userId: string,
    weekNumber: number,
    review: WeekReview
  ): Promise<void> {
    const { error } = await supabase.from('weekly_reviews').upsert(
      {
        user_id: userId,
        week_number: weekNumber,
        dsa_count: review.dsa,
        apps_count: review.apps,
        mocks_count: review.mocks,
        sprint_count: review.sprint,
        notes: review.notes,
      },
      { onConflict: 'user_id,week_number' }
    );

    if (error) throw error;
  },

  async addJobApplication(
    userId: string,
    app: Omit<JobApplication, 'id'>
  ): Promise<JobApplication> {
    const { data, error } = await supabase
      .from('job_applications')
      .insert({
        user_id: userId,
        company: app.company,
        role: app.role,
        status: app.status,
        applied_date: app.appliedDate,
        job_url: app.jobUrl,
        notes: app.notes,
      })
      .select('id, company, role, status, applied_date, job_url, notes')
      .single<JobApplicationRow>();

    if (error) throw error;

    return {
      id: data.id,
      company: data.company,
      role: data.role,
      status: data.status,
      appliedDate: data.applied_date,
      jobUrl: data.job_url ?? '',
      notes: data.notes ?? '',
    };
  },

  async updateJobApplication(
    userId: string,
    id: string,
    patch: Partial<Omit<JobApplication, 'id'>>
  ): Promise<void> {
    const payload: Record<string, unknown> = {};
    if (patch.company !== undefined) payload.company = patch.company;
    if (patch.role !== undefined) payload.role = patch.role;
    if (patch.status !== undefined) payload.status = patch.status;
    if (patch.appliedDate !== undefined) payload.applied_date = patch.appliedDate;
    if (patch.jobUrl !== undefined) payload.job_url = patch.jobUrl;
    if (patch.notes !== undefined) payload.notes = patch.notes;

    const { error } = await supabase
      .from('job_applications')
      .update(payload)
      .eq('id', id)
      .eq('user_id', userId);

    if (error) throw error;
  },

  async deleteJobApplication(userId: string, id: string): Promise<void> {
    const { error } = await supabase
      .from('job_applications')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);

    if (error) throw error;
  },

  async addQuickApplicationLog(
    userId: string,
    input: Omit<QuickApplicationLog, 'id'>
  ): Promise<QuickApplicationLog> {
    const { data, error } = await supabase
      .from('quick_application_logs')
      .insert({
        user_id: userId,
        applied_date: input.appliedDate,
        role: input.role,
        platform: input.platform,
        count: input.count,
        notes: input.notes,
      })
      .select('id, applied_date, role, platform, count, notes')
      .single<QuickApplicationRow>();

    if (error) throw error;

    return {
      id: data.id,
      appliedDate: data.applied_date,
      role: data.role,
      platform: data.platform,
      count: data.count,
      notes: data.notes ?? '',
    };
  },

  async updateQuickApplicationCount(
    userId: string,
    id: string,
    count: number
  ): Promise<void> {
    const { error } = await supabase
      .from('quick_application_logs')
      .update({ count })
      .eq('id', id)
      .eq('user_id', userId);

    if (error) throw error;
  },

  async deleteQuickApplicationLog(userId: string, id: string): Promise<void> {
    const { error } = await supabase
      .from('quick_application_logs')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);

    if (error) throw error;
  },
};
