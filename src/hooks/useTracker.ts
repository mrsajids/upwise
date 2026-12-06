import { useCallback, useEffect, useState } from 'react';
import { trackerService } from '../services/trackerService';
import type {
  DayEntry,
  EnergyMode,
  PlanConfig,
  SyncStatus,
  TrackerState,
} from '../types/tracker';
import { createDefaultPlanConfig, getDayEntry } from '../utils/trackerMetrics';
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
        checks: [],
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

  return {
    state,
    syncStatus,
    syncError,
    setStartDate,
    setEnergyMode,
    toggleTask,
    updatePlanConfig,
    resetPlanConfig,
  };
}
