import { supabase } from "./supabase";
import { JournalEntry } from "../state/appStore";

/**
 * Fetch all journal entries for the current user
 */
export const fetchJournalEntries = async (): Promise<JournalEntry[]> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      console.error("No authenticated user");
      return [];
    }

    const { data, error } = await supabase
      .from("journal_entries")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching journal entries:", error);
      return [];
    }

    // Transform database format to app format
    return (data || []).map((entry) => ({
      id: entry.id,
      devotionalDay: entry.devotional_day,
      title: entry.title,
      content: entry.content,
      createdAt: entry.created_at,
      updatedAt: entry.updated_at,
      isGeneral: entry.is_general,
    }));
  } catch (error) {
    console.error("Error in fetchJournalEntries:", error);
    return [];
  }
};

/**
 * Create a new journal entry
 */
export const createJournalEntry = async (
  entry: Omit<JournalEntry, "id" | "createdAt" | "updatedAt">
): Promise<JournalEntry | null> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      console.error("No authenticated user");
      return null;
    }

    const { data, error } = await supabase
      .from("journal_entries")
      .insert({
        user_id: user.id,
        devotional_day: entry.devotionalDay,
        title: entry.title,
        content: entry.content,
        is_general: entry.isGeneral,
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating journal entry:", error);
      return null;
    }

    return {
      id: data.id,
      devotionalDay: data.devotional_day,
      title: data.title,
      content: data.content,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
      isGeneral: data.is_general,
    };
  } catch (error) {
    console.error("Error in createJournalEntry:", error);
    return null;
  }
};

/**
 * Update an existing journal entry
 */
export const updateJournalEntry = async (
  id: string,
  content: string,
  title?: string
): Promise<boolean> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      console.error("No authenticated user");
      return false;
    }

    const updateData: any = {
      content,
      updated_at: new Date().toISOString(),
    };

    if (title !== undefined) {
      updateData.title = title;
    }

    const { error } = await supabase
      .from("journal_entries")
      .update(updateData)
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) {
      console.error("Error updating journal entry:", error);
      return false;
    }

    return true;
  } catch (error) {
    console.error("Error in updateJournalEntry:", error);
    return false;
  }
};

/**
 * Delete a journal entry
 */
export const deleteJournalEntry = async (id: string): Promise<boolean> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      console.error("No authenticated user");
      return false;
    }

    const { error } = await supabase
      .from("journal_entries")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) {
      console.error("Error deleting journal entry:", error);
      return false;
    }

    return true;
  } catch (error) {
    console.error("Error in deleteJournalEntry:", error);
    return false;
  }
};

/**
 * Get a single journal entry by ID
 */
export const getJournalEntry = async (id: string): Promise<JournalEntry | null> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      console.error("No authenticated user");
      return null;
    }

    const { data, error } = await supabase
      .from("journal_entries")
      .select("*")
      .eq("id", id)
      .eq("user_id", user.id)
      .single();

    if (error) {
      console.error("Error fetching journal entry:", error);
      return null;
    }

    return {
      id: data.id,
      devotionalDay: data.devotional_day,
      title: data.title,
      content: data.content,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
      isGeneral: data.is_general,
    };
  } catch (error) {
    console.error("Error in getJournalEntry:", error);
    return null;
  }
};
