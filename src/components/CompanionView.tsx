import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  BookOpen,
  Check,
  Droplets,
  Flame,
  Flower2,
  Footprints,
  Leaf,
  Shield,
  Sparkles,
} from 'lucide-react';
import type { DailyLog, VerdantHabit } from '../types/verdant';
import { CURATED_QUOTES } from '../theme/tokens';
import { formatDate } from '../utils/dateHelpers';
import RollingNumber from './RollingNumber';

interface CompanionViewProps {
  habits: VerdantHabit[];
  logsByDate: Record<string, DailyLog>;
  activeStreak: number;
  isTodayPerfect: boolean;
  todayStr: string;
}

const WEEK_INITIALS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export default function CompanionView({
  habits,
  logsByDate,
  activeStreak,
  isTodayPerfect,
  todayStr,
}: CompanionViewProps) {
  const [quoteIndex, setQuoteIndex] = useState(0);

  const cycleQuote = () => {
    setQuoteIndex((i) => (i + 1) % CURATED_QUOTES.length);
  };

  const currentQuote = CURATED_QUOTES[quoteIndex];

  // Current week Mon–Sun completion states for the Streak card
  const weekChecks = useMemo(() => {
    const now = new Date();
    now.setHours(12, 0, 0, 0);
    const jsDay = now.getDay();
    const mondayOffset = jsDay === 0 ? -6 : 1 - jsDay;
    const monday = new Date(now);
    monday.setDate(now.getDate() + mondayOffset);

    return WEEK_INITIALS.map((initial, idx) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + idx);
      const dStr = formatDate(d);
      const log = logsByDate[dStr];
      const doneCount = log ? log.completedIds.length : 0;
      const done = habits.length > 0 && doneCount >= Math.max(1, habits.length - 1) && dStr <= todayStr;
      const isToday = dStr === todayStr;
      return {
        initial,
        done: isToday ? isTodayPerfect : done,
        isToday,
      };
    });
  }, [logsByDate, habits.length, todayStr, isTodayPerfect]);

  // Dynamic Achievements computed from real state
  const achievements = useMemo(() => {
    const todayLog = logsByDate[todayStr] || { completedIds: [], waterCount: 0 };
    const waterHabit = habits.find((h) => h.isHydration);
    const waterPct = waterHabit
      ? Math.min(100, Math.round((todayLog.waterCount / Math.max(1, waterHabit.targetValue)) * 100))
      : 100;

    const countHabitLogs = (iconId: string) => {
      const target = habits.find((h) => h.icon === iconId);
      if (!target) return 0;
      return Object.values(logsByDate).filter((l) => l.completedIds.includes(target.id)).length;
    };

    const readingDays = countHabitLogs('book');
    const jogDays = countHabitLogs('jog');
    const meditateDays = countHabitLogs('meditate');

    return [
      {
        id: 'spark-7',
        title: '7-Day Spark',
        hint: 'Maintain a 7-day streak',
        progress: Math.min(100, Math.round((activeStreak / 7) * 100)),
        unlocked: activeStreak >= 7,
        icon: Leaf,
      },
      {
        id: 'hydration-hero',
        title: 'Hydration Hero',
        hint: waterPct >= 100 ? 'Daily water goal reached' : `${todayLog.waterCount}/${waterHabit?.targetValue || 8} glasses today`,
        progress: waterPct,
        unlocked: waterPct >= 100,
        icon: Droplets,
      },
      {
        id: 'bookworm',
        title: 'Bookworm',
        hint: `${readingDays} reading sessions logged`,
        progress: Math.min(100, Math.round((readingDays / 15) * 100)),
        unlocked: readingDays >= 15,
        icon: BookOpen,
      },
      {
        id: 'fortress-18',
        title: '18-Day Fortress',
        hint: activeStreak >= 18 ? 'Unbroken botanical rhythm' : `${activeStreak}/18 streak days`,
        progress: Math.min(100, Math.round((activeStreak / 18) * 100)),
        unlocked: activeStreak >= 18,
        icon: Award,
      },
      {
        id: 'early-runner',
        title: 'Early Runner',
        hint: `${jogDays}/20 jog sessions`,
        progress: Math.min(100, Math.round((jogDays / 20) * 100)),
        unlocked: jogDays >= 20,
        icon: Footprints,
      },
      {
        id: 'zen-mind',
        title: 'Zen Mind',
        hint: `${meditateDays}/25 mindful days`,
        progress: Math.min(100, Math.round((meditateDays / 25) * 100)),
        unlocked: meditateDays >= 25,
        icon: Flower2,
      },
    ];
  }, [habits, logsByDate, activeStreak, todayStr]);

  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  return (
    <div className="px-4 pt-4 sm:pt-2 space-y-3.5">
      {/* 1. Smoked-Forest Breathing Aura & Streak Card */}
      <section className="forest-glass specular-sheen rounded-[28px] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#F5F6F0]/65">
            CURRENT STREAK
          </span>
          <span
            className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold text-[#D6B872]"
            style={{
              backgroundColor: 'rgba(214, 184, 114, 0.14)',
              border: '1px solid rgba(214, 184, 114, 0.28)',
            }}
          >
            <Shield size={11} />
            Shield Active
          </span>
        </div>

        {/* Soft Breathing Organic Aura Orb */}
        <div className="flex flex-col items-center text-center pt-1">
          <div className="relative flex items-center justify-center h-20 w-20">
            <div
              className="aura-breathe absolute inset-0 rounded-full blur-md"
              style={{
                background:
                  'radial-gradient(circle, rgba(214, 184, 114, 0.45) 0%, rgba(155, 192, 131, 0.25) 55%, transparent 75%)',
              }}
            />
            <div
              className="relative h-16 w-16 rounded-full flex items-center justify-center"
              style={{
                background:
                  'radial-gradient(circle at 35% 30%, rgba(214, 184, 114, 0.34), rgba(111, 147, 95, 0.16))',
                border: '1px solid rgba(214, 184, 114, 0.38)',
              }}
            >
              <Flame size={28} className="text-[#D6B872] fill-[#D6B872]" />
            </div>
          </div>

          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-[40px] font-extrabold text-[#F5F6F0] leading-none tnum">
              <RollingNumber value={activeStreak} />
            </span>
            <span className="text-[16px] font-medium text-[#F5F6F0]/75">days</span>
          </div>

          <p className="mt-1.5 text-[12px] font-medium text-[#F5F6F0]/72">
            {isTodayPerfect
              ? 'All rituals complete today — steady momentum secured.'
              : activeStreak === 0
                ? "Complete today's rituals to start your streak."
                : `Complete today's rituals to reach ${activeStreak + 1} days.`}
          </p>
        </div>

        {/* Week Mini Check Row */}
        <div className="grid grid-cols-7 gap-2 pt-1">
          {weekChecks.map((d, idx) => (
            <div key={idx} className="flex flex-col items-center gap-1.5">
              <span className="text-[10px] font-semibold text-[#F5F6F0]/55">{d.initial}</span>
              <span
                className="h-7 w-7 rounded-full flex items-center justify-center transition-all"
                style={
                  d.done
                    ? {
                        backgroundColor: 'rgba(155, 192, 131, 0.92)',
                        color: '#1B3123',
                        boxShadow: '0 0 12px rgba(155, 192, 131, 0.35)',
                      }
                    : {
                        backgroundColor: 'rgba(255, 255, 255, 0.06)',
                        border: d.isToday
                          ? '1.5px solid rgba(214, 184, 114, 0.6)'
                          : '1px solid rgba(255, 255, 255, 0.16)',
                      }
                }
              >
                {d.done && <Check size={14} strokeWidth={2.8} />}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Personal Companion & Curated Quote Card */}
      <section className="mirror-glass rounded-[28px] p-4 space-y-3.5">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-[#4E6E52] flex items-center justify-center text-[#F5F6F0] shrink-0 shadow-sm">
            <Leaf size={18} />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#6E8072]">
              PERSONAL COMPANION
            </p>
            <h2 className="text-[16px] font-bold text-[#1B3123] leading-tight">
              Daily Reflection
            </h2>
          </div>
        </div>

        <p className="text-[12.5px] leading-relaxed text-[#435749]">
          {isTodayPerfect
            ? 'Your calm consistency is compounding. Every ritual is checked off today—take a breath and enjoy the evening.'
            : activeStreak === 0
              ? 'Welcome to Verdant. Check off your daily rituals to build quiet, lasting momentum one day at a time.'
              : 'Your daily routine is your superpower. Keeping hydration and reading steady lifts your weekly rhythm.'}
        </p>

        {/* Tap-to-Cycle Curated Quote Card */}
        <button
          type="button"
          onClick={cycleQuote}
          className="w-full text-left rounded-[20px] p-4 transition-colors cursor-pointer hover:bg-[#E7EFE0]/70"
          style={{
            backgroundColor: 'rgba(232, 239, 226, 0.68)',
            border: '1px solid rgba(255, 255, 255, 0.85)',
          }}
          aria-label="Cycle inspirational quote"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={quoteIndex}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.24 }}
            >
              <p className="font-serif-editorial text-[16px] leading-snug text-[#1B3123]">
                “{currentQuote.text}”
              </p>
              <p className="mt-2 text-[11.5px] font-bold text-[#6E8072]">
                — {currentQuote.author}
              </p>
            </motion.div>
          </AnimatePresence>
        </button>

        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={cycleQuote}
          className="w-full h-11 rounded-full bg-[#1B3123] text-[#F5F6F0] text-[13px] font-bold flex items-center justify-center gap-2 shadow-md cursor-pointer hover:bg-[#243E2D] transition-colors"
        >
          <Sparkles size={14} className="text-[#D6B872]" />
          Next Reflection Quote
        </motion.button>
      </section>

      {/* 3. Scenic Serenity Card */}
      <section className="mirror-glass relative rounded-[26px] overflow-hidden h-[138px] flex flex-col justify-between p-4">
        {/* Layered Sage Mountain / Horizon SVG Illustration */}
        <svg
          viewBox="0 0 360 140"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="serenitySky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ECEAD9" />
              <stop offset="100%" stopColor="#DCE6D0" />
            </linearGradient>
            <radialGradient id="serenitySun" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#F4E5BE" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#D6B872" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="360" height="140" fill="url(#serenitySky)" />
          <circle cx="290" cy="36" r="34" fill="url(#serenitySun)" className="horizon-shimmer" />
          <circle cx="290" cy="36" r="12" fill="#F8F2DE" opacity="0.92" />
          {/* Distant Mountain Ridge */}
          <path
            d="M0 98 Q 65 56, 130 82 T 260 72 T 360 88 L 360 140 L 0 140 Z"
            fill="#B7CFA4"
            opacity="0.72"
          />
          {/* Mid Ridge */}
          <path
            d="M0 112 Q 95 74, 185 102 T 360 92 L 360 140 L 0 140 Z"
            fill="#6F935F"
            opacity="0.78"
          />
          {/* Foreground Forest Silhouette */}
          <path
            d="M0 124 Q 110 100, 220 120 T 360 110 L 360 140 L 0 140 Z"
            fill="#1B3123"
            opacity="0.86"
          />
        </svg>

        <div className="relative z-10">
          <span className="inline-block rounded-full bg-white/65 backdrop-blur-sm px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#1B3123]">
            SERENITY
          </span>
        </div>

        <div className="relative z-10">
          <p className="font-serif-editorial text-[20px] font-semibold text-[#F5F6F0] drop-shadow-sm">
            Progress, not perfection.
          </p>
        </div>
      </section>

      {/* 4. Achievements Grid (2-Column) */}
      <section className="space-y-2.5 pb-1">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-[16px] font-extrabold text-[#1B3123]">Achievements</h2>
          <span className="text-[12px] font-bold text-[#6E8072] tnum">
            {unlockedCount} / {achievements.length} Unlocked
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {achievements.map((badge) => {
            const Icon = badge.icon;
            return (
              <div
                key={badge.id}
                className={`mirror-glass rounded-[22px] p-3.5 space-y-2.5 transition-all ${
                  badge.unlocked ? 'specular-sheen' : 'opacity-70'
                }`}
                style={
                  badge.unlocked
                    ? {
                        borderColor: 'rgba(214, 184, 114, 0.65)',
                      }
                    : undefined
                }
              >
                <div className="flex items-center justify-between">
                  <span
                    className="h-9 w-9 rounded-[12px] flex items-center justify-center"
                    style={
                      badge.unlocked
                        ? {
                            background: 'linear-gradient(135deg, rgba(214, 184, 114, 0.28), rgba(155, 192, 131, 0.28))',
                            color: '#1B3123',
                            border: '1px solid rgba(214, 184, 114, 0.45)',
                          }
                        : {
                            backgroundColor: 'rgba(27, 49, 35, 0.07)',
                            color: '#6E8072',
                          }
                    }
                  >
                    <Icon size={17} strokeWidth={2.1} />
                  </span>
                  <span
                    className={`text-[11px] font-bold tnum ${
                      badge.unlocked ? 'text-[#9E7B2F]' : 'text-[#6E8072]'
                    }`}
                  >
                    {badge.progress}%
                  </span>
                </div>

                <div>
                  <h3 className="text-[13px] font-bold text-[#1B3123] leading-tight">
                    {badge.title}
                  </h3>
                  <p className="mt-0.5 text-[10.5px] font-medium text-[#6E8072] line-clamp-1">
                    {badge.hint}
                  </p>
                </div>

                <div className="h-1.5 w-full rounded-full bg-[#1B3123]/8 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${badge.progress}%` }}
                    transition={{ type: 'spring', stiffness: 140, damping: 22 }}
                    className="h-full rounded-full"
                    style={{
                      background: badge.unlocked
                        ? 'linear-gradient(90deg, #D6B872 0%, #6F935F 100%)'
                        : '#9DA99F',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
