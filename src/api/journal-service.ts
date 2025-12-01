import { supabase } from "./supabase";
import { JournalEntry } from "../state/appStore";

export interface PaginatedJournalEntries {
  entries: JournalEntry[];
  hasMore: boolean;
  nextCursor?: string;
}

/**
 * Fetch journal entries with cursor-based pagination
 * @param limit - Number of entries to fetch (default: 20)
 * @param cursor - Timestamp cursor for pagination (fetch entries older than this)
 */
export const fetchJournalEntries = async (
  limit: number = 20,
  cursor?: string
): Promise<PaginatedJournalEntries> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      if (__DEV__) {
      console.error("No authenticated user");
      }
      return { entries: [], hasMore: false };
    }

    // Build query with pagination
    let query = supabase
      .from("journal_entries")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(limit + 1); // Fetch one extra to check if there's more

    // If cursor provided, fetch entries older than cursor
    if (cursor) {
      query = query.lt("created_at", cursor);
    }

    const { data, error } = await query;

    if (error) {
      if (__DEV__) {
      console.error("Error fetching journal entries:", error);
      }
      return { entries: [], hasMore: false };
    }

    if (!data) {
      return { entries: [], hasMore: false };
    }

    // Check if there are more entries (we fetched limit + 1)
    const hasMore = data.length > limit;
    const entries = hasMore ? data.slice(0, limit) : data;

    // Transform database format to app format
    const transformedEntries = entries.map((entry) => ({
      id: entry.id,
      devotionalDay: entry.devotional_day,
      title: entry.title,
      content: entry.content,
      createdAt: entry.created_at,
      updatedAt: entry.updated_at,
      isGeneral: entry.is_general,
    }));

    // Next cursor is the created_at of the last entry
    const nextCursor = hasMore && entries.length > 0 
      ? entries[entries.length - 1].created_at 
      : undefined;

    if (__DEV__) {
    console.log(`Fetched ${transformedEntries.length} journal entries, hasMore: ${hasMore}`);
    }

    return {
      entries: transformedEntries,
      hasMore,
      nextCursor,
    };
  } catch (error) {
    if (__DEV__) {
    console.error("Error in fetchJournalEntries:", error);
    }
    return { entries: [], hasMore: false };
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
      if (__DEV__) {
      console.error("No authenticated user");
      }
      return null;
    }

    // Input validation for security
    if (entry.content.length > 10000) {
      if (__DEV__) {
      console.error("Journal entry content too long (max 10,000 characters)");
      }
      return null;
    }

    if (entry.content.length === 0) {
      if (__DEV__) {
      console.error("Journal entry content cannot be empty");
      }
      return null;
    }

    if (entry.title && entry.title.length > 200) {
      if (__DEV__) {
      console.error("Journal entry title too long (max 200 characters)");
      }
      return null;
    }

    const { data, error } = await supabase
      .from("journal_entries")
      .insert({
        user_id: user.id,
        devotional_day: entry.devotionalDay,
        title: entry.title?.trim() || null,
        content: entry.content.trim(),
        is_general: entry.isGeneral,
      })
      .select()
      .single();

    if (error) {
      if (__DEV__) {
      console.error("Error creating journal entry:", error);
      }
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
    if (__DEV__) {
    console.error("Error in createJournalEntry:", error);
    }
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
      if (__DEV__) {
      console.error("No authenticated user");
      }
      return false;
    }

    // Input validation for security
    if (content.length > 10000) {
      if (__DEV__) {
      console.error("Journal entry content too long (max 10,000 characters)");
      }
      return false;
    }

    if (content.length === 0) {
      if (__DEV__) {
      console.error("Journal entry content cannot be empty");
      }
      return false;
    }

    if (title && title.length > 200) {
      if (__DEV__) {
      console.error("Journal entry title too long (max 200 characters)");
      }
      return false;
    }

    const updateData: any = {
      content: content.trim(),
      updated_at: new Date().toISOString(),
    };

    if (title !== undefined) {
      updateData.title = title.trim();
    }

    const { error } = await supabase
      .from("journal_entries")
      .update(updateData)
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) {
      if (__DEV__) {
      console.error("Error updating journal entry:", error);
      }
      return false;
    }

    return true;
  } catch (error) {
    if (__DEV__) {
    console.error("Error in updateJournalEntry:", error);
    }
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
      if (__DEV__) {
      console.error("No authenticated user");
      }
      return false;
    }

    const { error } = await supabase
      .from("journal_entries")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) {
      if (__DEV__) {
      console.error("Error deleting journal entry:", error);
      }
      return false;
    }

    return true;
  } catch (error) {
    if (__DEV__) {
    console.error("Error in deleteJournalEntry:", error);
    }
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
      if (__DEV__) {
      console.error("No authenticated user");
      }
      return null;
    }

    const { data, error } = await supabase
      .from("journal_entries")
      .select("*")
      .eq("id", id)
      .eq("user_id", user.id)
      .single();

    if (error) {
      if (__DEV__) {
      console.error("Error fetching journal entry:", error);
      }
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
    if (__DEV__) {
    console.error("Error in getJournalEntry:", error);
    }
    return null;
  }
};
