import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, Clock } from 'lucide-react';
import type { HabitCategory, HabitIconId, NewHabitInput } from '../types/verdant';
import { ACTIVITY_ICONS, CATEGORIES, ICON_META_MAP } from '../theme/tokens';
import HabitIcon from './HabitIcon';

interface AddHabitSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (habit: NewHabitInput) => void;
}

export default function AddHabitSheet({ isOpen, onClose, onAdd }: AddHabitSheetProps) {
  const [title, setTitle] = useState('');
  const [selectedIcon, setSelectedIcon] = useState<HabitIconId>('jog');
  const [category, setCategory] = useState<HabitCategory>('Health');
  const [goalValue, setGoalValue] = useState<number>(30);
  const [reminderTime, setReminderTime] = useState('08:00');
  const [titleError, setTitleError] = useState(false);

  const iconMeta = ICON_META_MAP[selectedIcon];

  // Sync slider defaults when activity icon changes
  const handleSelectIcon = (iconId: HabitIconId) => {
    setSelectedIcon(iconId);
    const meta = ICON_META_MAP[iconId];
    setGoalValue(meta.defaultValue);
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const sliderRatio =
    (goalValue - iconMeta.min) / Math.max(1, iconMeta.max - iconMeta.min);
  const clampedPct = Math.max(0, Math.min(100, sliderRatio * 100));

  const unitShort =
    iconMeta.defaultUnit === 'mins'
      ? `${goalValue} mins`
      : iconMeta.defaultUnit === 'glasses'
        ? `${goalValue} glasses`
        : `${goalValue} ${iconMeta.defaultUnit}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setTitleError(true);
      return;
    }
    onAdd({
      title: title.trim(),
      icon: selectedIcon,
      category,
      targetValue: goalValue,
      targetUnit: iconMeta.defaultUnit,
      reminderTime,
    });
    setTitle('');
    setTitleError(false);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center"
          role="dialog"
          aria-modal="true"
          aria-label="Add new habit"
        >
          {/* Darkened Blurred Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#13251A]/42 backdrop-blur-[6px]"
          />

          {/* Slide-Up Frosted Glass Sheet */}
          <motion.form
            onSubmit={handleSubmit}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className="relative z-10 w-full max-w-[480px] max-h-[90%] overflow-y-auto no-scrollbar rounded-t-[34px] px-5 pt-3 pb-7 space-y-4"
            style={{
              background: 'linear-gradient(180deg, rgba(246, 247, 241, 0.92) 0%, rgba(235, 240, 229, 0.94) 100%)',
              backdropFilter: 'blur(26px) saturate(160%)',
              WebkitBackdropFilter: 'blur(26px) saturate(160%)',
              borderTop: '1px solid rgba(255, 255, 255, 0.92)',
              boxShadow: '0 -18px 44px rgba(17, 34, 23, 0.25), inset 0 1px 1px rgba(255, 255, 255, 0.95)',
              paddingBottom: 'max(26px, env(safe-area-inset-bottom))',
            }}
          >
            {/* Drag Handle */}
            <div className="mx-auto h-1 w-10 rounded-full bg-[#1B3123]/20" />

            {/* Header */}
            <div className="relative flex items-center justify-center py-0.5">
              <button
                type="button"
                onClick={onClose}
                aria-label="Close add habit sheet"
                className="absolute left-0 h-9 w-9 rounded-full bg-white/85 border border-white flex items-center justify-center text-[#1B3123] shadow-xs hover:bg-white cursor-pointer"
              >
                <ChevronLeft size={18} />
              </button>
              <h2 className="text-[17px] font-extrabold text-[#1B3123]">Add Habit</h2>
            </div>

            {/* 1. Habit Title */}
            <div className="space-y-1.5">
              <label
                htmlFor="verdant-habit-title"
                className="block text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#6E8072]"
              >
                HABIT TITLE
              </label>
              <input
                id="verdant-habit-title"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (titleError) setTitleError(false);
                }}
                placeholder="e.g., Evening Walk, Read 15 Pages"
                autoFocus
                className={`w-full h-12 rounded-[18px] px-4 text-[14px] font-semibold text-[#1B3123] placeholder:text-[#6E8072]/70 bg-white/80 border focus:outline-none focus:ring-2 focus:ring-[#6F935F]/50 transition-all ${
                  titleError ? 'border-[#C95C5C] ring-2 ring-[#C95C5C]/25' : 'border-white/95'
                }`}
              />
              {titleError && (
                <p className="text-[11px] font-semibold text-[#B04545]">
                  Give your habit a short name first.
                </p>
              )}
            </div>

            {/* 2. Choose Activity Icon (2×4 Grid) */}
            <div className="space-y-2">
              <span className="block text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#6E8072]">
                CHOOSE AN ACTIVITY
              </span>
              <div className="grid grid-cols-4 gap-2">
                {ACTIVITY_ICONS.map((item) => {
                  const active = selectedIcon === item.id;
                  return (
                    <motion.button
                      key={item.id}
                      type="button"
                      whileTap={{ scale: 0.93 }}
                      onClick={() => handleSelectIcon(item.id)}
                      className={`h-14 rounded-[18px] flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                        active
                          ? 'forest-glass text-[#F5F6F0]'
                          : 'bg-white/75 border border-white/90 text-[#1B3123] hover:bg-white/95'
                      }`}
                    >
                      <HabitIcon id={item.id} size={18} strokeWidth={2.1} />
                      <span
                        className={`text-[9.5px] font-semibold ${
                          active ? 'text-[#F5F6F0]/85' : 'text-[#6E8072]'
                        }`}
                      >
                        {item.label}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* 3. Category Pills */}
            <div className="space-y-2">
              <span className="block text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#6E8072]">
                CATEGORY
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {CATEGORIES.map((cat) => {
                  const active = category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`h-9 rounded-full text-[11.5px] font-bold transition-all cursor-pointer ${
                        active
                          ? 'bg-[#1B3123] text-[#F5F6F0] shadow-sm'
                          : 'bg-white/75 border border-white/90 text-[#435749] hover:bg-white'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4. Daily Goal Slider with Floating Value Bubble */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#6E8072]">
                  SELECT A DAILY GOAL
                </span>
                <span className="text-[11px] font-semibold text-[#6E8072] capitalize">
                  {iconMeta.defaultUnit} / day
                </span>
              </div>

              <div className="relative pt-8 pb-1">
                {/* Live Floating Value Bubble Directly Above Thumb */}
                <div
                  className="pointer-events-none absolute top-0 -translate-x-1/2 transition-[left] duration-75"
                  style={{
                    left: `calc(${clampedPct}% + ${(50 - clampedPct) * 0.24}px)`,
                  }}
                >
                  <div className="rounded-full bg-[#1B3123] px-3 py-1 text-[11.5px] font-bold text-[#F5F6F0] shadow-md whitespace-nowrap tnum">
                    {unitShort}
                  </div>
                </div>

                <input
                  type="range"
                  min={iconMeta.min}
                  max={iconMeta.max}
                  step={iconMeta.step}
                  value={goalValue}
                  onChange={(e) => setGoalValue(Number(e.target.value))}
                  aria-label="Daily goal target"
                  className="verdant-slider"
                  style={{
                    background: `linear-gradient(90deg, #6F935F 0%, #6F935F ${clampedPct}%, rgba(27, 49, 35, 0.14) ${clampedPct}%, rgba(27, 49, 35, 0.14) 100%)`,
                  }}
                />
              </div>
            </div>

            {/* 5. Reminder Time */}
            <div className="rounded-[18px] bg-white/78 border border-white/95 px-4 h-12 flex items-center justify-between">
              <span className="text-[13px] font-bold text-[#1B3123]">Reminder Time</span>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="time"
                  value={reminderTime}
                  onChange={(e) => setReminderTime(e.target.value)}
                  className="bg-transparent text-[13.5px] font-bold text-[#1B3123] tnum focus:outline-none cursor-pointer"
                />
                <Clock size={14} className="text-[#6E8072]" />
              </label>
            </div>

            {/* 6. Full-Width Glowing Primary CTA */}
            <motion.button
              type="submit"
              whileTap={{ scale: 0.975 }}
              className="w-full h-[52px] rounded-full text-[14.5px] font-bold text-[#F5F6F0] cursor-pointer transition-all"
              style={{
                background: 'linear-gradient(135deg, #1B3123 0%, #3E5D3E 62%, #5F8251 100%)',
                boxShadow:
                  '0 12px 26px -6px rgba(27, 49, 35, 0.42), inset 0 1px 1px rgba(255, 255, 255, 0.25)',
              }}
            >
              Add Habit
            </motion.button>
          </motion.form>
        </div>
      )}
    </AnimatePresence>
  );
}
