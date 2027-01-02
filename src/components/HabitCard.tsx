import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Clock, Lock, Trash2 } from 'lucide-react';
import type { VerdantHabit } from '../types/verdant';
import { ICON_META_MAP, formatTargetLabel } from '../theme/tokens';
import HabitIcon from './HabitIcon';
import ParticleBurst from './ParticleBurst';

interface HabitCardProps {
  habit: VerdantHabit;
  isCompleted: boolean;
  editMode: boolean;
  locked?: boolean;
  onToggle: () => void;
  onDelete: () => void;
}

export default function HabitCard({
  habit,
  isCompleted,
  editMode,
  locked = false,
  onToggle,
  onDelete,
}: HabitCardProps) {
  const [burstKey, setBurstKey] = useState(0);
  const meta = ICON_META_MAP[habit.icon] || ICON_META_MAP.nutrition;

  const handleToggle = () => {
    if (locked) return;
    if (!isCompleted) {
      setBurstKey((k) => k + 1);
    }
    onToggle();
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.22 }}
      className="mirror-glass rounded-[22px] px-3.5 py-3 flex items-center justify-between gap-3 transition-colors"
      style={{
        backgroundColor: isCompleted ? 'rgba(235, 243, 229, 0.72)' : undefined,
      }}
    >
      {/* Left: Tinted Icon Badge + Title & Metadata */}
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <div
          className="h-10 w-10 rounded-[14px] flex items-center justify-center shrink-0 transition-transform"
          style={{
            backgroundColor: meta.bg,
            color: meta.tint,
          }}
        >
          <HabitIcon id={habit.icon} size={18} strokeWidth={2.1} />
        </div>

        <div className="min-w-0 flex-1">
          <div
            className={`text-[14.5px] font-bold tracking-tight truncate transition-colors ${
              isCompleted ? 'text-[#435749] line-through decoration-[#6F935F]/60' : 'text-[#1B3123]'
            }`}
          >
            {habit.title}
          </div>
          <div className="mt-0.5 flex items-center gap-2 text-[11.5px] font-medium text-[#6E8072]">
            <span>{formatTargetLabel(habit.targetValue, habit.targetUnit)}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 tnum">
              <Clock size={10.5} />
              {habit.reminderTime}
            </span>
          </div>
        </div>
      </div>

      {/* Right: Optional Edit Delete + Tactile Check Button */}
      <div className="flex items-center gap-2 shrink-0">
        {editMode && (
          <motion.button
            type="button"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={onDelete}
            aria-label={`Delete ${habit.title}`}
            className="h-8 w-8 rounded-full flex items-center justify-center text-[#9A4E4E] bg-[#9A4E4E]/10 hover:bg-[#9A4E4E]/20 transition-colors cursor-pointer"
          >
            <Trash2 size={14} />
          </motion.button>
        )}

        <motion.button
          type="button"
          onClick={handleToggle}
          disabled={locked}
          aria-label={
            locked
              ? `${habit.title} (${isCompleted ? 'completed' : 'missed'}, read-only)`
              : isCompleted
                ? `Mark ${habit.title} incomplete`
                : `Complete ${habit.title}`
          }
          aria-pressed={isCompleted}
          whileTap={locked ? undefined : { scale: 0.84 }}
          animate={{ scale: !locked && isCompleted ? [1, 1.14, 1] : 1 }}
          transition={{ type: 'spring', stiffness: 460, damping: 22 }}
          className={`relative h-10 w-10 rounded-full flex items-center justify-center transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6F935F] ${
            locked ? 'cursor-not-allowed opacity-70' : 'cursor-pointer'
          }`}
          style={
            isCompleted
              ? {
                  background: 'linear-gradient(145deg, #6F935F 0%, #1B3123 100%)',
                  boxShadow: '0 6px 14px -4px rgba(27, 49, 35, 0.38)',
                  color: '#F5F6F0',
                }
              : locked
                ? {
                    backgroundColor: 'rgba(27, 49, 35, 0.06)',
                    border: '1.5px solid rgba(27, 49, 35, 0.12)',
                    color: '#6E8072',
                  }
                : {
                    backgroundColor: 'rgba(255, 255, 255, 0.72)',
                    border: '1.5px solid rgba(27, 49, 35, 0.16)',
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
    </motion.div>
  );
}
