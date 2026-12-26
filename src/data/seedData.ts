import type { VerdantHabit, VerdantState } from '../types/verdant';

export const SEED_HABIT_IDS = {
  water: 'habit-drink-water',
  read: 'habit-read-book',
  jog: 'habit-jogging',
  meditate: 'habit-meditate',
  noSugar: 'habit-no-sugar',
} as const;

/**
 * Clean first-launch state for a brand-new user:
 * 5 starter habits ready to track, zero pre-checked items, 0/8 water,
 * 0-day streak, and completely empty history logs.
 */
export function createFreshState(): VerdantState {
  const nowIso = new Date().toISOString();

  const habits: VerdantHabit[] = [
    {
      id: SEED_HABIT_IDS.water,
      title: 'Drink Water',
      icon: 'water',
      category: 'Health',
      targetValue: 8,
      targetUnit: 'glasses',
      reminderTime: '09:00',
      isHydration: true,
      createdAt: nowIso,
    },
    {
      id: SEED_HABIT_IDS.read,
      title: 'Read Book',
      icon: 'book',
      category: 'Productivity',
      targetValue: 20,
      targetUnit: 'mins',
      reminderTime: '21:00',
      createdAt: nowIso,
    },
    {
      id: SEED_HABIT_IDS.jog,
      title: 'Jogging',
      icon: 'jog',
      category: 'Health',
      targetValue: 30,
      targetUnit: 'mins',
      reminderTime: '07:00',
      createdAt: nowIso,
    },
    {
      id: SEED_HABIT_IDS.meditate,
      title: 'Meditate',
      icon: 'meditate',
      category: 'Mind',
      targetValue: 10,
      targetUnit: 'mins',
      reminderTime: '07:45',
      createdAt: nowIso,
    },
    {
      id: SEED_HABIT_IDS.noSugar,
      title: 'No Sugar',
      icon: 'nutrition',
      category: 'Lifestyle',
      targetValue: 1,
      targetUnit: 'day',
      reminderTime: '12:00',
      createdAt: nowIso,
    },
  ];

  return {
    habits,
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
