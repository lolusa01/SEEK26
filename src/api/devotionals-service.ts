import { supabase } from "./supabase";
import { DevotionalData } from "../state/appStore";

/**
 * Parse date string in local timezone (prevents UTC offset issues)
 */
const parseLocalDate = (dateString: string): Date => {
  // Split the date string (format: YYYY-MM-DD)
  const [year, month, day] = dateString.split('-').map(Number);
  // Create date in local timezone at midnight (month is 0-indexed)
  return new Date(year, month - 1, day, 0, 0, 0, 0);
};

/**
 * Fetch all published devotionals from Supabase
 */
export const fetchDevotionals = async (): Promise<DevotionalData[]> => {
  try {
    const { data, error } = await supabase
      .from("devotionals")
      .select("*")
      .eq("is_published", true)
      .order("day", { ascending: true });

    if (error) {
      if (__DEV__) {
      console.error("Error fetching devotionals:", error);
      }
      return [];
    }

    if (!data || data.length === 0) {
      if (__DEV__) {
      console.log("No devotionals found in database");
      }
      return [];
    }

    // Transform database format to app format
    return data.map((devotional) => ({
      day: devotional.day,
      date: devotional.date,
      theme: devotional.theme,
      scripture: devotional.scripture,
      content: devotional.content,
      journalPrompt: devotional.journal_prompt,
      author: devotional.author,
      prayer: devotional.prayer,
      backgroundImage: devotional.background_image || "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=800&fit=crop",
      audioUrl: devotional.audio_url,
      videoUrl: devotional.video_url,
    }));
  } catch (error) {
    if (__DEV__) {
    console.error("Error in fetchDevotionals:", error);
    }
    return [];
  }
};

/**
 * Fetch a specific devotional by day
 */
export const fetchDevotionalByDay = async (day: number): Promise<DevotionalData | null> => {
  try {
    const { data, error } = await supabase
      .from("devotionals")
      .select("*")
      .eq("day", day)
      .eq("is_published", true)
      .single();

    if (error) {
      if (__DEV__) {
      console.error("Error fetching devotional by day:", error);
      }
      return null;
    }

    if (!data) {
      return null;
    }

    // Transform database format to app format
    return {
      day: data.day,
      date: data.date,
      theme: data.theme,
      scripture: data.scripture,
      content: data.content,
      journalPrompt: data.journal_prompt,
      author: data.author,
      prayer: data.prayer,
      backgroundImage: data.background_image || "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=800&fit=crop",
      audioUrl: data.audio_url,
      videoUrl: data.video_url,
    };
  } catch (error) {
    if (__DEV__) {
    console.error("Error in fetchDevotionalByDay:", error);
    }
    return null;
  }
};

/**
 * Get the current day's devotional based on fast start date
 */
export const fetchCurrentDayDevotional = async (fastStartDate: string): Promise<DevotionalData | null> => {
  try {
    const startDate = parseLocalDate(fastStartDate);
    const today = new Date();

    // Reset time to midnight for accurate day calculation
    startDate.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);

    const diffTime = today.getTime() - startDate.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const currentDay = diffDays + 1; // Day 1 is the start date
    const cappedDay = Math.max(1, Math.min(currentDay, 30)); // Clamp between 1 and 30

    return await fetchDevotionalByDay(cappedDay);
  } catch (error) {
    if (__DEV__) {
    console.error("Error in fetchCurrentDayDevotional:", error);
    }
    return null;
  }
};

/**
 * Get devotionals count (useful for checking if content is loaded)
 */
export const getDevotionalsCount = async (): Promise<number> => {
  try {
    const { count, error } = await supabase
      .from("devotionals")
      .select("*", { count: "exact", head: true })
      .eq("is_published", true);

    if (error) {
      if (__DEV__) {
      console.error("Error getting devotionals count:", error);
      }
      return 0;
    }

    return count || 0;
  } catch (error) {
    if (__DEV__) {
    console.error("Error in getDevotionalsCount:", error);
    }
    return 0;
  }
};
