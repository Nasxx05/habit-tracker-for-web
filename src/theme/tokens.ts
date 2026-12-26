import type { HabitCategory, HabitIconId } from '../types/verdant';

export const VERDANT_COLORS = {
  canvas: '#F3F2EA',
  orbSage: '#B7CFA4',
  orbMist: '#E3E9D8',
  orbChampagne: '#E8DFC5',
  sage: '#6F935F',
  leafGlow: '#9BC083',
  deepForest: '#1B3123',
  champagneGold: '#D6B872',
  hydrationBlue: '#5FA8C8',
  offWhite: '#F5F6F0',
} as const;

export const CATEGORIES: HabitCategory[] = ['Health', 'Mind', 'Productivity', 'Lifestyle'];

export const CATEGORY_META: Record<
  HabitCategory,
  { accent: string; softBg: string; description: string }
> = {
  Health: {
    accent: '#5FA8C8',
    softBg: 'rgba(95, 168, 200, 0.14)',
    description: 'Body, movement & hydration',
  },
  Mind: {
    accent: '#6F935F',
    softBg: 'rgba(111, 147, 95, 0.15)',
    description: 'Calm, presence & clarity',
  },
  Productivity: {
    accent: '#C69F4E',
    softBg: 'rgba(214, 184, 114, 0.18)',
    description: 'Learning & deep focus',
  },
  Lifestyle: {
    accent: '#4F775A',
    softBg: 'rgba(27, 49, 35, 0.10)',
    description: 'Nourishment & daily rhythm',
  },
};

export interface ActivityIconMeta {
  id: HabitIconId;
  label: string;
  tint: string;
  bg: string;
  defaultUnit: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
}

export const ACTIVITY_ICONS: ActivityIconMeta[] = [
  {
    id: 'water',
    label: 'Water',
    tint: '#3D8FB3',
    bg: 'rgba(95, 168, 200, 0.16)',
    defaultUnit: 'glasses',
    min: 2,
    max: 14,
    step: 1,
    defaultValue: 8,
  },
  {
    id: 'book',
    label: 'Reading',
    tint: '#B28735',
    bg: 'rgba(214, 184, 114, 0.20)',
    defaultUnit: 'mins',
    min: 5,
    max: 90,
    step: 5,
    defaultValue: 20,
  },
  {
    id: 'jog',
    label: 'Jogging',
    tint: '#3C8259',
    bg: 'rgba(111, 147, 95, 0.18)',
    defaultUnit: 'mins',
    min: 10,
    max: 90,
    step: 5,
    defaultValue: 30,
  },
  {
    id: 'dumbbell',
    label: 'Strength',
    tint: '#3C5A46',
    bg: 'rgba(27, 49, 35, 0.11)',
    defaultUnit: 'mins',
    min: 10,
    max: 90,
    step: 5,
    defaultValue: 25,
  },
  {
    id: 'meditate',
    label: 'Meditate',
    tint: '#6F935F',
    bg: 'rgba(155, 192, 131, 0.22)',
    defaultUnit: 'mins',
    min: 5,
    max: 60,
    step: 5,
    defaultValue: 10,
  },
  {
    id: 'sleep',
    label: 'Sleep',
    tint: '#5B7394',
    bg: 'rgba(91, 115, 148, 0.15)',
    defaultUnit: 'hrs',
    min: 5,
    max: 10,
    step: 1,
    defaultValue: 8,
  },
  {
    id: 'nutrition',
    label: 'Nutrition',
    tint: '#5D874B',
    bg: 'rgba(111, 147, 95, 0.18)',
    defaultUnit: 'meals',
    min: 1,
    max: 5,
    step: 1,
    defaultValue: 3,
  },
  {
    id: 'journal',
    label: 'Journal',
    tint: '#9E7B42',
    bg: 'rgba(214, 184, 114, 0.18)',
    defaultUnit: 'mins',
    min: 5,
    max: 45,
    step: 5,
    defaultValue: 10,
  },
];

export const ICON_META_MAP: Record<HabitIconId, ActivityIconMeta> = Object.fromEntries(
  ACTIVITY_ICONS.map((item) => [item.id, item])
) as Record<HabitIconId, ActivityIconMeta>;

export interface CuratedQuote {
  text: string;
  author: string;
}

export const CURATED_QUOTES: CuratedQuote[] = [
  {
    text: 'We are what we repeatedly do. Excellence, then, is not an act, but a habit.',
    author: 'Aristotle',
  },
  {
    text: 'Small daily improvements over time lead to quiet, extraordinary results.',
    author: 'Robin Sharma',
  },
  {
    text: 'You do not rise to the level of your goals. You fall to the level of your systems.',
    author: 'James Clear',
  },
  {
    text: 'Nature does not hurry, yet everything is accomplished.',
    author: 'Lao Tzu',
  },
  {
    text: 'How we spend our days is, of course, how we spend our lives.',
    author: 'Annie Dillard',
  },
  {
    text: 'Consistency is gentler than intensity—and infinitely more powerful.',
    author: 'Verdant Journal',
  },
];

export function formatTargetLabel(value: number, unit: string): string {
  if (unit === 'day') return 'All day';
  if (unit === 'mins') return `${value} mins`;
  if (unit === 'glasses') return `${value} glasses`;
  if (unit === 'hrs') return `${value} hrs`;
  return `${value} ${unit}`;
}
