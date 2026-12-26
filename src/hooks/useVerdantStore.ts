import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type {
  DailyLog,
  GlassFinish,
  NewHabitInput,
  VerdantGoals,
  VerdantHabit,
  VerdantSettings,
  VerdantState,
} from '../types/verdant';
import { createFreshState, SEED_HABIT_IDS } from '../data/seedData';
import { formatDate, getToday } from '../utils/dateHelpers';
import { playChime } from '../utils/gamification';
import {
  downloadVerdantState,
  uploadVerdantState,
  type SyncStatus,
} from '../lib/verdantSync';

const LEGACY_DEMO_STORAGE_KEY = 'verdant_habit_state_v1';
const STORAGE_KEY = 'verdant_habit_state_v2';

function loadInitialState(): VerdantState {
  try {
    // Clear any prior demo-seeded storage so users start completely fresh
    if (localStorage.getItem(LEGACY_DEMO_STORAGE_KEY)) {
      localStorage.removeItem(LEGACY_DEMO_STORAGE_KEY);
    }
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createFreshState();
    const parsed = JSON.parse(raw) as Partial<VerdantState>;
    if (!parsed || !Array.isArray(parsed.habits)) {
      return createFreshState();
    }
    const fresh = createFreshState();
    return {
      habits: parsed.habits,
      logsByDate:
        parsed.logsByDate && typeof parsed.logsByDate === 'object' ? parsed.logsByDate : {},
      baseStreak: typeof parsed.baseStreak === 'number' ? parsed.baseStreak : 0,
      goals: { ...fresh.goals, ...(parsed.goals || {}) },
      settings: { ...fresh.settings, ...(parsed.settings || {}) },
    };
  } catch {
    return createFreshState();
  }
}

/**
 * Computes real consecutive-day streak where all active habits were completed.
 */
function calculateRealStreak(
  habits: VerdantHabit[],
  logsByDate: Record<string, DailyLog>,
  todayStr: string
): number {
  if (habits.length === 0) return 0;
  const validIds = new Set(habits.map((h) => h.id));

  const isDayComplete = (dateStr: string) => {
    const log = logsByDate[dateStr];
    if (!log) return false;
    const count = log.completedIds.filter((id) => validIds.has(id)).length;
    return count === habits.length;
  };

  const cursor = new Date(todayStr + 'T12:00:00');
  if (!isDayComplete(todayStr)) {
    cursor.setDate(cursor.getDate() - 1);
  }

  let streak = 0;
  while (isDayComplete(formatDate(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export interface ToastNotice {
  id: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function useVerdantStore(syncUserId?: string | null) {
  const [state, setState] = useState<VerdantState>(loadInitialState);
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const [streakJustIncremented, setStreakJustIncremented] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');

  // Persist immediately to localStorage (always active offline-first)
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  // Apply glass finish CSS custom property mode to document root
  useEffect(() => {
    document.documentElement.setAttribute('data-glass-finish', state.settings.glassFinish);
  }, [state.settings.glassFinish]);

  // Optional Supabase cloud sync when signed in & active
  const hasDownloadedRef = useRef<string | null>(null);
  const syncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stateRef = useRef(state);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    if (!syncUserId) {
      hasDownloadedRef.current = null;
      return;
    }
    if (hasDownloadedRef.current === syncUserId) return;
    hasDownloadedRef.current = syncUserId;

    let cancelled = false;
    downloadVerdantState(syncUserId).then(async (cloud) => {
      if (cancelled) return;
      if (cloud) {
        setState(cloud);
        setSyncStatus('synced');
      } else {
        const ok = await uploadVerdantState(syncUserId, stateRef.current);
        if (!cancelled) setSyncStatus(ok ? 'synced' : 'offline');
      }
    });

    return () => {
      cancelled = true;
    };
  }, [syncUserId]);

  useEffect(() => {
    if (!syncUserId || hasDownloadedRef.current !== syncUserId) return;
    if (syncTimerRef.current) clearTimeout(syncTimerRef.current);

    syncTimerRef.current = setTimeout(async () => {
      setSyncStatus('syncing');
      const ok = await uploadVerdantState(syncUserId, state);
      setSyncStatus(ok ? 'synced' : 'offline');
    }, 1500);

    return () => {
      if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    };
  }, [syncUserId, state]);

  const showToast = useCallback((message: string, actionLabel?: string, onAction?: () => void) => {
    const id = uuidv4();
    setToast({ id, message, actionLabel, onAction });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3600);
    return () => clearTimeout(timer);
  }, [toast]);

  const todayStr = getToday();

  const getLogForDate = useCallback(
    (dateStr: string): DailyLog => {
      return state.logsByDate[dateStr] || { completedIds: [], waterCount: 0 };
    },
    [state.logsByDate]
  );

  const todayLog = getLogForDate(todayStr);

  const todayCompletedCount = useMemo(() => {
    const validIds = new Set(state.habits.map((h) => h.id));
    return todayLog.completedIds.filter((id) => validIds.has(id)).length;
  }, [state.habits, todayLog.completedIds]);

  const isTodayPerfect = state.habits.length > 0 && todayCompletedCount === state.habits.length;

  const activeStreak = useMemo(
    () => calculateRealStreak(state.habits, state.logsByDate, todayStr),
    [state.habits, state.logsByDate, todayStr]
  );

  const triggerPerfectCheck = useCallback(
    (nextCompletedCount: number, totalCount: number, wasAlreadyPerfect: boolean, dateStr: string) => {
      if (dateStr === todayStr && totalCount > 0 && nextCompletedCount === totalCount && !wasAlreadyPerfect) {
        setStreakJustIncremented(true);
        playChime('levelup');
        setTimeout(() => setStreakJustIncremented(false), 1800);
      }
    },
    [todayStr]
  );

  const toggleHabitOnDate = useCallback(
    (habitId: string, dateStr: string) => {
      const targetHabit = state.habits.find((h) => h.id === habitId);
      if (!targetHabit) return;

      const wasPerfect = isTodayPerfect;
      let didComplete = false;
      let nextCompletedTodayCount = todayCompletedCount;

      setState((prev) => {
        const currentLog = prev.logsByDate[dateStr] || { completedIds: [], waterCount: 0 };
        const alreadyDone = currentLog.completedIds.includes(habitId);
        const nextCompletedIds = alreadyDone
          ? currentLog.completedIds.filter((id) => id !== habitId)
          : [...currentLog.completedIds, habitId];

        didComplete = !alreadyDone;

        let nextWater = currentLog.waterCount;
        if (targetHabit.isHydration) {
          nextWater = alreadyDone ? 0 : targetHabit.targetValue;
        }

        if (dateStr === todayStr) {
          const validIds = new Set(prev.habits.map((h) => h.id));
          nextCompletedTodayCount = nextCompletedIds.filter((id) => validIds.has(id)).length;
        }

        return {
          ...prev,
          logsByDate: {
            ...prev.logsByDate,
            [dateStr]: {
              completedIds: nextCompletedIds,
              waterCount: nextWater,
            },
          },
        };
      });

      if (didComplete) {
        playChime('complete');
        triggerPerfectCheck(nextCompletedTodayCount, state.habits.length, wasPerfect, dateStr);
      }
    },
    [state.habits, isTodayPerfect, todayCompletedCount, todayStr, triggerPerfectCheck]
  );

  const adjustWaterOnDate = useCallback(
    (dateStr: string, delta: number) => {
      const hydrationHabit = state.habits.find((h) => h.isHydration);
      if (!hydrationHabit) return;

      const wasPerfect = isTodayPerfect;
      const target = Math.max(1, hydrationHabit.targetValue);
      let completedNow = false;
      let nextCompletedTodayCount = todayCompletedCount;

      setState((prev) => {
        const currentLog = prev.logsByDate[dateStr] || { completedIds: [], waterCount: 0 };
        const nextWater = Math.max(0, Math.min(target + 4, currentLog.waterCount + delta));
        const wasDone = currentLog.completedIds.includes(hydrationHabit.id);
        const isNowDone = nextWater >= target;

        let nextCompletedIds = currentLog.completedIds;
        if (isNowDone && !wasDone) {
          nextCompletedIds = [...currentLog.completedIds, hydrationHabit.id];
          completedNow = true;
        } else if (!isNowDone && wasDone) {
          nextCompletedIds = currentLog.completedIds.filter((id) => id !== hydrationHabit.id);
        }

        if (dateStr === todayStr) {
          const validIds = new Set(prev.habits.map((h) => h.id));
          nextCompletedTodayCount = nextCompletedIds.filter((id) => validIds.has(id)).length;
        }

        return {
          ...prev,
          logsByDate: {
            ...prev.logsByDate,
            [dateStr]: {
              completedIds: nextCompletedIds,
              waterCount: nextWater,
            },
          },
        };
      });

      if (completedNow) {
        playChime('complete');
        triggerPerfectCheck(nextCompletedTodayCount, state.habits.length, wasPerfect, dateStr);
      }
    },
    [state.habits, isTodayPerfect, todayCompletedCount, todayStr, triggerPerfectCheck]
  );

  const addHabit = useCallback(
    (input: NewHabitInput) => {
      const trimmed = input.title.trim();
      if (!trimmed) return;

      const newHabit: VerdantHabit = {
        id: `habit-${uuidv4().slice(0, 8)}`,
        title: trimmed,
        icon: input.icon,
        category: input.category,
        targetValue: input.targetValue,
        targetUnit: input.targetUnit,
        reminderTime: input.reminderTime || '08:00',
        isHydration: input.icon === 'water' && !state.habits.some((h) => h.isHydration),
        createdAt: new Date().toISOString(),
      };

      setState((prev) => ({
        ...prev,
        habits: [...prev.habits, newHabit],
      }));
      playChime('complete');
      showToast(`Added "${trimmed}" to your daily rituals`);
    },
    [state.habits, showToast]
  );

  const deleteHabit = useCallback(
    (habitId: string) => {
      const removed = state.habits.find((h) => h.id === habitId);
      if (!removed) return;

      setState((prev) => ({
        ...prev,
        habits: prev.habits.filter((h) => h.id !== habitId),
      }));

      showToast(`Removed "${removed.title}"`, 'Undo', () => {
        setState((prev) => ({
          ...prev,
          habits: [...prev.habits, removed],
        }));
      });
    },
    [state.habits, showToast]
  );

  const updateGoal = useCallback((key: keyof VerdantGoals, nextValue: number) => {
    setState((prev) => {
      const clamped =
        key === 'waterGlasses'
          ? Math.max(2, Math.min(16, nextValue))
          : Math.max(5, Math.min(120, nextValue));

      const nextGoals: VerdantGoals = {
        ...prev.goals,
        [key]: clamped,
      };

      const updatedHabits = prev.habits.map((h) => {
        if (key === 'waterGlasses' && (h.isHydration || h.id === SEED_HABIT_IDS.water)) {
          return { ...h, targetValue: clamped };
        }
        if (key === 'readingMinutes' && (h.id === SEED_HABIT_IDS.read || h.icon === 'book')) {
          return { ...h, targetValue: clamped };
        }
        if (key === 'joggingMinutes' && (h.id === SEED_HABIT_IDS.jog || h.icon === 'jog')) {
          return { ...h, targetValue: clamped };
        }
        return h;
      });

      const todayEntry = prev.logsByDate[getToday()] || { completedIds: [], waterCount: 0 };
      const hydrationHabit = updatedHabits.find((h) => h.isHydration || h.id === SEED_HABIT_IDS.water);
      let nextLogs = prev.logsByDate;

      if (key === 'waterGlasses' && hydrationHabit) {
        const shouldBeDone = todayEntry.waterCount >= clamped;
        const hasId = todayEntry.completedIds.includes(hydrationHabit.id);
        if (shouldBeDone !== hasId) {
          nextLogs = {
            ...prev.logsByDate,
            [getToday()]: {
              ...todayEntry,
              completedIds: shouldBeDone
                ? [...todayEntry.completedIds, hydrationHabit.id]
                : todayEntry.completedIds.filter((id) => id !== hydrationHabit.id),
            },
          };
        }
      }

      return {
        ...prev,
        goals: nextGoals,
        habits: updatedHabits,
        logsByDate: nextLogs,
      };
    });
  }, []);

  const setGlassFinish = useCallback((finish: GlassFinish) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        glassFinish: finish,
      },
    }));
  }, []);

  const updateSettings = useCallback((updates: Partial<VerdantSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...updates,
      },
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = createFreshState();
    setState(fresh);
    showToast('All progress reset to a fresh start');
  }, [showToast]);

  return {
    state,
    habits: state.habits,
    logsByDate: state.logsByDate,
    goals: state.goals,
    settings: state.settings,
    todayStr,
    todayLog,
    todayCompletedCount,
    isTodayPerfect,
    activeStreak,
    streakJustIncremented,
    syncStatus,
    toast,
    dismissToast: () => setToast(null),
    getLogForDate,
    toggleHabitOnDate,
    adjustWaterOnDate,
    addHabit,
    deleteHabit,
    updateGoal,
    setGlassFinish,
    updateSettings,
    resetDemoData,
  };
}
