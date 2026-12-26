import type { VerdantState } from '../types/verdant';

/**
 * Clean first-launch state for a brand-new user:
 * zero pre-loaded habits, zero logs, 0-day streak.
 */
export function createFreshState(): VerdantState {
  return {
    habits: [],
    logsByDate: {},
    baseStreak: 0,
    goals: {
      waterGlasses: 8,
      readingMinutes: 20,
      joggingMinutes: 30,
    },
    settings: {
      glassFinish: 'mirror',
      morningReminder: true,
      eveningReminder: true,
      morningReminderTime: '08:00',
      eveningReminderTime: '20:30',
    },
  };
}
