import { motion } from 'framer-motion';
import type { DailyLog, VerdantHabit } from '../types/verdant';
import { ICON_META_MAP } from '../theme/tokens';
import HabitIcon from './HabitIcon';
import RollingNumber from './RollingNumber';

interface HeroProgressCardProps {
  habits: VerdantHabit[];
  dayLog: DailyLog;
  label: string;
}

export default function HeroProgressCard({ habits, dayLog, label }: HeroProgressCardProps) {
  const total = habits.length;
  const completedSet = new Set(dayLog.completedIds);
  const doneCount = habits.filter((h) => completedSet.has(h.id)).length;
  const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;

  const focusHabits = habits.slice(0, 3);

  const size = 104;
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (pct / 100) * circumference;

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="mirror-glass specular-sheen rounded-[28px] p-4 flex items-center justify-between gap-3"
    >
      {/* Left Column: Focus Habits or Fresh Empty Prompt */}
      <div className="min-w-0 flex-1 space-y-2.5">
        <div className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-[#6F935F]" />
          <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#6E8072]">
            {label}
          </span>
        </div>

        {focusHabits.length > 0 ? (
          <div className="space-y-2">
            {focusHabits.map((habit) => {
              const isDone = completedSet.has(habit.id);
              const meta = ICON_META_MAP[habit.icon] || ICON_META_MAP.nutrition;
              const statusText = habit.isHydration
                ? `${dayLog.waterCount}/${habit.targetValue} gl`
                : isDone
                  ? 'Done'
                  : 'Pending';

              return (
                <div key={habit.id} className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="h-6 w-6 rounded-lg flex items-center justify-center shrink-0"
                      style={{ backgroundColor: meta.bg, color: meta.tint }}
                    >
                      <HabitIcon id={habit.icon} size={13} strokeWidth={2.2} />
                    </span>
                    <span
                      className={`text-[12.5px] font-semibold truncate transition-colors ${
                        isDone
                          ? 'text-[#435749] line-through decoration-[#6F935F]/55'
                          : 'text-[#1B3123]'
                      }`}
                    >
                      {habit.title}
                    </span>
                  </div>
                  <span
                    className={`text-[11px] font-semibold shrink-0 tnum ${
                      isDone
                        ? 'text-[#6F935F]'
                        : habit.isHydration
                          ? 'text-[#3D8FB3]'
                          : 'text-[#6E8072]'
                    }`}
                  >
                    {statusText}
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-1 pr-1">
            <p className="text-[13.5px] font-bold text-[#1B3123] leading-snug">
              Start your routine
            </p>
            <p className="text-[11.5px] font-medium text-[#6E8072] leading-relaxed">
              Tap the + button below to add your first daily habit.
            </p>
          </div>
        )}
      </div>

      {/* Right Column: Multi-Tone Animated SVG Progress Ring */}
      <div
        className="relative shrink-0 flex items-center justify-center"
        style={{ width: size, height: size }}
      >
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
          <defs>
            <linearGradient id="verdantRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#D6B872" />
              <stop offset="52%" stopColor="#6F935F" />
              <stop offset="100%" stopColor="#1B3123" />
            </linearGradient>
          </defs>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(27, 49, 35, 0.08)"
            strokeWidth={strokeWidth}
          />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="url(#verdantRingGrad)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={false}
            animate={{ strokeDashoffset: dashOffset }}
            transition={{ type: 'spring', stiffness: 120, damping: 20 }}
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <div className="text-[20px] font-extrabold text-[#1B3123] leading-none flex items-baseline tnum">
            <RollingNumber value={pct} />
            <span className="text-[12px] font-bold ml-0.5">%</span>
          </div>
          <span className="mt-1 text-[10.5px] font-semibold text-[#6E8072] tnum">
            {doneCount}/{total} done
          </span>
        </div>
      </div>
    </motion.section>
  );
}
