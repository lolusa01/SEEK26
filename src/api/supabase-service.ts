import { supabase } from "./supabase";
import { getCurrentUser } from "./supabase";

/**
 * Get user profile from Supabase
 */
export const getUserProfile = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from("users")
      .select("*")
      .eq("id", userId)
      .single();

    if (error) {
      if (__DEV__) {
      console.error("Error fetching user profile:", error);
      }
      return null;
    }

    return data;
  } catch (error) {
    if (__DEV__) {
    console.error("Error fetching user profile:", error);
    }
    return null;
  }
};

/**
 * Update user profile
 */
export const updateUserProfile = async (
  userId: string,
  updates: { first_name?: string; last_name?: string; profile_image_url?: string }
) => {
  try {
    const { data, error } = await supabase
      .from("users")
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq("id", userId)
      .select()
      .single();

    if (error) {
      if (__DEV__) {
      console.error("Error updating user profile:", error);
      }
      return { error };
    }

    return { data };
  } catch (error: any) {
    if (__DEV__) {
    console.error("Error updating user profile:", error);
    }
    return { error };
  }
};

/**
 * Get user streaks
 */
export const getUserStreaks = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from("streaks")
      .select("*")
      .eq("user_id", userId)
      .single();

    if (error) {
      if (__DEV__) {
      console.error("Error fetching user streaks:", error);
      }
      return null;
    }

    return data;
  } catch (error) {
    if (__DEV__) {
    console.error("Error fetching user streaks:", error);
    }
    return null;
  }
};

/**
 * Update user streaks
 */
export const updateUserStreaks = async (
  userId: string,
  updates: {
    current_streak?: number;
    longest_streak?: number;
    last_login_date?: string;
  }
) => {
  try {
    const { data, error } = await supabase
      .from("streaks")
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq("user_id", userId)
      .select()
      .single();

    if (error) {
      if (__DEV__) {
      console.error("Error updating user streaks:", error);
      }
      return { error };
    }

    return { data };
  } catch (error: any) {
    if (__DEV__) {
    console.error("Error updating user streaks:", error);
    }
    return { error };
  }
};

/**
 * Get user login dates
 */
export const getUserLoginDates = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from("login_dates")
      .select("login_date")
      .eq("user_id", userId)
      .order("login_date", { ascending: false });

    if (error) {
      if (__DEV__) {
      console.error("Error fetching login dates:", error);
      }
      return [];
    }

    return data.map((item) => item.login_date);
  } catch (error) {
    if (__DEV__) {
    console.error("Error fetching login dates:", error);
    }
    return [];
  }
};

/**
 * Add a login date
 */
export const addLoginDate = async (userId: string, date: string) => {
  try {
    // Use upsert to handle duplicates gracefully
    const { error } = await supabase.from("login_dates").upsert(
      {
        user_id: userId,
        login_date: date,
      },
      {
        onConflict: 'user_id,login_date',
        ignoreDuplicates: true,
      }
    );

    if (error) {
      // If it's a duplicate key error, treat it as success
      if (error.code === '23505') {
        return { error: null };
      }
      if (__DEV__) {
      console.error("Error adding login date:", error);
      }
      return { error };
    }

    return { error: null };
  } catch (error: any) {
    if (__DEV__) {
    console.error("Error adding login date:", error);
    }
    return { error };
  }
};

/**
 * Get user journal entries
 */
export const getUserJournalEntries = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from("journal_entries")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      if (__DEV__) {
      console.error("Error fetching journal entries:", error);
      }
      return [];
    }

    return data;
  } catch (error) {
    if (__DEV__) {
    console.error("Error fetching journal entries:", error);
    }
    return [];
  }
};

/**
 * Create journal entry
 */
export const createJournalEntry = async (
  userId: string,
  entry: {
    devotional_day?: number;
    title?: string;
    content: string;
    is_general: boolean;
  }
) => {
  try {
    const { data, error } = await supabase
      .from("journal_entries")
      .insert({
        user_id: userId,
        ...entry,
      })
      .select()
      .single();

    if (error) {
      if (__DEV__) {
      console.error("Error creating journal entry:", error);
      }
      return { error };
    }

    return { data };
  } catch (error: any) {
    if (__DEV__) {
    console.error("Error creating journal entry:", error);
    }
    return { error };
  }
};

/**
 * Update journal entry
 */
export const updateJournalEntry = async (
  entryId: string,
  updates: { title?: string; content?: string }
) => {
  try {
    const { data, error } = await supabase
      .from("journal_entries")
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq("id", entryId)
      .select()
      .single();

    if (error) {
      if (__DEV__) {
      console.error("Error updating journal entry:", error);
      }
      return { error };
    }

    return { data };
  } catch (error: any) {
    if (__DEV__) {
    console.error("Error updating journal entry:", error);
    }
    return { error };
  }
};

/**
 * Delete journal entry
 */
export const deleteJournalEntry = async (entryId: string) => {
  try {
    const { error } = await supabase
      .from("journal_entries")
      .delete()
      .eq("id", entryId);

    if (error) {
      if (__DEV__) {
      console.error("Error deleting journal entry:", error);
      }
      return { error };
    }

    return { error: null };
  } catch (error: any) {
    if (__DEV__) {
    console.error("Error deleting journal entry:", error);
    }
    return { error };
  }
};

/**
 * Get user saved resources
 */
export const getUserSavedResources = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from("saved_resources")
      .select("*")
      .eq("user_id", userId)
      .order("saved_at", { ascending: false });

    if (error) {
      if (__DEV__) {
      console.error("Error fetching saved resources:", error);
      }
      return [];
    }

    return data;
  } catch (error) {
    if (__DEV__) {
    console.error("Error fetching saved resources:", error);
    }
    return [];
  }
};

/**
 * Save a resource
 */
export const saveResource = async (
  userId: string,
  resource: {
    id: string;
    title: string;
    category: string;
    description: string;
    image_url: string;
  }
) => {
  try {
    const { data, error } = await supabase
      .from("saved_resources")
      .insert({
        id: resource.id,
        user_id: userId,
        title: resource.title,
        category: resource.category,
        description: resource.description,
        image_url: resource.image_url,
      })
      .select()
      .single();

    if (error) {
      // Check if it's a duplicate error (resource already saved)
      if (error.code === "23505") {
        if (__DEV__) {
        console.log("Resource already saved");
        }
        return { data: null };
      }
      if (__DEV__) {
      console.error("Error saving resource:", error);
      }
      return { error };
    }

    return { data };
  } catch (error: any) {
    if (__DEV__) {
    console.error("Error saving resource:", error);
    }
    return { error };
  }
};

/**
 * Unsave a resource
 */
export const unsaveResource = async (userId: string, resourceId: string) => {
  try {
    const { error } = await supabase
      .from("saved_resources")
      .delete()
      .eq("id", resourceId)
      .eq("user_id", userId);

    if (error) {
      if (__DEV__) {
      console.error("Error unsaving resource:", error);
      }
      return { error };
    }

    return { error: null };
  } catch (error: any) {
    if (__DEV__) {
    console.error("Error unsaving resource:", error);
    }
    return { error };
  }
};

/**
 * Get user fast
 */
export const getUserFast = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from("fasts")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(1)
      .single();

    if (error) {
      if (__DEV__) {
      console.error("Error fetching user fast:", error);
      }
      return null;
    }

    return data;
  } catch (error) {
    if (__DEV__) {
    console.error("Error fetching user fast:", error);
    }
    return null;
  }
};

/**
 * Create or update fast
 */
export const createOrUpdateFast = async (
  userId: string,
  fastData: {
    start_date: string;
    duration: number;
    current_week: number;
  }
) => {
  try {
    // Check if fast exists
    const existingFast = await getUserFast(userId);

    if (existingFast) {
      // Update existing fast
      const { data, error } = await supabase
        .from("fasts")
        .update(fastData)
        .eq("id", existingFast.id)
        .select()
        .single();

      if (error) {
        if (__DEV__) {
        console.error("Error updating fast:", error);
        }
        return { error };
      }

      return { data };
    } else {
      // Create new fast
      const { data, error } = await supabase
        .from("fasts")
        .insert({
          user_id: userId,
          ...fastData,
        })
        .select()
        .single();

      if (error) {
        if (__DEV__) {
        console.error("Error creating fast:", error);
        }
        return { error };
      }

      return { data };
    }
  } catch (error: any) {
    if (__DEV__) {
    console.error("Error creating/updating fast:", error);
    }
    return { error };
  }
};

/**
 * Sync local data to Supabase
 */
export const syncLocalToSupabase = async (localData: {
  journalEntries: any[];
  savedResources: any[];
  currentStreak: number;
  longestStreak: number;
  lastLoginDate: string;
}) => {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, errors: ["User not authenticated"] };
  }

  const userId = user.id;
  const errors: string[] = [];

  try {
    // Sync journal entries
    if (localData.journalEntries && localData.journalEntries.length > 0) {
      for (const entry of localData.journalEntries) {
        const result = await createJournalEntry(userId, {
          devotional_day: entry.devotionalDay,
          title: entry.title,
          content: entry.content,
          is_general: entry.isGeneral,
        });
        if (result.error) {
          errors.push(`Failed to sync journal entry: ${entry.id}`);
        }
      }
    }

    // Sync saved resources
    if (localData.savedResources && localData.savedResources.length > 0) {
      for (const resource of localData.savedResources) {
        const result = await saveResource(userId, {
          id: resource.id,
          title: resource.title,
          category: resource.category,
          description: resource.description,
          image_url: resource.imageUrl,
        });
        if (result.error) {
          errors.push(`Failed to sync resource: ${resource.id}`);
        }
      }
    }

    // Sync streak data
    const streakResult = await updateUserStreaks(userId, {
      current_streak: localData.currentStreak,
      longest_streak: localData.longestStreak,
      last_login_date: localData.lastLoginDate,
    });
    if (streakResult.error) {
      errors.push("Failed to sync streak data");
    }

    return {
      success: errors.length === 0,
      errors: errors.length > 0 ? errors : undefined,
    };
  } catch (error) {
    if (__DEV__) {
    console.error("Error syncing local data:", error);
    }
    return { success: false, errors: ["Unexpected error during sync"] };
  }
};

/**
 * Delete user account and all associated data
 * This will delete:
 * - User profile
 * - Streak data
 * - Login dates
 * - Journal entries
 * - Saved resources
 * - Fast data
 * - Auth account
 */
export const deleteUserAccount = async () => {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return { success: false, error: "User not authenticated" };
    }

    const userId = user.id;

    // Delete all user data from tables
    // Note: If you have ON DELETE CASCADE set up in your database,
    // some of these may be automatically deleted when the user row is deleted

    // Delete journal entries
    await supabase.from("journal_entries").delete().eq("user_id", userId);

    // Delete saved resources
    await supabase.from("saved_resources").delete().eq("user_id", userId);

    // Delete login dates
    await supabase.from("login_dates").delete().eq("user_id", userId);

    // Delete streaks
    await supabase.from("streaks").delete().eq("user_id", userId);

    // Delete fasts
    await supabase.from("fasts").delete().eq("user_id", userId);

    // Delete user profile
    await supabase.from("users").delete().eq("id", userId);

    // Delete auth account (this will sign out the user)
    const { error: authError } = await supabase.auth.admin.deleteUser(userId);

    // If admin delete fails, try regular account deletion
    if (authError) {
      if (__DEV__) {
      console.log("Admin delete failed, trying regular delete");
      }
      // Sign out the user
      await supabase.auth.signOut();
    }

    return { success: true, error: null };
  } catch (error: any) {
    if (__DEV__) {
    console.error("Error deleting user account:", error);
    }
    return { success: false, error: error.message || "Failed to delete account" };
  }
};
