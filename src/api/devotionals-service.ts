import { supabase } from "./supabase";
import { DevotionalData } from "../state/appStore";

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
      console.error("Error fetching devotionals:", error);
      return [];
    }

    if (!data || data.length === 0) {
      console.log("No devotionals found in database");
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
    console.error("Error in fetchDevotionals:", error);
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
      console.error("Error fetching devotional by day:", error);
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
    console.error("Error in fetchDevotionalByDay:", error);
    return null;
  }
};

/**
 * Get the current day's devotional based on fast start date
 */
export const fetchCurrentDayDevotional = async (fastStartDate: string): Promise<DevotionalData | null> => {
  try {
    const startDate = new Date(fastStartDate);
    const today = new Date();
    const diffTime = Math.abs(today.getTime() - startDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const currentDay = Math.min(diffDays, 30); // Cap at 30 days

    return await fetchDevotionalByDay(currentDay);
  } catch (error) {
    console.error("Error in fetchCurrentDayDevotional:", error);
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
      console.error("Error getting devotionals count:", error);
      return 0;
    }

    return count || 0;
  } catch (error) {
    console.error("Error in getDevotionalsCount:", error);
    return 0;
  }
};
