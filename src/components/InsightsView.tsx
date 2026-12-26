import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, Trophy } from 'lucide-react';
import type { DailyLog, HabitCategory, VerdantHabit } from '../types/verdant';
import { CATEGORIES, CATEGORY_META, ICON_META_MAP } from '../theme/tokens';
import { formatDate } from '../utils/dateHelpers';
import HabitIcon from './HabitIcon';

interface InsightsViewProps {
  habits: VerdantHabit[];
  logsByDate: Record<string, DailyLog>;
}

interface MonthOption {
  key: string;
  label: string;
  year: number;
  month: number; // 0-indexed
}

function getRecentMonths(): MonthOption[] {
  const now = new Date();
  const list: MonthOption[] = [];
  for (let offset = 0; offset < 3; offset++) {
    const d = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    const label = d.toLocaleDateString('en-US', { month: 'long' });
    list.push({
      key: `${d.getFullYear()}-${d.getMonth()}`,
      label,
      year: d.getFullYear(),
      month: d.getMonth(),
    });
  }
  return list;
}

export default function InsightsView({ habits, logsByDate }: InsightsViewProps) {
  const monthOptions = useMemo(() => getRecentMonths(), []);
  const [selectedMonthIdx, setSelectedMonthIdx] = useState(0);
  const [activeWeekIdx, setActiveWeekIdx] = useState<number | null>(null);
  const [selectedHeatCell, setSelectedHeatCell] = useState<{
    dateStr: string;
    label: string;
    done: number;
    total: number;
  } | null>(null);

  const selectedMonth = monthOptions[selectedMonthIdx];
  const validHabitIds = useMemo(() => new Set(habits.map((h) => h.id)), [habits]);
  const totalHabits = Math.max(1, habits.length);

  // 1. Monthly 5-Week Vertical Bar Data
  const weeklyBars = useMemo(() => {
    const { year, month } = selectedMonth;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const shortMonth = new Date(year, month, 1).toLocaleDateString('en-US', { month: 'short' });
    const todayStr = formatDate(new Date());

    const weeks: Array<{
      label: string;
      range: string;
      pct: number;
    }> = [];

    for (let w = 0; w < 5; w++) {
      const startDay = w * 7 + 1;
      const endDay = Math.min(daysInMonth, startDay + 6);
      if (startDay > daysInMonth) {
        weeks.push({ label: `W${w + 1}`, range: `${shortMonth} ${daysInMonth}`, pct: 0 });
        continue;
      }

      let sumPct = 0;
      let countedDays = 0;
      for (let day = startDay; day <= endDay; day++) {
        const dStr = formatDate(new Date(year, month, day));
        if (dStr > todayStr) continue;
        const log = logsByDate[dStr];
        const done = log ? log.completedIds.filter((id) => validHabitIds.has(id)).length : 0;
        sumPct += (done / totalHabits) * 100;
        countedDays++;
      }

      const pct = countedDays > 0 ? Math.round(sumPct / countedDays) : 0;
      weeks.push({
        label: `W${w + 1}`,
        range: `${shortMonth} ${startDay} – ${shortMonth} ${endDay}`,
        pct,
      });
    }
    return weeks;
  }, [selectedMonth, logsByDate, validHabitIds, totalHabits]);

  const bestWeek = useMemo(() => {
    let best = weeklyBars[0] || { label: 'W1', range: '', pct: 0 };
    let bestIndex = 0;
    weeklyBars.forEach((w, idx) => {
      if (w.pct >= best.pct) {
        best = w;
        bestIndex = idx;
      }
    });
    return { ...best, index: bestIndex };
  }, [weeklyBars]);

  // 2. 10-Week Botanical Activity Heatmap (10 columns × 7 rows = 70 days)
  const heatmapGrid = useMemo(() => {
    const today = new Date();
    today.setHours(12, 0, 0, 0);
    const cells: Array<{
      dateStr: string;
      label: string;
      done: number;
      total: number;
      level: 0 | 1 | 2 | 3;
    }> = [];

    for (let i = 69; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateStr = formatDate(d);
      const log = logsByDate[dateStr];
      const done = log ? log.completedIds.filter((id) => validHabitIds.has(id)).length : 0;
      const ratio = done / totalHabits;

      let level: 0 | 1 | 2 | 3 = 0;
      if (ratio >= 0.85) level = 3;
      else if (ratio >= 0.55) level = 2;
      else if (ratio > 0) level = 1;

      cells.push({
        dateStr,
        label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        done,
        total: habits.length,
        level,
      });
    }
    return cells;
  }, [logsByDate, validHabitIds, totalHabits, habits.length]);

  // 3. Top Habit & 7-point Weekly Consistency Sparkline
  const topHabitStats = useMemo(() => {
    if (habits.length === 0) return null;
    const today = new Date();
    today.setHours(12, 0, 0, 0);

    let bestHabit = habits[0];
    let bestRate = -1;

    habits.forEach((habit) => {
      let doneDays = 0;
      for (let i = 0; i < 30; i++) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);
        const log = logsByDate[formatDate(d)];
        if (log?.completedIds.includes(habit.id)) doneDays++;
      }
      const rate = Math.round((doneDays / 30) * 100);
      if (rate > bestRate) {
        bestRate = rate;
        bestHabit = habit;
      }
    });

    // Compute 6 rolling 5-day window points for smooth sparkline
    const points: number[] = [];
    for (let seg = 5; seg >= 0; seg--) {
      let hits = 0;
      for (let dOffset = seg * 5; dOffset < (seg + 1) * 5; dOffset++) {
        const d = new Date(today);
        d.setDate(today.getDate() - dOffset);
        const log = logsByDate[formatDate(d)];
        if (log?.completedIds.includes(bestHabit.id)) hits++;
      }
      points.push(Math.round((hits / 5) * 100));
    }

    return {
      habit: bestHabit,
      rate: Math.max(bestRate, 0),
      points,
    };
  }, [habits, logsByDate]);

  // 4. Category Breakdown (last 30 days)
  const categoryStats = useMemo(() => {
    const today = new Date();
    today.setHours(12, 0, 0, 0);

    return CATEGORIES.map((cat: HabitCategory) => {
      const catHabits = habits.filter((h) => h.category === cat);
      if (catHabits.length === 0) {
        return { category: cat, count: 0, pct: 0 };
      }
      let completed = 0;
      const possible = catHabits.length * 30;
      for (let i = 0; i < 30; i++) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);
        const log = logsByDate[formatDate(d)];
        if (!log) continue;
        catHabits.forEach((h) => {
          if (log.completedIds.includes(h.id)) completed++;
        });
      }
      return {
        category: cat,
        count: catHabits.length,
        pct: Math.round((completed / possible) * 100),
      };
    });
  }, [habits, logsByDate]);

  // Build smooth SVG sparkline path
  const sparklineData = useMemo(() => {
    const pts = topHabitStats?.points || [40, 60, 60, 80, 80, 100];
    const w = 280;
    const h = 64;
    const padX = 10;
    const padY = 10;
    const stepX = (w - padX * 2) / Math.max(1, pts.length - 1);

    const coords = pts.map((v, i) => ({
      x: padX + i * stepX,
      y: h - padY - (v / 100) * (h - padY * 2),
      val: v,
    }));

    let linePath = `M ${coords[0].x} ${coords[0].y}`;
    for (let i = 0; i < coords.length - 1; i++) {
      const curr = coords[i];
      const next = coords[i + 1];
      const cx = (curr.x + next.x) / 2;
      linePath += ` C ${cx} ${curr.y}, ${cx} ${next.y}, ${next.x} ${next.y}`;
    }

    const areaPath = `${linePath} L ${coords[coords.length - 1].x} ${h} L ${coords[0].x} ${h} Z`;
    return { coords, linePath, areaPath, w, h };
  }, [topHabitStats]);

  const heatmapFill = (level: 0 | 1 | 2 | 3) => {
    switch (level) {
      case 0:
        return 'rgba(27, 49, 35, 0.07)';
      case 1:
        return '#C8DCBA';
      case 2:
        return '#6F935F';
      case 3:
        return '#1B3123';
    }
  };

  return (
    <div className="px-4 pt-4 sm:pt-2 space-y-3.5">
      {/* Header */}
      <header className="pt-1">
        <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#6E8072]">
          ANALYTICS
        </p>
        <h1 className="font-serif-editorial text-[26px] font-semibold text-[#1B3123] leading-tight">
          Insights
        </h1>
      </header>

      {/* 1. Smoked-Forest Monthly Overview Card */}
      <section className="forest-glass specular-sheen rounded-[28px] p-4 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-[15.5px] font-bold text-[#F5F6F0] tracking-tight">
              Monthly Overview
            </h2>
            <p className="text-[11px] text-[#F5F6F0]/60">Weekly completion rhythm</p>
          </div>

          {/* Interactive Month Selector Pill */}
          <button
            type="button"
            onClick={() => {
              setSelectedMonthIdx((idx) => (idx + 1) % monthOptions.length);
              setActiveWeekIdx(null);
            }}
            className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-semibold text-[#F5F6F0] transition-colors cursor-pointer"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.12)',
              border: '1px solid rgba(255, 255, 255, 0.18)',
            }}
            aria-label="Switch month"
          >
            <span>{selectedMonth.label}</span>
            <ChevronDown size={13} className="text-[#D6B872]" />
          </button>
        </div>

        {/* 5-Week Vertical Bar Chart */}
        <div className="relative pt-6 pb-1">
          <div className="grid grid-cols-5 gap-3 items-end h-[132px]">
            {weeklyBars.map((bar, idx) => {
              const isPeak = idx === bestWeek.index && bar.pct > 0;
              const isSelected = activeWeekIdx === idx;
              const barHeightPct = Math.max(bar.pct, 10);

              return (
                <button
                  key={`${selectedMonth.key}-${bar.label}`}
                  type="button"
                  onClick={() => setActiveWeekIdx(isSelected ? null : idx)}
                  onMouseEnter={() => setActiveWeekIdx(idx)}
                  onMouseLeave={() => setActiveWeekIdx(null)}
                  className="relative h-full flex flex-col items-center justify-end gap-2 group cursor-pointer focus:outline-none"
                >
                  {/* Interactive Tooltip */}
                  {isSelected && (
                    <motion.div
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="absolute -top-6 left-1/2 -translate-x-1/2 z-20 whitespace-nowrap rounded-full px-2 py-0.5 text-[10.5px] font-bold text-[#1B3123] bg-[#F5F6F0] shadow-md tnum"
                    >
                      {bar.pct}%
                    </motion.div>
                  )}

                  <div className="w-full max-w-[34px] h-[104px] rounded-[12px] bg-white/8 flex items-end overflow-hidden p-[2px]">
                    <motion.div
                      key={`${selectedMonth.key}-${idx}-${bar.pct}`}
                      initial={{ height: 0 }}
                      animate={{ height: `${barHeightPct}%` }}
                      transition={{ type: 'spring', stiffness: 140, damping: 20, delay: idx * 0.05 }}
                      className="w-full rounded-[10px]"
                      style={{
                        background: isPeak
                          ? 'linear-gradient(180deg, #D6B872 0%, #9BC083 55%, #5A7F4D 100%)'
                          : 'linear-gradient(180deg, #9BC083 0%, #6F935F 60%, rgba(111, 147, 95, 0.4) 100%)',
                        opacity: isSelected || isPeak ? 1 : 0.85,
                      }}
                    />
                  </div>

                  <span
                    className={`text-[11px] font-semibold tnum ${
                      isPeak || isSelected ? 'text-[#D6B872]' : 'text-[#F5F6F0]/65'
                    }`}
                  >
                    {bar.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer Best Week Badge */}
        <div
          className="rounded-[18px] px-3.5 py-2.5 flex items-center justify-between gap-2"
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.09)',
            border: '1px solid rgba(255, 255, 255, 0.12)',
          }}
        >
          <div className="flex items-center gap-2.5">
            <span className="h-8 w-8 rounded-full bg-[#D6B872]/18 flex items-center justify-center text-[#D6B872]">
              <Trophy size={15} />
            </span>
            <div>
              <div className="text-[12.5px] font-bold text-[#F5F6F0]">Best Week</div>
              <div className="text-[11px] text-[#F5F6F0]/62 tnum">
                {bestWeek.pct > 0 ? bestWeek.range : 'Check off habits to begin'}
              </div>
            </div>
          </div>
          <span className="text-[18px] font-extrabold text-[#D6B872] tnum">
            {bestWeek.pct}%
          </span>
        </div>
      </section>

      {/* 2. 10-Week Botanical Activity Heatmap */}
      <section className="mirror-glass rounded-[26px] p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[14.5px] font-bold text-[#1B3123]">10-Week Consistency</h2>
          <div className="flex items-center gap-1 text-[10px] font-semibold text-[#6E8072]">
            <span>Less</span>
            {([0, 1, 2, 3] as const).map((lvl) => (
              <span
                key={lvl}
                className="h-2.5 w-2.5 rounded-[3px]"
                style={{ backgroundColor: heatmapFill(lvl) }}
              />
            ))}
            <span>More</span>
          </div>
        </div>

        {/* 10-Column × 7-Row Grid */}
        <div className="grid grid-cols-10 gap-1.5">
          {heatmapGrid.map((cell) => {
            const isPicked = selectedHeatCell?.dateStr === cell.dateStr;
            return (
              <button
                key={cell.dateStr}
                type="button"
                onClick={() => setSelectedHeatCell(isPicked ? null : cell)}
                onMouseEnter={() => setSelectedHeatCell(cell)}
                aria-label={`${cell.label}: ${cell.done} of ${cell.total} habits completed`}
                className={`aspect-square w-full rounded-[6px] transition-transform cursor-pointer focus:outline-none ${
                  isPicked ? 'scale-110 ring-2 ring-[#D6B872]' : 'hover:scale-105'
                }`}
                style={{ backgroundColor: heatmapFill(cell.level) }}
              />
            );
          })}
        </div>

        {/* Interactive Heatmap Tooltip Strip */}
        <div className="flex items-center justify-between text-[11px] font-semibold text-[#6E8072] pt-0.5">
          <span>
            {selectedHeatCell
              ? `${selectedHeatCell.label} · ${selectedHeatCell.done}/${selectedHeatCell.total} rituals done`
              : 'Tap any square to inspect daily activity'}
          </span>
          <span className="tnum text-[#435749]">70 days</span>
        </div>
      </section>

      {/* 3. Top Habit & Sparkline Card */}
      {topHabitStats && (
        <section className="mirror-glass rounded-[26px] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#6E8072]">
              TOP HABIT
            </span>
            <span className="rounded-full bg-[#6F935F]/15 px-2.5 py-0.5 text-[11.5px] font-bold text-[#1B3123] tnum">
              {topHabitStats.rate}%
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div
              className="h-10 w-10 rounded-[14px] flex items-center justify-center shrink-0"
              style={{
                backgroundColor: (ICON_META_MAP[topHabitStats.habit.icon] || ICON_META_MAP.water).bg,
                color: (ICON_META_MAP[topHabitStats.habit.icon] || ICON_META_MAP.water).tint,
              }}
            >
              <HabitIcon id={topHabitStats.habit.icon} size={19} />
            </div>
            <div>
              <h3 className="text-[15px] font-bold text-[#1B3123] leading-tight">
                {topHabitStats.habit.title}
              </h3>
              <p className="text-[11.5px] font-medium text-[#6E8072]">
                {topHabitStats.rate > 0
                  ? 'Highest weekly consistency — steady anchor ritual'
                  : 'Complete your first ritual to start tracking trends'}
              </p>
            </div>
          </div>

          {/* Animated Smooth SVG Area Sparkline */}
          <div className="w-full pt-1">
            <svg
              viewBox={`0 0 ${sparklineData.w} ${sparklineData.h}`}
              className="w-full h-[64px] overflow-visible"
              aria-label="Top habit consistency trend"
            >
              <defs>
                <linearGradient id="sparkAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6F935F" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="#6F935F" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              <motion.path
                d={sparklineData.areaPath}
                fill="url(#sparkAreaGrad)"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6 }}
              />
              <motion.path
                d={sparklineData.linePath}
                fill="none"
                stroke="#6F935F"
                strokeWidth="2.5"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.9, ease: 'easeOut' }}
              />
              {sparklineData.coords.map((pt, i) => (
                <circle
                  key={i}
                  cx={pt.x}
                  cy={pt.y}
                  r={i === sparklineData.coords.length - 1 ? 4 : 3}
                  fill={i === sparklineData.coords.length - 1 ? '#1B3123' : '#F5F6F0'}
                  stroke="#6F935F"
                  strokeWidth="2"
                />
              ))}
            </svg>
          </div>
        </section>
      )}

      {/* 4. Category Breakdown */}
      <section className="mirror-glass rounded-[26px] p-4 space-y-3">
        <h2 className="text-[14.5px] font-bold text-[#1B3123]">Category Breakdown</h2>
        <div className="space-y-3">
          {categoryStats.map((row) => {
            const meta = CATEGORY_META[row.category];
            return (
              <div key={row.category} className="space-y-1.5">
                <div className="flex items-center justify-between text-[12.5px]">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: meta.accent }}
                    />
                    <span className="font-bold text-[#1B3123]">{row.category}</span>
                    <span className="text-[11px] font-medium text-[#6E8072] tnum">
                      {row.count} {row.count === 1 ? 'habit' : 'habits'}
                    </span>
                  </div>
                  <span className="font-bold text-[#1B3123] tnum">{row.pct}%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-[#1B3123]/8 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${row.pct}%` }}
                    transition={{ type: 'spring', stiffness: 120, damping: 20 }}
                    className="h-full rounded-full"
                    style={{
                      background: `linear-gradient(90deg, ${meta.accent} 0%, #1B3123 100%)`,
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
