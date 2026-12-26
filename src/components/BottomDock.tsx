import { motion } from 'framer-motion';
import { Home, BarChart3, Flame, SlidersHorizontal, Plus } from 'lucide-react';
import type { VerdantTab } from '../types/verdant';

interface BottomDockProps {
  activeTab: VerdantTab;
  onSelectTab: (tab: VerdantTab) => void;
  onOpenAdd: () => void;
}

const LEFT_TABS: Array<{ id: VerdantTab; label: string; icon: typeof Home }> = [
  { id: 'today', label: 'Today', icon: Home },
  { id: 'insights', label: 'Insights', icon: BarChart3 },
];

const RIGHT_TABS: Array<{ id: VerdantTab; label: string; icon: typeof Home }> = [
  { id: 'companion', label: 'Companion', icon: Flame },
  { id: 'goals', label: 'Goals', icon: SlidersHorizontal },
];

export default function BottomDock({ activeTab, onSelectTab, onOpenAdd }: BottomDockProps) {
  const renderTab = (item: { id: VerdantTab; label: string; icon: typeof Home }) => {
    const Icon = item.icon;
    const isActive = activeTab === item.id;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => onSelectTab(item.id)}
        aria-label={item.label}
        aria-current={isActive ? 'page' : undefined}
        className="relative flex flex-col items-center justify-center w-14 h-12 rounded-2xl transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D6B872]/80"
      >
        <Icon
          size={20}
          strokeWidth={isActive ? 2.2 : 1.75}
          className={`transition-all duration-200 ${
            isActive ? 'text-[#F5F6F0] scale-105' : 'text-[#F5F6F0]/52 hover:text-[#F5F6F0]/80'
          }`}
        />
        <span
          className={`mt-0.5 text-[10px] font-medium tracking-tight transition-colors ${
            isActive ? 'text-[#F5F6F0]' : 'text-[#F5F6F0]/48'
          }`}
        >
          {item.label}
        </span>
        {isActive && (
          <motion.span
            layoutId="verdantDockIndicator"
            transition={{ type: 'spring', stiffness: 460, damping: 32 }}
            className="absolute -bottom-0.5 h-1 w-1 rounded-full"
            style={{ backgroundColor: '#D6B872' }}
          />
        )}
      </button>
    );
  };

  return (
    <div
      className="pointer-events-none fixed left-0 right-0 bottom-0 z-30 px-4"
      style={{
        paddingBottom: 'max(14px, env(safe-area-inset-bottom))',
      }}
    >
      <nav
        aria-label="Primary navigation"
        className="pointer-events-auto forest-glass relative mx-auto max-w-[390px] h-[66px] rounded-[28px] px-3 flex items-center justify-between"
      >
        {/* Left Tabs */}
        <div className="flex items-center gap-1">{LEFT_TABS.map(renderTab)}</div>

        {/* Center Spacer for Elevated FAB */}
        <div className="w-16" aria-hidden="true" />

        {/* Right Tabs */}
        <div className="flex items-center gap-1">{RIGHT_TABS.map(renderTab)}</div>

        {/* Elevated Center '+' FAB */}
        <motion.button
          type="button"
          onClick={onOpenAdd}
          aria-label="Add new habit"
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.91 }}
          transition={{ type: 'spring', stiffness: 480, damping: 22 }}
          className="absolute left-1/2 -top-5 -translate-x-1/2 h-[56px] w-[56px] rounded-full flex items-center justify-center text-white cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D6B872]"
          style={{
            background: 'linear-gradient(145deg, #9BC083 0%, #6F935F 58%, #4F7243 100%)',
            border: '2px solid rgba(255, 255, 255, 0.85)',
            boxShadow:
              '0 10px 24px -4px rgba(111, 147, 95, 0.55), 0 4px 12px rgba(27, 49, 35, 0.28), inset 0 1px 2px rgba(255, 255, 255, 0.65)',
          }}
        >
          <Plus size={26} strokeWidth={2.4} />
        </motion.button>
      </nav>
    </div>
  );
}
