import { supabase, getCurrentUser } from './supabase';
import type { JournalEntry, SavedResource } from '../state/appStore';

/**
 * SEEK App - Supabase Service
 * 
 * This file contains helper functions for interacting with Supabase
 * for the SEEK spiritual fasting app.
 */

// ===========================
// USER OPERATIONS
// ===========================

export const getUserProfile = async () => {
  const user = await getCurrentUser();
  if (!user) return { data: null, error: { message: 'Not authenticated' } };

  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', user.id)
    .single();

  return { data, error };
};

export const updateUserProfile = async (updates: { first_name?: string; profile_image_url?: string }) => {
  const user = await getCurrentUser();
  if (!user) return { error: { message: 'Not authenticated' } };

  const { data, error } = await supabase
    .from('users')
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq('id', user.id)
    .select()
    .single();

  return { data, error };
};

// ===========================
// STREAK OPERATIONS
// ===========================

export const getStreak = async () => {
  const user = await getCurrentUser();
  if (!user) return { data: null, error: { message: 'Not authenticated' } };

  const { data, error } = await supabase
    .from('streaks')
    .select('*')
    .eq('user_id', user.id)
    .single();

  return { data, error };
};

export const updateStreak = async (currentStreak: number, longestStreak: number, lastLoginDate: string) => {
  const user = await getCurrentUser();
  if (!user) return { error: { message: 'Not authenticated' } };

  const { data, error } = await supabase
    .from('streaks')
    .upsert({
      user_id: user.id,
      current_streak: currentStreak,
      longest_streak: longestStreak,
      last_login_date: lastLoginDate,
      updated_at: new Date().toISOString(),
    })
    .select()
    .single();

  return { data, error };
};

export const getLoginDates = async () => {
  const user = await getCurrentUser();
  if (!user) return { data: [], error: { message: 'Not authenticated' } };

  const { data, error } = await supabase
    .from('login_dates')
    .select('login_date')
    .eq('user_id', user.id)
    .order('login_date', { ascending: false });

  return { data: data?.map(d => d.login_date) || [], error };
};

export const addLoginDate = async (loginDate: string) => {
  const user = await getCurrentUser();
  if (!user) return { error: { message: 'Not authenticated' } };

  const { data, error } = await supabase
    .from('login_dates')
    .insert({
      user_id: user.id,
      login_date: loginDate,
    })
    .select()
    .single();

  return { data, error };
};

// ===========================
// DEVOTIONALS OPERATIONS
// ===========================

export const getAllDevotionals = async () => {
  const { data, error } = await supabase
    .from('devotionals')
    .select('*')
    .order('day', { ascending: true });

  return { data: data || [], error };
};

export const getDevotionalByDay = async (day: number) => {
  const { data, error } = await supabase
    .from('devotionals')
    .select('*')
    .eq('day', day)
    .single();

  return { data, error };
};

export const getTodaysDevotional = async (fastStartDate: string) => {
  // Calculate which day of the fast we're on
  const start = new Date(fastStartDate);
  const today = new Date();
  const diffTime = Math.abs(today.getTime() - start.getTime());
  const dayNumber = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

  return getDevotionalByDay(dayNumber);
};

export const addDevotional = async (devotional: {
  day: number;
  date: string;
  theme: string;
  scripture: string;
  content: string;
  journal_prompt: string;
  background_image?: string;
}) => {
  const { data, error } = await supabase
    .from('devotionals')
    .insert(devotional)
    .select()
    .single();

  return { data, error };
};

export const updateDevotional = async (day: number, updates: Partial<{
  theme: string;
  scripture: string;
  content: string;
  journal_prompt: string;
  background_image: string;
}>) => {
  const { data, error } = await supabase
    .from('devotionals')
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq('day', day)
    .select()
    .single();

  return { data, error };
};

// ===========================
// FAST TRACKING OPERATIONS
// ===========================

export const getCurrentFast = async () => {
  const user = await getCurrentUser();
  if (!user) return { data: null, error: { message: 'Not authenticated' } };

  const { data, error } = await supabase
    .from('fasts')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  return { data, error };
};

export const createFast = async (startDate: string, duration: number = 30) => {
  const user = await getCurrentUser();
  if (!user) return { error: { message: 'Not authenticated' } };

  const { data, error } = await supabase
    .from('fasts')
    .insert({
      user_id: user.id,
      start_date: startDate,
      duration,
      current_week: 1,
    })
    .select()
    .single();

  return { data, error };
};

export const updateFastWeek = async (fastId: string, currentWeek: number) => {
  const { data, error } = await supabase
    .from('fasts')
    .update({ current_week: currentWeek })
    .eq('id', fastId)
    .select()
    .single();

  return { data, error };
};

// ===========================
// FASTING ITEMS OPERATIONS
// ===========================

export const getFastingItems = async (fastId: string) => {
  const user = await getCurrentUser();
  if (!user) return { data: [], error: { message: 'Not authenticated' } };

  const { data, error } = await supabase
    .from('fasting_items')
    .select('*')
    .eq('user_id', user.id)
    .eq('fast_id', fastId)
    .order('week', { ascending: true });

  return { data: data || [], error };
};

export const addFastingItem = async (fastId: string, item: {
  name: string;
  category: 'Food' | 'Finances' | 'Focus';
  week: number;
  icon: string;
}) => {
  const user = await getCurrentUser();
  if (!user) return { error: { message: 'Not authenticated' } };

  const { data, error } = await supabase
    .from('fasting_items')
    .insert({
      user_id: user.id,
      fast_id: fastId,
      ...item,
    })
    .select()
    .single();

  return { data, error };
};

export const deleteFastingItem = async (itemId: string) => {
  const { error } = await supabase
    .from('fasting_items')
    .delete()
    .eq('id', itemId);

  return { error };
};

// ===========================
// JOURNAL ENTRIES OPERATIONS
// ===========================

export const getJournalEntries = async () => {
  const user = await getCurrentUser();
  if (!user) return { data: [], error: { message: 'Not authenticated' } };

  const { data, error } = await supabase
    .from('journal_entries')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  return { data: data || [], error };
};

export const addJournalEntry = async (entry: Omit<JournalEntry, 'id' | 'createdAt' | 'updatedAt'>) => {
  const user = await getCurrentUser();
  if (!user) return { error: { message: 'Not authenticated' } };

  const { data, error } = await supabase
    .from('journal_entries')
    .insert({
      user_id: user.id,
      devotional_day: entry.devotionalDay,
      title: entry.title,
      content: entry.content,
      is_general: entry.isGeneral,
    })
    .select()
    .single();

  return { data, error };
};

export const updateJournalEntry = async (id: string, updates: { content: string; title?: string }) => {
  const { data, error } = await supabase
    .from('journal_entries')
    .update({
      content: updates.content,
      title: updates.title,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single();

  return { data, error };
};

export const deleteJournalEntry = async (id: string) => {
  const { error } = await supabase
    .from('journal_entries')
    .delete()
    .eq('id', id);

  return { error };
};

// ===========================
// SAVED RESOURCES OPERATIONS
// ===========================

export const getSavedResources = async () => {
  const user = await getCurrentUser();
  if (!user) return { data: [], error: { message: 'Not authenticated' } };

  const { data, error } = await supabase
    .from('saved_resources')
    .select('*')
    .eq('user_id', user.id)
    .order('saved_at', { ascending: false });

  return { data: data || [], error };
};

export const saveResource = async (resource: SavedResource) => {
  const user = await getCurrentUser();
  if (!user) return { error: { message: 'Not authenticated' } };

  const { data, error } = await supabase
    .from('saved_resources')
    .insert({
      id: resource.id,
      user_id: user.id,
      title: resource.title,
      category: resource.category,
      description: resource.description,
      image_url: resource.imageUrl,
    })
    .select()
    .single();

  return { data, error };
};

export const unsaveResource = async (resourceId: string) => {
  const user = await getCurrentUser();
  if (!user) return { error: { message: 'Not authenticated' } };

  const { error } = await supabase
    .from('saved_resources')
    .delete()
    .eq('id', resourceId)
    .eq('user_id', user.id);

  return { error };
};

// ===========================
// SYNC HELPERS
// ===========================

/**
 * Sync local data to Supabase
 * Call this when a user first signs in to upload their local data
 */
export const syncLocalToSupabase = async (localData: {
  journalEntries?: JournalEntry[];
  savedResources?: SavedResource[];
  currentStreak?: number;
  longestStreak?: number;
  lastLoginDate?: string;
}) => {
  const user = await getCurrentUser();
  if (!user) return { error: { message: 'Not authenticated' } };

  const errors: any[] = [];

  // Sync journal entries
  if (localData.journalEntries && localData.journalEntries.length > 0) {
    for (const entry of localData.journalEntries) {
      const { error } = await addJournalEntry(entry);
      if (error) errors.push({ type: 'journal', error });
    }
  }

  // Sync saved resources
  if (localData.savedResources && localData.savedResources.length > 0) {
    for (const resource of localData.savedResources) {
      const { error } = await saveResource(resource);
      if (error) errors.push({ type: 'resource', error });
    }
  }

  // Sync streak data
  if (localData.currentStreak !== undefined && localData.lastLoginDate) {
    const { error } = await updateStreak(
      localData.currentStreak,
      localData.longestStreak || localData.currentStreak,
      localData.lastLoginDate
    );
    if (error) errors.push({ type: 'streak', error });
  }

  return { success: errors.length === 0, errors };
};
