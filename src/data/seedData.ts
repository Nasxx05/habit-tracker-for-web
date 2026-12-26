import type { DailyLog, VerdantHabit, VerdantState } from '../types/verdant';
import { formatDate } from '../utils/dateHelpers';

export const SEED_HABIT_IDS = {
  water: 'habit-drink-water',
  read: 'habit-read-book',
  jog: 'habit-jogging',
  meditate: 'habit-meditate',
  noSugar: 'habit-no-sugar',
} as const;

function daysAgoDateStr(daysAgo: number): string {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - daysAgo);
  return formatDate(d);
}

/**
 * Deterministic pseudo-random helper so initial demo charts & 10-week heatmap
 * look organic, balanced, and alive on every reset.
 */
function seededScore(index: number): number {
  const x = Math.sin(index * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function createSeedState(): VerdantState {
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

  const logsByDate: Record<string, DailyLog> = {};
  const allIds = habits.map((h) => h.id);

  // Populate 105 days of realistic history (covers 10-week heatmap + 3 selectable months)
  for (let daysAgo = 105; daysAgo >= 1; daysAgo--) {
    const dateStr = daysAgoDateStr(daysAgo);

    // Guarantee a rich, consistent 18-day streak leading right up to yesterday
    if (daysAgo <= 18) {
      const r = seededScore(daysAgo * 3 + 7);
      if (daysAgo <= 5 || r > 0.32) {
        logsByDate[dateStr] = {
          completedIds: [...allIds],
          waterCount: 8,
        };
      } else {
        // 4/5 strong streak day
        const subset = allIds.filter((_, idx) => idx !== (daysAgo % 4) + 1);
        logsByDate[dateStr] = {
          completedIds: subset,
          waterCount: subset.includes(SEED_HABIT_IDS.water) ? 8 : 6,
        };
      }
      continue;
    }

    // Earlier weeks: organic botanical cadence with higher consistency in recent weeks
    const recencyBoost = Math.max(0, 1 - daysAgo / 120) * 0.22;
    const base = seededScore(daysAgo * 7 + 11) + recencyBoost;
    let count = 0;
    if (base > 0.92) count = 5;
    else if (base > 0.68) count = 4;
    else if (base > 0.45) count = 3;
    else if (base > 0.26) count = 2;
    else if (base > 0.14) count = 1;
    else count = 0;

    // Give Drink Water & Read Book slightly higher historical consistency
    const ordered = [
      SEED_HABIT_IDS.water,
      SEED_HABIT_IDS.read,
      SEED_HABIT_IDS.jog,
      SEED_HABIT_IDS.meditate,
      SEED_HABIT_IDS.noSugar,
    ];
    const completedIds: string[] = [];
    for (let i = 0; i < count; i++) {
      const pick = ordered[(i + (daysAgo % 2 === 0 ? 0 : i === 2 ? 1 : 0)) % ordered.length];
      if (!completedIds.includes(pick)) completedIds.push(pick);
    }
    logsByDate[dateStr] = {
      completedIds,
      waterCount: completedIds.includes(SEED_HABIT_IDS.water) ? 8 : Math.min(7, Math.max(2, count * 2)),
    };
  }

  // Today: Drink Water at 7/8 (one tap from 100% & 19-day streak!), Read Book, Jogging, Meditate, No Sugar done
  const todayStr = daysAgoDateStr(0);
  logsByDate[todayStr] = {
    completedIds: [
      SEED_HABIT_IDS.read,
      SEED_HABIT_IDS.jog,
      SEED_HABIT_IDS.meditate,
      SEED_HABIT_IDS.noSugar,
    ],
    waterCount: 7,
  };

  return {
    habits,
    logsByDate,
    baseStreak: 18,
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
