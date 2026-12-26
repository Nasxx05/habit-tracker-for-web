export type VerdantTab = 'today' | 'insights' | 'companion' | 'goals';

export type HabitCategory = 'Health' | 'Mind' | 'Productivity' | 'Lifestyle';

export type HabitIconId =
  | 'water'
  | 'book'
  | 'jog'
  | 'dumbbell'
  | 'meditate'
  | 'sleep'
  | 'nutrition'
  | 'journal';

export type GlassFinish = 'mirror' | 'matte';

export interface VerdantHabit {
  id: string;
  title: string;
  icon: HabitIconId;
  category: HabitCategory;
  targetValue: number;
  targetUnit: string; // e.g., 'glasses', 'mins', 'pages', 'day'
  reminderTime: string; // e.g., '08:00'
  isHydration?: boolean;
  createdAt: string;
}

/**
 * Daily log entry for a single date (YYYY-MM-DD)
 */
export interface DailyLog {
  completedIds: string[];
  waterCount: number; // glasses logged on this date
}

export interface VerdantGoals {
  waterGlasses: number;
  readingMinutes: number;
  joggingMinutes: number;
}

export interface VerdantSettings {
  glassFinish: GlassFinish;
  morningReminder: boolean;
  eveningReminder: boolean;
  morningReminderTime: string;
  eveningReminderTime: string;
}

export interface VerdantState {
  habits: VerdantHabit[];
  logsByDate: Record<string, DailyLog>;
  baseStreak: number; // streak count leading into today (18 by default; becomes 19 when today is 100%)
  goals: VerdantGoals;
  settings: VerdantSettings;
}

export interface NewHabitInput {
  title: string;
  icon: HabitIconId;
  category: HabitCategory;
  targetValue: number;
  targetUnit: string;
  reminderTime: string;
}
