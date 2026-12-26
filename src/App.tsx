import { Component, useEffect, useState, type ErrorInfo, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { VerdantTab } from './types/verdant';
import { useVerdantStore } from './hooks/useVerdantStore';
import { useVerdantAuth } from './hooks/useVerdantAuth';
import MobileShell from './components/MobileShell';
import BottomDock from './components/BottomDock';
import DesktopBlocker from './components/DesktopBlocker';
import TodayView from './components/TodayView';
import InsightsView from './components/InsightsView';
import CompanionView from './components/CompanionView';
import GoalsView from './components/GoalsView';
import AddHabitSheet from './components/AddHabitSheet';

const MOBILE_MAX_WIDTH = 768;

class ErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Verdant App Error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="min-h-dvh flex flex-col items-center justify-center p-8 text-center"
          style={{ backgroundColor: '#F3F2EA', color: '#1B3123' }}
        >
          <h1 className="font-serif-editorial text-2xl font-semibold mb-2">
            Something drifted off track
          </h1>
          <p className="text-sm text-[#6E8072] mb-5">{this.state.error?.message}</p>
          <button
            type="button"
            onClick={() => {
              localStorage.removeItem('verdant_habit_state_v1');
              localStorage.removeItem('verdant_habit_state_v2');
              localStorage.removeItem('verdant_habit_state_v3');
              window.location.reload();
            }}
            className="px-5 py-2.5 rounded-full bg-[#1B3123] text-[#F5F6F0] text-xs font-bold cursor-pointer"
          >
            Reset & Reload
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function useIsDesktopViewport() {
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth > MOBILE_MAX_WIDTH : false
  );

  useEffect(() => {
    const handleResize = () => {
      setIsDesktop(window.innerWidth > MOBILE_MAX_WIDTH);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return isDesktop;
}

function VerdantApp() {
  const isDesktop = useIsDesktopViewport();
  const auth = useVerdantAuth();
  const store = useVerdantStore(auth.user?.id ?? null);
  const [activeTab, setActiveTab] = useState<VerdantTab>('today');
  const [isAddSheetOpen, setIsAddSheetOpen] = useState(false);

  // Strictly mobile: render nothing of the app on desktop viewports (> 768px)
  if (isDesktop) {
    return <DesktopBlocker />;
  }

  const toastNode = (
    <AnimatePresence>
      {store.toast && (
        <motion.div
          key={store.toast.id}
          initial={{ opacity: 0, y: 16, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 420, damping: 30 }}
          className="fixed left-4 right-4 z-40 pointer-events-auto"
          style={{ bottom: 'calc(96px + env(safe-area-inset-bottom))' }}
        >
          <div className="forest-glass mx-auto max-w-[390px] rounded-full px-4 py-2.5 flex items-center justify-between gap-3">
            <span className="text-[12px] font-semibold text-[#F5F6F0] truncate">
              {store.toast.message}
            </span>
            {store.toast.actionLabel && store.toast.onAction && (
              <button
                type="button"
                onClick={() => {
                  store.toast?.onAction?.();
                  store.dismissToast();
                }}
                className="text-[12px] font-bold text-[#D6B872] hover:underline shrink-0 cursor-pointer"
              >
                {store.toast.actionLabel}
              </button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <MobileShell
      toast={toastNode}
      dock={
        <BottomDock
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          onOpenAdd={() => setIsAddSheetOpen(true)}
        />
      }
      overlay={
        <AddHabitSheet
          isOpen={isAddSheetOpen}
          onClose={() => setIsAddSheetOpen(false)}
          onAdd={store.addHabit}
        />
      }
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ type: 'spring', stiffness: 340, damping: 30, mass: 0.7 }}
        >
          {activeTab === 'today' && (
            <TodayView
              habits={store.habits}
              todayStr={store.todayStr}
              activeStreak={store.activeStreak}
              streakJustIncremented={store.streakJustIncremented}
              isTodayPerfect={store.isTodayPerfect}
              getLogForDate={store.getLogForDate}
              onToggleHabit={store.toggleHabitOnDate}
              onAdjustWater={store.adjustWaterOnDate}
              onDeleteHabit={store.deleteHabit}
              onOpenCompanion={() => setActiveTab('companion')}
            />
          )}

          {activeTab === 'insights' && (
            <InsightsView habits={store.habits} logsByDate={store.logsByDate} />
          )}

          {activeTab === 'companion' && (
            <CompanionView
              habits={store.habits}
              logsByDate={store.logsByDate}
              activeStreak={store.activeStreak}
              isTodayPerfect={store.isTodayPerfect}
              todayStr={store.todayStr}
            />
          )}

          {activeTab === 'goals' && (
            <GoalsView
              habits={store.habits}
              settings={store.settings}
              onUpdateHabitTarget={store.updateHabitTarget}
              onSetGlassFinish={store.setGlassFinish}
              onUpdateSettings={store.updateSettings}
              onResetAll={store.resetAllProgress}
              supabaseConfigured={auth.isConfigured}
              authUser={auth.user}
              syncStatus={store.syncStatus}
              onSignIn={auth.signIn}
              onSignUp={auth.signUp}
              onSignOut={auth.signOut}
            />
          )}
        </motion.div>
      </AnimatePresence>
    </MobileShell>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <VerdantApp />
    </ErrorBoundary>
  );
}
