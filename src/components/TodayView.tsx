import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronRight, Flame, Leaf, SlidersHorizontal } from 'lucide-react';
import type { DailyLog, HabitCategory, VerdantHabit } from '../types/verdant';
import { CATEGORIES } from '../theme/tokens';
import { formatDate, getGreeting } from '../utils/dateHelpers';
import HeroProgressCard from './HeroProgressCard';
import HydrationCard from './HydrationCard';
import HabitCard from './HabitCard';
import RollingNumber from './RollingNumber';

interface TodayViewProps {
  habits: VerdantHabit[];
  todayStr: string;
  activeStreak: number;
  streakJustIncremented: boolean;
  isTodayPerfect: boolean;
  getLogForDate: (dateStr: string) => DailyLog;
  onToggleHabit: (habitId: string, dateStr: string) => void;
  onAdjustWater: (dateStr: string, delta: number) => void;
  onDeleteHabit: (habitId: string) => void;
  onOpenCompanion: () => void;
}

const WEEKDAY_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function getCurrentWeekDates(): Array<{ label: string; dayNum: number; dateStr: string; isFuture: boolean }> {
  const now = new Date();
  now.setHours(12, 0, 0, 0);
  const todayStr = formatDate(now);
  const jsDay = now.getDay(); // 0=Sun, 1=Mon...
  const mondayOffset = jsDay === 0 ? -6 : 1 - jsDay;
  const monday = new Date(now);
  monday.setDate(now.getDate() + mondayOffset);

  return WEEKDAY_SHORT.map((label, idx) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + idx);
    const dateStr = formatDate(d);
    return {
      label,
      dayNum: d.getDate(),
      dateStr,
      isFuture: dateStr > todayStr,
    };
  });
}

export default function TodayView({
  habits,
  todayStr,
  activeStreak,
  streakJustIncremented,
  isTodayPerfect,
  getLogForDate,
  onToggleHabit,
  onAdjustWater,
  onDeleteHabit,
  onOpenCompanion,
}: TodayViewProps) {
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [selectedCategory, setSelectedCategory] = useState<'All' | HabitCategory>('All');
  const [editMode, setEditMode] = useState(false);

  const weekDays = useMemo(() => getCurrentWeekDates(), []);
  const greeting = useMemo(() => getGreeting(), []);

  const selectedDayMeta = weekDays.find((d) => d.dateStr === selectedDate);
  const isViewingToday = selectedDate === todayStr;

  const formattedTitleDate = useMemo(() => {
    const d = new Date(selectedDate + 'T12:00:00');
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  }, [selectedDate]);

  const activeLog = getLogForDate(selectedDate);
  const completedSet = useMemo(() => new Set(activeLog.completedIds), [activeLog.completedIds]);
  const completedCount = habits.filter((h) => completedSet.has(h.id)).length;

  const filteredHabits = useMemo(() => {
    if (selectedCategory === 'All') return habits;
    return habits.filter((h) => h.category === selectedCategory);
  }, [habits, selectedCategory]);

  // Dynamic real-time Companion Whisper micro-copy
  const whisperText = useMemo(() => {
    const todayLog = getLogForDate(todayStr);
    const waterHabit = habits.find((h) => h.isHydration);
    const waterLeft = waterHabit ? Math.max(0, waterHabit.targetValue - todayLog.waterCount) : 0;
    const doneToday = habits.filter((h) => todayLog.completedIds.includes(h.id)).length;
    const remaining = habits.length - doneToday;

    if (isTodayPerfect) {
      return activeStreak === 1
        ? 'Day 1 complete — your new streak has officially begun.'
        : `${activeStreak}-day streak protected—every daily ritual complete.`;
    }
    if (doneToday === 0 && todayLog.waterCount === 0) {
      return 'A fresh day awaits — tap your first ritual below to begin.';
    }
    if (remaining === 1 && waterHabit && waterLeft === 1 && !todayLog.completedIds.includes(waterHabit.id)) {
      return `One more glass of water to hit your hydration goal & reach ${activeStreak + 1}d.`;
    }
    if (remaining === 1) {
      return activeStreak === 0
        ? 'Just 1 ritual left to complete your first full day.'
        : `Just 1 ritual left to extend your ${activeStreak}-day streak.`;
    }
    if (waterHabit && waterLeft > 0 && todayLog.waterCount > 0 && !todayLog.completedIds.includes(waterHabit.id)) {
      return `${waterLeft} ${waterLeft === 1 ? 'glass' : 'glasses'} of water left to hit your hydration goal.`;
    }
    return `${doneToday} of ${habits.length} rituals complete — calm, steady momentum today.`;
  }, [habits, getLogForDate, todayStr, isTodayPerfect, activeStreak]);

  const heroLabel = isViewingToday
    ? "TODAY'S FOCUS"
    : `${(selectedDayMeta?.label || 'DAY').toUpperCase()} SNAPSHOT`;

  return (
    <div className="px-4 pt-4 sm:pt-2 space-y-3.5">
      {/* 1. Top Header Row */}
      <header className="flex items-center justify-between gap-2 pt-1">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="forest-glass h-10 w-10 rounded-[14px] flex items-center justify-center shrink-0">
            <Leaf size={18} className="text-[#9BC083]" strokeWidth={2.2} />
          </div>
          <div className="min-w-0">
            <p className="text-[11.5px] font-semibold text-[#6E8072] leading-tight">
              {greeting.text}
            </p>
            <h1 className="font-serif-editorial text-[21px] font-semibold text-[#1B3123] leading-tight truncate">
              {isViewingToday ? formattedTitleDate : `Viewing ${formattedTitleDate}`}
            </h1>
          </div>
        </div>

        {/* Glowing Smoked-Forest Streak Pill */}
        <motion.button
          type="button"
          onClick={onOpenCompanion}
          animate={
            streakJustIncremented
              ? {
                  scale: [1, 1.14, 1],
                  boxShadow: [
                    '0 0 0 0 rgba(214, 184, 114, 0.55)',
                    '0 0 0 12px rgba(214, 184, 114, 0)',
                  ],
                }
              : { scale: 1 }
          }
          transition={{ duration: 0.75, ease: 'easeOut' }}
          className="forest-glass h-10 px-3.5 rounded-full flex items-center gap-1.5 shrink-0 cursor-pointer"
          style={{
            boxShadow: isTodayPerfect
              ? '0 0 0 1.5px rgba(214, 184, 114, 0.55), 0 10px 24px -8px rgba(27, 49, 35, 0.45)'
              : undefined,
          }}
          aria-label={`Current streak ${activeStreak} days`}
        >
          <Flame
            size={15}
            className="text-[#D6B872] fill-[#D6B872]"
            strokeWidth={2}
          />
          <span className="text-[13.5px] font-bold text-[#F5F6F0] tnum flex items-baseline">
            <RollingNumber value={activeStreak} />
            <span>d</span>
          </span>
        </motion.button>
      </header>

      {/* 2. Interactive Weekly Date Strip (Mon–Sun) */}
      <section aria-label="Weekly date selector" className="grid grid-cols-7 gap-1.5">
        {weekDays.map((day) => {
          const isSelected = day.dateStr === selectedDate;
          const log = getLogForDate(day.dateStr);
          const count = habits.filter((h) => log.completedIds.includes(h.id)).length;
          const hasProgress = count > 0;
          const isFull = habits.length > 0 && count === habits.length;

          return (
            <motion.button
              key={day.dateStr}
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => setSelectedDate(day.dateStr)}
              className={`relative rounded-[18px] py-2 flex flex-col items-center justify-center transition-all cursor-pointer ${
                isSelected ? 'forest-glass text-[#F5F6F0]' : 'mirror-glass text-[#1B3123]'
              } ${day.isFuture && !isSelected ? 'opacity-65' : ''}`}
            >
              <span
                className={`text-[10px] font-semibold ${
                  isSelected ? 'text-[#F5F6F0]/72' : 'text-[#6E8072]'
                }`}
              >
                {day.label}
              </span>
              <span className="mt-0.5 text-[13.5px] font-bold tnum leading-none">
                {day.dayNum}
              </span>
              <span
                className="mt-1.5 h-1.5 w-1.5 rounded-full transition-opacity"
                style={{
                  opacity: hasProgress ? 1 : 0.16,
                  backgroundColor: isFull
                    ? '#D6B872'
                    : isSelected
                      ? '#9BC083'
                      : '#6F935F',
                }}
              />
            </motion.button>
          );
        })}
      </section>

      {/* 3. Hero Mirror Progress Card */}
      <HeroProgressCard habits={habits} dayLog={activeLog} label={heroLabel} />

      {/* 4. Companion Whisper Pill */}
      <motion.button
        type="button"
        onClick={onOpenCompanion}
        whileTap={{ scale: 0.985 }}
        className="mirror-glass w-full rounded-[20px] px-3.5 py-2.5 flex items-center gap-3 text-left cursor-pointer"
      >
        <span className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#1B3123]">
          <span className="aura-breathe absolute inset-0 rounded-full bg-[#9BC083]/35" />
          <span className="relative h-2.5 w-2.5 rounded-full bg-[#D6B872]" />
        </span>

        <AnimatePresence mode="wait">
          <motion.p
            key={whisperText}
            initial={{ opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -3 }}
            transition={{ duration: 0.2 }}
            className="flex-1 text-[12px] font-semibold text-[#1B3123] leading-snug line-clamp-2"
          >
            {whisperText}
          </motion.p>
        </AnimatePresence>

        <ChevronRight size={15} className="text-[#6E8072] shrink-0" />
      </motion.button>

      {/* 5. Curved Sage-Glass "Today's Habits" Sheet */}
      <section
        className="sage-glass-sheet rounded-t-[32px] rounded-b-[26px] p-4 space-y-3"
        aria-label="Daily habits"
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-[16px] font-extrabold tracking-tight text-[#1B3123]">
              {isViewingToday ? "Today's Habits" : `${selectedDayMeta?.label || 'Day'}'s Habits`}
            </h2>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="mirror-glass-strong rounded-full px-2.5 py-1 text-[11px] font-bold text-[#435749] tnum">
              {completedCount}/{habits.length} done
            </span>
            <button
              type="button"
              onClick={() => setEditMode((v) => !v)}
              className={`rounded-full px-2.5 py-1 text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer ${
                editMode
                  ? 'bg-[#1B3123] text-[#F5F6F0]'
                  : 'mirror-glass-strong text-[#435749] hover:text-[#1B3123]'
              }`}
            >
              <SlidersHorizontal size={11} />
              {editMode ? 'Done' : 'Edit'}
            </button>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {(['All', ...CATEGORIES] as const).map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-[11.5px] font-bold whitespace-nowrap transition-all cursor-pointer ${
                  active
                    ? 'bg-[#1B3123] text-[#F5F6F0] shadow-sm'
                    : 'bg-white/70 text-[#435749] border border-white/80 hover:bg-white/90'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Interactive Habit List */}
        <div className="space-y-2.5">
          <AnimatePresence initial={false}>
            {filteredHabits.map((habit) =>
              habit.isHydration ? (
                <HydrationCard
                  key={habit.id}
                  habit={habit}
                  waterCount={activeLog.waterCount}
                  isCompleted={completedSet.has(habit.id)}
                  editMode={editMode}
                  onIncrement={() => onAdjustWater(selectedDate, 1)}
                  onDecrement={() => onAdjustWater(selectedDate, -1)}
                  onToggleComplete={() => onToggleHabit(habit.id, selectedDate)}
                  onDelete={() => onDeleteHabit(habit.id)}
                />
              ) : (
                <HabitCard
                  key={habit.id}
                  habit={habit}
                  isCompleted={completedSet.has(habit.id)}
                  editMode={editMode}
                  onToggle={() => onToggleHabit(habit.id, selectedDate)}
                  onDelete={() => onDeleteHabit(habit.id)}
                />
              )
            )}
          </AnimatePresence>

          {filteredHabits.length === 0 && (
            <div className="mirror-glass rounded-[22px] p-6 text-center">
              <p className="text-[13px] font-semibold text-[#435749]">
                No habits in {selectedCategory} yet.
              </p>
              <p className="mt-1 text-[11.5px] text-[#6E8072]">
                Tap the + button below to add a new ritual.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
