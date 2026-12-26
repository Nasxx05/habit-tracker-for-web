import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Bell,
  Cloud,
  CloudOff,
  LogOut,
  Minus,
  Plus,
  RotateCcw,
  Sparkles,
  Target,
} from 'lucide-react';
import type { User } from '@supabase/supabase-js';
import type { GlassFinish, VerdantHabit, VerdantSettings } from '../types/verdant';
import type { SyncStatus } from '../lib/verdantSync';
import { ICON_META_MAP } from '../theme/tokens';
import HabitIcon from './HabitIcon';

interface GoalsViewProps {
  habits: VerdantHabit[];
  settings: VerdantSettings;
  onUpdateHabitTarget: (habitId: string, value: number) => void;
  onSetGlassFinish: (finish: GlassFinish) => void;
  onUpdateSettings: (updates: Partial<VerdantSettings>) => void;
  onResetAll: () => void;
  supabaseConfigured: boolean;
  authUser: User | null;
  syncStatus: SyncStatus;
  onSignIn: (email: string, password: string) => Promise<string | null>;
  onSignUp: (email: string, password: string) => Promise<string | null>;
  onSignOut: () => Promise<void>;
}

function GlassSwitch({
  checked,
  onToggle,
  label,
}: {
  checked: boolean;
  onToggle: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onToggle}
      className="relative h-7 w-12 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6F935F]"
      style={{
        backgroundColor: checked ? '#6F935F' : 'rgba(27, 49, 35, 0.16)',
      }}
    >
      <motion.span
        layout
        transition={{ type: 'spring', stiffness: 500, damping: 32 }}
        className="block h-6 w-6 rounded-full bg-white shadow-sm"
        style={{
          marginLeft: checked ? 'auto' : 0,
        }}
      />
    </button>
  );
}

export default function GoalsView({
  habits,
  settings,
  onUpdateHabitTarget,
  onSetGlassFinish,
  onUpdateSettings,
  onResetAll,
  supabaseConfigured,
  authUser,
  syncStatus,
  onSignIn,
  onSignUp,
  onSignOut,
}: GoalsViewProps) {
  const isHighMirror = settings.glassFinish === 'mirror';

  const [showAuthForm, setShowAuthForm] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setAuthError('Enter both email and password.');
      return;
    }
    setAuthBusy(true);
    setAuthError(null);
    const err =
      authMode === 'signin'
        ? await onSignIn(email.trim(), password)
        : await onSignUp(email.trim(), password);
    setAuthBusy(false);
    if (err) {
      setAuthError(err);
    } else {
      setShowAuthForm(false);
      setEmail('');
      setPassword('');
    }
  };

  return (
    <div className="px-4 pt-4 space-y-4">
      {/* Header */}
      <header className="pt-1">
        <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#6E8072]">
          PERSONALIZE
        </p>
        <h1 className="font-serif-editorial text-[26px] font-semibold text-[#1B3123] leading-tight">
          Goals & Settings
        </h1>
      </header>

      {/* 1. Dynamic Daily Targets (Only shows habits the user has created) */}
      <section className="mirror-glass rounded-[28px] p-4 space-y-2">
        <h2 className="text-[14.5px] font-bold text-[#1B3123]">Daily Targets</h2>

        {habits.length > 0 ? (
          <div className="divide-y divide-[#1B3123]/8">
            {habits.map((habit) => {
              const step = habit.targetUnit === 'mins' ? 5 : 1;
              const meta = ICON_META_MAP[habit.icon] || ICON_META_MAP.nutrition;
              const formattedValue =
                habit.targetUnit === 'mins'
                  ? `${habit.targetValue}m`
                  : `${habit.targetValue}`;

              return (
                <div
                  key={habit.id}
                  className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="h-8 w-8 rounded-[10px] flex items-center justify-center shrink-0"
                      style={{ backgroundColor: meta.bg, color: meta.tint }}
                    >
                      <HabitIcon id={habit.icon} size={15} />
                    </span>
                    <div className="min-w-0">
                      <div className="text-[13.5px] font-bold text-[#1B3123] truncate">
                        {habit.title}
                      </div>
                      <div className="text-[11.5px] font-medium text-[#6E8072] capitalize">
                        {habit.targetUnit} per day
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.88 }}
                      onClick={() => onUpdateHabitTarget(habit.id, habit.targetValue - step)}
                      aria-label={`Decrease ${habit.title} target`}
                      className="h-8 w-8 rounded-full bg-white/85 border border-[#1B3123]/10 flex items-center justify-center text-[#1B3123] hover:bg-white shadow-xs cursor-pointer"
                    >
                      <Minus size={14} strokeWidth={2.5} />
                    </motion.button>

                    <span className="min-w-[42px] text-center text-[14.5px] font-extrabold text-[#1B3123] tnum">
                      {formattedValue}
                    </span>

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.88 }}
                      onClick={() => onUpdateHabitTarget(habit.id, habit.targetValue + step)}
                      aria-label={`Increase ${habit.title} target`}
                      className="h-8 w-8 rounded-full bg-[#1B3123] text-[#F5F6F0] flex items-center justify-center hover:bg-[#25402F] shadow-sm cursor-pointer"
                    >
                      <Plus size={14} strokeWidth={2.5} />
                    </motion.button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex items-center gap-3 py-2">
            <span className="h-10 w-10 rounded-[14px] bg-[#6F935F]/15 text-[#6F935F] flex items-center justify-center shrink-0">
              <Target size={18} />
            </span>
            <div>
              <p className="text-[13px] font-bold text-[#1B3123]">No daily targets yet</p>
              <p className="text-[11.5px] font-medium text-[#6E8072]">
                Tap + below to add your first habit and customize its daily goal here.
              </p>
            </div>
          </div>
        )}
      </section>

      {/* 2. Mirror Glass Finish & Reminders */}
      <section className="mirror-glass rounded-[28px] p-4 space-y-1">
        <h2 className="text-[14.5px] font-bold text-[#1B3123] pb-2">Appearance & Reminders</h2>

        <div className="divide-y divide-[#1B3123]/8">
          <div className="py-3 first:pt-1 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="h-8 w-8 rounded-[10px] bg-[#6F935F]/15 text-[#1B3123] flex items-center justify-center shrink-0">
                <Sparkles size={15} />
              </span>
              <div>
                <div className="text-[13.5px] font-bold text-[#1B3123]">Mirror Glass Finish</div>
                <div className="text-[11.5px] font-medium text-[#6E8072]">
                  {isHighMirror ? 'High Mirror — crisp specular sheen' : 'Soft Matte — calm satin frost'}
                </div>
              </div>
            </div>

            <GlassSwitch
              checked={isHighMirror}
              onToggle={() => onSetGlassFinish(isHighMirror ? 'matte' : 'mirror')}
              label="Toggle High Mirror glass finish"
            />
          </div>

          <div className="py-3">
            <div className="grid grid-cols-2 gap-1.5 rounded-full bg-[#1B3123]/6 p-1">
              {(['mirror', 'matte'] as const).map((mode) => {
                const active = settings.glassFinish === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => onSetGlassFinish(mode)}
                    className={`py-1.5 rounded-full text-[12px] font-bold transition-all cursor-pointer ${
                      active
                        ? 'bg-[#1B3123] text-[#F5F6F0] shadow-xs'
                        : 'text-[#435749] hover:text-[#1B3123]'
                    }`}
                  >
                    {mode === 'mirror' ? 'High Mirror' : 'Soft Matte'}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="h-8 w-8 rounded-[10px] bg-[#D6B872]/18 text-[#9E7B2F] flex items-center justify-center shrink-0">
                <Bell size={15} />
              </span>
              <div>
                <div className="text-[13.5px] font-bold text-[#1B3123]">Morning Check-in</div>
                <div className="text-[11.5px] font-medium text-[#6E8072] tnum">
                  Daily at {settings.morningReminderTime}
                </div>
              </div>
            </div>

            <GlassSwitch
              checked={settings.morningReminder}
              onToggle={() => onUpdateSettings({ morningReminder: !settings.morningReminder })}
              label="Toggle morning check-in reminder"
            />
          </div>

          <div className="py-3 last:pb-1 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="h-8 w-8 rounded-[10px] bg-[#5FA8C8]/16 text-[#2E7A9C] flex items-center justify-center shrink-0">
                <Bell size={15} />
              </span>
              <div>
                <div className="text-[13.5px] font-bold text-[#1B3123]">Evening Reflection</div>
                <div className="text-[11.5px] font-medium text-[#6E8072] tnum">
                  Daily at {settings.eveningReminderTime}
                </div>
              </div>
            </div>

            <GlassSwitch
              checked={settings.eveningReminder}
              onToggle={() => onUpdateSettings({ eveningReminder: !settings.eveningReminder })}
              label="Toggle evening reflection reminder"
            />
          </div>
        </div>
      </section>

      {/* 3. Storage & Optional Supabase Cloud Sync */}
      <section className="mirror-glass rounded-[28px] p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="h-8 w-8 rounded-[10px] bg-[#6F935F]/16 text-[#1B3123] flex items-center justify-center shrink-0">
              {supabaseConfigured && authUser ? <Cloud size={15} /> : <CloudOff size={15} />}
            </span>
            <div>
              <h2 className="text-[14px] font-bold text-[#1B3123]">Data & Cloud Sync</h2>
              <p className="text-[11px] font-medium text-[#6E8072]">
                {authUser
                  ? syncStatus === 'syncing'
                    ? 'Syncing to Supabase…'
                    : syncStatus === 'offline'
                      ? 'Saved locally · Supabase unreachable'
                      : `Synced as ${authUser.email}`
                  : supabaseConfigured
                    ? 'Saved locally · Sign in for Supabase sync'
                    : 'Saved locally on this device'}
              </p>
            </div>
          </div>

          {supabaseConfigured && authUser && (
            <button
              type="button"
              onClick={onSignOut}
              className="h-8 px-3 rounded-full bg-white/80 border border-[#1B3123]/10 text-[11.5px] font-bold text-[#1B3123] inline-flex items-center gap-1 cursor-pointer"
            >
              <LogOut size={12} />
              Sign out
            </button>
          )}
        </div>

        {supabaseConfigured && !authUser && (
          <>
            {!showAuthForm ? (
              <button
                type="button"
                onClick={() => setShowAuthForm(true)}
                className="w-full h-10 rounded-full bg-[#1B3123] text-[#F5F6F0] text-[12.5px] font-bold cursor-pointer hover:bg-[#243E2D] transition-colors"
              >
                Connect Supabase Account
              </button>
            ) : (
              <form onSubmit={handleAuthSubmit} className="space-y-2.5 pt-1">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  className="w-full h-10 rounded-[14px] px-3.5 text-[13px] font-medium bg-white/85 border border-white text-[#1B3123] focus:outline-none focus:ring-2 focus:ring-[#6F935F]/50"
                />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  className="w-full h-10 rounded-[14px] px-3.5 text-[13px] font-medium bg-white/85 border border-white text-[#1B3123] focus:outline-none focus:ring-2 focus:ring-[#6F935F]/50"
                />
                {authError && (
                  <p className="text-[11px] font-semibold text-[#B04545]">{authError}</p>
                )}
                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    disabled={authBusy}
                    className="flex-1 h-10 rounded-full bg-[#1B3123] text-[#F5F6F0] text-[12.5px] font-bold cursor-pointer disabled:opacity-60"
                  >
                    {authBusy ? 'Connecting…' : authMode === 'signin' ? 'Sign In' : 'Create Account'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setAuthMode(authMode === 'signin' ? 'signup' : 'signin')}
                    className="h-10 px-3 rounded-full bg-white/80 text-[11.5px] font-bold text-[#435749] cursor-pointer"
                  >
                    {authMode === 'signin' ? 'New account' : 'Have account'}
                  </button>
                </div>
              </form>
            )}
          </>
        )}
      </section>

      {/* 4. Utility: Reset All Progress */}
      <motion.button
        type="button"
        whileTap={{ scale: 0.98 }}
        onClick={onResetAll}
        className="mirror-glass-strong w-full h-12 rounded-[20px] flex items-center justify-center gap-2 text-[13.5px] font-bold text-[#1B3123] hover:bg-white/90 transition-colors cursor-pointer"
      >
        <RotateCcw size={15} />
        Reset All Progress
      </motion.button>
    </div>
  );
}
