import { supabase } from './supabase';
import type { VerdantState } from '../types/verdant';

export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'offline';

export const isSupabaseConfigured = Boolean(supabase);

/**
 * Syncs Verdant state cleanly into the existing Supabase `user_data` table
 * (`habits` + `profile` JSONB columns) so it works without schema migrations.
 */
export async function uploadVerdantState(userId: string, state: VerdantState): Promise<boolean> {
  if (!supabase) return false;
  try {
    const { error } = await supabase
      .from('user_data')
      .upsert(
        {
          user_id: userId,
          habits: state.habits,
          profile: { verdantState: state },
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' }
      );
    if (error) {
      console.warn('Supabase sync upload skipped:', error.message);
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export async function downloadVerdantState(userId: string): Promise<VerdantState | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from('user_data')
      .select('profile')
      .eq('user_id', userId)
      .single();

    if (error || !data?.profile) return null;
    const profileObj = data.profile as { verdantState?: VerdantState };
    const candidate = profileObj.verdantState;
    if (candidate && Array.isArray(candidate.habits) && candidate.habits.length > 0) {
      return candidate;
    }
    return null;
  } catch {
    return null;
  }
}
