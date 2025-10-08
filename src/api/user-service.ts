import { supabase } from "./supabase";

export interface UserData {
  id: string;
  email: string;
  firstName: string;
  lastName?: string;
  profileImageUrl?: string;
}

export interface StreakData {
  currentStreak: number;
  longestStreak: number;
  lastLoginDate: string;
}

/**
 * Fetch current user profile data
 */
export const fetchUserProfile = async (): Promise<UserData | null> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      // No error log - this is expected during logout
      return null;
    }

    const { data, error } = await supabase
      .from("users")
      .select("*")
      .eq("id", user.id)
      .single();

    if (error) {
      console.error("Error fetching user profile:", error);
      return null;
    }

    return {
      id: data.id,
      email: data.email,
      firstName: data.first_name || "",
      lastName: data.last_name || "",
      profileImageUrl: data.profile_image_url,
    };
  } catch (error) {
    console.error("Error in fetchUserProfile:", error);
    return null;
  }
};

/**
 * Fetch current user streak data
 */
export const fetchStreakData = async (): Promise<StreakData | null> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      // No error log - this is expected during logout
      return null;
    }

    const { data, error } = await supabase
      .from("streaks")
      .select("*")
      .eq("user_id", user.id)
      .single();

    if (error) {
      console.error("Error fetching streak data:", error);
      return null;
    }

    return {
      currentStreak: data.current_streak || 0,
      longestStreak: data.longest_streak || 0,
      lastLoginDate: data.last_login_date || new Date().toISOString().split("T")[0],
    };
  } catch (error) {
    console.error("Error in fetchStreakData:", error);
    return null;
  }
};

/**
 * Update user profile
 */
export const updateUserProfile = async (updates: {
  firstName?: string;
  lastName?: string;
  profileImageUrl?: string;
}): Promise<boolean> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      console.error("No authenticated user");
      return false;
    }

    const updateData: any = {
      updated_at: new Date().toISOString(),
    };

    if (updates.firstName !== undefined) updateData.first_name = updates.firstName;
    if (updates.lastName !== undefined) updateData.last_name = updates.lastName;
    if (updates.profileImageUrl !== undefined) updateData.profile_image_url = updates.profileImageUrl;

    const { error } = await supabase
      .from("users")
      .update(updateData)
      .eq("id", user.id);

    if (error) {
      console.error("Error updating user profile:", error);
      return false;
    }

    return true;
  } catch (error) {
    console.error("Error in updateUserProfile:", error);
    return false;
  }
};

/**
 * Update streak data
 */
export const updateStreakData = async (streakData: {
  currentStreak?: number;
  longestStreak?: number;
  lastLoginDate?: string;
}): Promise<boolean> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      // No error log - this is expected during logout
      return false;
    }

    const updateData: any = {
      updated_at: new Date().toISOString(),
    };

    if (streakData.currentStreak !== undefined) updateData.current_streak = streakData.currentStreak;
    if (streakData.longestStreak !== undefined) updateData.longest_streak = streakData.longestStreak;
    if (streakData.lastLoginDate !== undefined) updateData.last_login_date = streakData.lastLoginDate;

    const { error } = await supabase
      .from("streaks")
      .update(updateData)
      .eq("user_id", user.id);

    if (error) {
      console.error("Error updating streak data:", error);
      return false;
    }

    return true;
  } catch (error) {
    console.error("Error in updateStreakData:", error);
    return false;
  }
};

/**
 * Fetch user login dates from Supabase
 */
export const fetchLoginDates = async (): Promise<string[]> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      // No error log - this is expected during logout
      return [];
    }

    const { data, error } = await supabase
      .from("login_dates")
      .select("login_date")
      .eq("user_id", user.id)
      .order("login_date", { ascending: true });

    if (error) {
      console.error("Error fetching login dates:", error);
      return [];
    }

    return data?.map(row => row.login_date) || [];
  } catch (error) {
    console.error("Error in fetchLoginDates:", error);
    return [];
  }
};

/**
 * Add a login date to Supabase
 */
export const addLoginDate = async (date: string): Promise<boolean> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      // No error log - this is expected during logout
      return false;
    }

    // Check if the date already exists
    const { data: existing } = await supabase
      .from("login_dates")
      .select("id")
      .eq("user_id", user.id)
      .eq("login_date", date)
      .single();

    if (existing) {
      // Date already exists, no need to insert
      return true;
    }

    const { error } = await supabase
      .from("login_dates")
      .insert({
        user_id: user.id,
        login_date: date,
      });

    if (error) {
      console.error("Error adding login date:", error);
      return false;
    }

    return true;
  } catch (error) {
    console.error("Error in addLoginDate:", error);
    return false;
  }
};
