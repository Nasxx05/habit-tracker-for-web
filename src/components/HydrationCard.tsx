import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Clock, Droplets, Lock, Minus, Plus, Trash2 } from 'lucide-react';
import type { VerdantHabit } from '../types/verdant';
import ParticleBurst from './ParticleBurst';

interface HydrationCardProps {
  habit: VerdantHabit;
  waterCount: number;
  isCompleted: boolean;
  editMode: boolean;
  locked?: boolean;
  onIncrement: () => void;
  onDecrement: () => void;
  onToggleComplete: () => void;
  onDelete: () => void;
}

export default function HydrationCard({
  habit,
  waterCount,
  isCompleted,
  editMode,
  locked = false,
  onIncrement,
  onDecrement,
  onToggleComplete,
  onDelete,
}: HydrationCardProps) {
  const [burstKey, setBurstKey] = useState(0);
  const target = Math.max(1, habit.targetValue);
  const fillPct = Math.min(100, Math.round((waterCount / target) * 100));

  const handleAddGlass = () => {
    if (locked) return;
    if (!isCompleted && waterCount + 1 >= target) {
      setBurstKey((k) => k + 1);
    }
    onIncrement();
  };

  const handleCheckToggle = () => {
    if (locked) return;
    if (!isCompleted) {
      setBurstKey((k) => k + 1);
    }
    onToggleComplete();
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="mirror-glass relative rounded-[22px] p-3.5 overflow-hidden"
    >
      {/* Live Liquid-Fill Progress Layer Behind Card Content */}
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={{ width: `${fillPct}%` }}
        transition={{ type: 'spring', stiffness: 120, damping: 20 }}
        className="pointer-events-none absolute inset-y-0 left-0"
        style={{
          background: isCompleted
            ? 'linear-gradient(90deg, rgba(95, 168, 200, 0.16) 0%, rgba(111, 147, 95, 0.20) 100%)'
            : 'linear-gradient(90deg, rgba(95, 168, 200, 0.14) 0%, rgba(95, 168, 200, 0.24) 100%)',
          borderRight: fillPct > 0 && fillPct < 100 ? '1.5px solid rgba(95, 168, 200, 0.35)' : 'none',
        }}
      />

      {/* Foreground Content */}
      <div className="relative z-10 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div
            className="h-10 w-10 rounded-[14px] flex items-center justify-center shrink-0"
            style={{
              backgroundColor: 'rgba(95, 168, 200, 0.18)',
              color: '#3D8FB3',
            }}
          >
            <Droplets size={18} strokeWidth={2.2} />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span
                className={`text-[14.5px] font-bold tracking-tight truncate ${
                  isCompleted ? 'text-[#315545] line-through decoration-[#6F935F]/60' : 'text-[#1B3123]'
                }`}
              >
                {habit.title}
              </span>
            </div>
            <div className="mt-0.5 flex items-center gap-2 text-[11.5px] font-medium text-[#435749]">
              <span className="tnum font-semibold text-[#2E7A9C]">
                {waterCount} / {target} glasses
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-[#6E8072] tnum">
                <Clock size={10.5} />
                {habit.reminderTime}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Check Button & Edit Delete */}
        <div className="flex items-center gap-2 shrink-0">
          {editMode && (
            <button
              type="button"
              onClick={onDelete}
              aria-label={`Delete ${habit.title}`}
              className="h-8 w-8 rounded-full flex items-center justify-center text-[#9A4E4E] bg-[#9A4E4E]/10 hover:bg-[#9A4E4E]/20 transition-colors cursor-pointer"
            >
              <Trash2 size={14} />
            </button>
          )}

          <motion.button
            type="button"
            onClick={handleCheckToggle}
            disabled={locked}
            aria-label={
              locked
                ? `Drink Water (${isCompleted ? 'completed' : 'missed'}, read-only)`
                : isCompleted
                  ? 'Mark Drink Water incomplete'
                  : 'Complete Drink Water'
            }
            aria-pressed={isCompleted}
            whileTap={locked ? undefined : { scale: 0.84 }}
            animate={{ scale: !locked && isCompleted ? [1, 1.14, 1] : 1 }}
            transition={{ type: 'spring', stiffness: 460, damping: 22 }}
            className={`relative h-10 w-10 rounded-full flex items-center justify-center transition-all ${
              locked ? 'cursor-not-allowed opacity-70' : 'cursor-pointer'
            }`}
            style={
              isCompleted
                ? {
                    background: 'linear-gradient(145deg, #5FA8C8 0%, #1B3123 100%)',
                    boxShadow: '0 6px 14px -4px rgba(27, 49, 35, 0.35)',
                    color: '#F5F6F0',
                  }
                : locked
                  ? {
                      backgroundColor: 'rgba(27, 49, 35, 0.06)',
                      border: '1.5px solid rgba(27, 49, 35, 0.12)',
                      color: '#6E8072',
                    }
                  : {
                      backgroundColor: 'rgba(255, 255, 255, 0.78)',
                      border: '1.5px solid rgba(95, 168, 200, 0.48)',
                      color: 'transparent',
                    }
            }
          >
            <ParticleBurst burstKey={burstKey} />
            {locked && !isCompleted ? (
              <Lock size={14} strokeWidth={2.2} />
            ) : (
              <motion.span
                initial={false}
                animate={{ scale: isCompleted ? 1 : 0.4, opacity: isCompleted ? 1 : 0 }}
                transition={{ type: 'spring', stiffness: 520, damping: 24 }}
              >
                <Check size={18} strokeWidth={2.8} />
              </motion.span>
            )}
          </motion.button>
        </div>
      </div>

      {/* Bottom Hydration Bar + Dedicated +1 Glass Control */}
      <div className="relative z-10 mt-3 flex items-center gap-2.5 pl-[52px]">
        <div className="flex-1 h-2 rounded-full bg-[#1B3123]/8 overflow-hidden">
          <motion.div
            initial={false}
            animate={{ width: `${fillPct}%` }}
            transition={{ type: 'spring', stiffness: 160, damping: 22 }}
            className="h-full rounded-full"
            style={{
              background: isCompleted
                ? 'linear-gradient(90deg, #5FA8C8 0%, #6F935F 100%)'
                : 'linear-gradient(90deg, #79BEDB 0%, #4393B8 100%)',
            }}
          />
        </div>

        {!locked ? (
          <div className="flex items-center gap-1.5 shrink-0">
            {waterCount > 0 && (
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={onDecrement}
                aria-label="Remove 1 glass of water"
                className="h-7 w-7 rounded-full flex items-center justify-center bg-white/75 border border-[#5FA8C8]/30 text-[#2E7A9C] hover:bg-white transition-colors cursor-pointer"
              >
                <Minus size={12} strokeWidth={2.5} />
              </motion.button>
            )}
            <motion.button
              type="button"
              whileTap={{ scale: 0.93 }}
              onClick={handleAddGlass}
              className="h-7 px-3 rounded-full flex items-center gap-1 text-[11.5px] font-bold tnum transition-all cursor-pointer"
              style={{
                background: isCompleted
                  ? 'rgba(111, 147, 95, 0.22)'
                  : 'rgba(95, 168, 200, 0.22)',
                border: isCompleted
                  ? '1px solid rgba(111, 147, 95, 0.40)'
                  : '1px solid rgba(95, 168, 200, 0.45)',
                color: isCompleted ? '#1B3123' : '#1E6280',
              }}
            >
              <Plus size={12} strokeWidth={2.6} />
              <span>1 glass</span>
              <span className="opacity-75">
                ({waterCount}/{target})
              </span>
            </motion.button>
          </div>
        ) : (
          <span className="text-[11px] font-semibold text-[#6E8072] shrink-0 tnum">
            {waterCount}/{target} logged
          </span>
        )}
      </div>
    </motion.div>
  );
}
