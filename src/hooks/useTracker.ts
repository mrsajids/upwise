import { useCallback, useEffect, useState } from 'react';
import { trackerService } from '../services/trackerService';
import type {
  DayEntry,
  EnergyMode,
  JobApplication,
  PlanConfig,
  QuickApplicationLog,
  SyncStatus,
  TrackerState,
  WeekReview,
} from '../types/tracker';
import {
  computePipelineFromApplications,
  createDefaultPlanConfig,
  getDayEntry,
} from '../utils/trackerMetrics';
import { useAuth } from './useAuth';

export function useTracker() {
  const { user } = useAuth();
  const [state, setState] = useState<TrackerState>(() =>
    trackerService.loadLocal()
  );
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('loading');
  const [syncError, setSyncError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    let active = true;

    trackerService
      .loadFromCloud(user.id)
      .then((cloudState) => {
        if (!active) return;
        setState(cloudState);
        setSyncStatus('synced');
        setSyncError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setSyncStatus('error');
        setSyncError(
          err instanceof Error ? err.message : 'Could not load cloud tracker.'
        );
      });

    return () => {
      active = false;
    };
  }, [user]);

  const runCloudWrite = useCallback(
    async (operation: () => Promise<void>) => {
      if (!user) return;
      setSyncStatus('saving');
      try {
        await operation();
        setSyncStatus('synced');
        setSyncError(null);
      } catch (err: unknown) {
        setSyncStatus('error');
        setSyncError(
          err instanceof Error ? err.message : 'Could not save to cloud.'
        );
      }
    },
    [user]
  );

  const setStartDate = useCallback(
    (start: string) => {
      if (!start) return;
      setState((prev) => {
        const next = { ...prev, start };
        trackerService.saveLocal(next);
        return next;
      });
      if (user) {
        void runCloudWrite(() =>
          trackerService.upsertProfile(user.id, { planStartDate: start })
        );
      }
    },
    [user, runCloudWrite]
  );

  const persistDayEntry = useCallback(
    (dateIso: string, entry: DayEntry) => {
      setState((prev) => {
        const next: TrackerState = {
          ...prev,
          days: {
            ...prev.days,
            [dateIso]: entry,
          },
        };
        trackerService.saveLocal(next);
        return next;
      });

      if (user) {
        void runCloudWrite(() =>
          trackerService.upsertDailyLog(user.id, dateIso, entry)
        );
      }
    },
    [user, runCloudWrite]
  );

  const setEnergyMode = useCallback(
    (dateIso: string, energy: EnergyMode) => {
      const current = getDayEntry(state, dateIso);
      persistDayEntry(dateIso, {
        ...current,
        energy,
      });
    },
    [state, persistDayEntry]
  );

  const toggleTask = useCallback(
    (dateIso: string, taskIndex: number) => {
      const current = getDayEntry(state, dateIso);
      const exists = current.checks.includes(taskIndex);
      const checks = exists
        ? current.checks.filter((i) => i !== taskIndex)
        : [...current.checks, taskIndex];

      persistDayEntry(dateIso, {
        ...current,
        checks,
      });
    },
    [state, persistDayEntry]
  );

  const saveDayNote = useCallback(
    (dateIso: string, note: string) => {
      const current = getDayEntry(state, dateIso);
      persistDayEntry(dateIso, {
        ...current,
        note,
      });
    },
    [state, persistDayEntry]
  );

  const clearDayChecks = useCallback(
    (dateIso: string) => {
      const current = getDayEntry(state, dateIso);
      persistDayEntry(dateIso, {
        ...current,
        checks: [],
      });
    },
    [state, persistDayEntry]
  );

  const updatePlanConfig = useCallback(
    (planConfig: PlanConfig) => {
      setState((prev) => {
        const next = { ...prev, planConfig };
        trackerService.saveLocal(next);
        return next;
      });
      if (user) {
        void runCloudWrite(() =>
          trackerService.upsertProfile(user.id, { planConfig })
        );
      }
    },
    [user, runCloudWrite]
  );

  const resetPlanConfig = useCallback(() => {
    const defaultConfig = createDefaultPlanConfig();
    setState((prev) => {
      const next = { ...prev, planConfig: defaultConfig };
      trackerService.saveLocal(next);
      return next;
    });
    if (user) {
      void runCloudWrite(() =>
        trackerService.upsertProfile(user.id, { planConfig: null })
      );
    }
  }, [user, runCloudWrite]);

  const updatePracticeTotals = useCallback(
    (dsaTotal: number, mockTotal: number) => {
      const safeDsa = Math.max(0, Math.round(dsaTotal));
      const safeMock = Math.max(0, Math.round(mockTotal));
      setState((prev) => {
        const next: TrackerState = {
          ...prev,
          pipeline: computePipelineFromApplications(
            prev.applicationsList,
            safeDsa,
            safeMock,
            prev.quickApplicationsList
          ),
        };
        trackerService.saveLocal(next);
        return next;
      });
      if (user) {
        void runCloudWrite(() =>
          trackerService.upsertProfile(user.id, {
            dsaTotal: safeDsa,
            mockTotal: safeMock,
          })
        );
      }
    },
    [user, runCloudWrite]
  );

  const addJobApplication = useCallback(
    async (input: Omit<JobApplication, 'id'>) => {
      if (!user) return;
      setSyncStatus('saving');
      try {
        const created = await trackerService.addJobApplication(user.id, input);
        setState((prev) => {
          const applicationsList = [created, ...prev.applicationsList];
          const next: TrackerState = {
            ...prev,
            applicationsList,
            pipeline: computePipelineFromApplications(
              applicationsList,
              prev.pipeline.dsaTotal,
              prev.pipeline.mockTotal,
              prev.quickApplicationsList
            ),
          };
          trackerService.saveLocal(next);
          return next;
        });
        setSyncStatus('synced');
        setSyncError(null);
      } catch (err: unknown) {
        setSyncStatus('error');
        setSyncError(
          err instanceof Error ? err.message : 'Could not add application.'
        );
      }
    },
    [user]
  );

  const updateJobApplication = useCallback(
    (id: string, patch: Partial<Omit<JobApplication, 'id'>>) => {
      setState((prev) => {
        const applicationsList = prev.applicationsList.map((item) =>
          item.id === id ? { ...item, ...patch } : item
        );
        const next: TrackerState = {
          ...prev,
          applicationsList,
          pipeline: computePipelineFromApplications(
            applicationsList,
            prev.pipeline.dsaTotal,
            prev.pipeline.mockTotal,
            prev.quickApplicationsList
          ),
        };
        trackerService.saveLocal(next);
        return next;
      });
      if (user) {
        void runCloudWrite(() =>
          trackerService.updateJobApplication(user.id, id, patch)
        );
      }
    },
    [user, runCloudWrite]
  );

  const deleteJobApplication = useCallback(
    (id: string) => {
      setState((prev) => {
        const applicationsList = prev.applicationsList.filter(
          (item) => item.id !== id
        );
        const next: TrackerState = {
          ...prev,
          applicationsList,
          pipeline: computePipelineFromApplications(
            applicationsList,
            prev.pipeline.dsaTotal,
            prev.pipeline.mockTotal,
            prev.quickApplicationsList
          ),
        };
        trackerService.saveLocal(next);
        return next;
      });
      if (user) {
        void runCloudWrite(() =>
          trackerService.deleteJobApplication(user.id, id)
        );
      }
    },
    [user, runCloudWrite]
  );

  const addQuickApplicationLog = useCallback(
    async (input: Omit<QuickApplicationLog, 'id'>) => {
      if (!user) return;
      setSyncStatus('saving');
      try {
        const created = await trackerService.addQuickApplicationLog(
          user.id,
          input
        );
        setState((prev) => {
          const quickApplicationsList = [created, ...prev.quickApplicationsList];
          const next: TrackerState = {
            ...prev,
            quickApplicationsList,
            pipeline: computePipelineFromApplications(
              prev.applicationsList,
              prev.pipeline.dsaTotal,
              prev.pipeline.mockTotal,
              quickApplicationsList
            ),
          };
          trackerService.saveLocal(next);
          return next;
        });
        setSyncStatus('synced');
        setSyncError(null);
      } catch (err: unknown) {
        setSyncStatus('error');
        setSyncError(
          err instanceof Error
            ? err.message
            : 'Could not log quick applications.'
        );
      }
    },
    [user]
  );

  const updateQuickApplicationCount = useCallback(
    (id: string, count: number) => {
      const safeCount = Math.max(1, Math.round(count));
      setState((prev) => {
        const quickApplicationsList = prev.quickApplicationsList.map((item) =>
          item.id === id ? { ...item, count: safeCount } : item
        );
        const next: TrackerState = {
          ...prev,
          quickApplicationsList,
          pipeline: computePipelineFromApplications(
            prev.applicationsList,
            prev.pipeline.dsaTotal,
            prev.pipeline.mockTotal,
            quickApplicationsList
          ),
        };
        trackerService.saveLocal(next);
        return next;
      });
      if (user) {
        void runCloudWrite(() =>
          trackerService.updateQuickApplicationCount(user.id, id, safeCount)
        );
      }
    },
    [user, runCloudWrite]
  );

  const deleteQuickApplicationLog = useCallback(
    (id: string) => {
      setState((prev) => {
        const quickApplicationsList = prev.quickApplicationsList.filter(
          (item) => item.id !== id
        );
        const next: TrackerState = {
          ...prev,
          quickApplicationsList,
          pipeline: computePipelineFromApplications(
            prev.applicationsList,
            prev.pipeline.dsaTotal,
            prev.pipeline.mockTotal,
            quickApplicationsList
          ),
        };
        trackerService.saveLocal(next);
        return next;
      });
      if (user) {
        void runCloudWrite(() =>
          trackerService.deleteQuickApplicationLog(user.id, id)
        );
      }
    },
    [user, runCloudWrite]
  );

  const saveWeeklyReview = useCallback(
    (weekNumber: number, review: WeekReview) => {
      const key = String(weekNumber);
      setState((prev) => {
        const next: TrackerState = {
          ...prev,
          weeks: {
            ...prev.weeks,
            [key]: review,
          },
        };
        trackerService.saveLocal(next);
        return next;
      });
      if (user) {
        void runCloudWrite(() =>
          trackerService.upsertWeeklyReview(user.id, weekNumber, review)
        );
      }
    },
    [user, runCloudWrite]
  );

  return {
    state,
    syncStatus,
    syncError,
    setStartDate,
    setEnergyMode,
    toggleTask,
    saveDayNote,
    clearDayChecks,
    updatePlanConfig,
    resetPlanConfig,
    updatePracticeTotals,
    addJobApplication,
    updateJobApplication,
    deleteJobApplication,
    addQuickApplicationLog,
    updateQuickApplicationCount,
    deleteQuickApplicationLog,
    saveWeeklyReview,
  };
}
