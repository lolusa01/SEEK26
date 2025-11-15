import { supabase } from "./supabase";

export interface PrayerCall {
  id: string;
  title: string;
  audioUrl?: string;
  videoUrl?: string;
  duration: string;
  callDate: string;
  day?: number;
  section: 'archive' | 'dedicated';
  createdAt: string;
}

/**
 * Fetch all archived prayer calls (recordings)
 */
export const fetchArchivedPrayerCalls = async (): Promise<PrayerCall[]> => {
  try {
    const { data, error } = await supabase
      .from("prayer_calls_simple")
      .select("*")
      .eq("section", "archive")
      .order("call_date", { ascending: false });

    if (error) {
      if (__DEV__) {
      console.error("Error fetching archived prayer calls:", error);
      }
      return [];
    }

    return (data || []).map(transformPrayerCall);
  } catch (error) {
    if (__DEV__) {
    console.error("Error in fetchArchivedPrayerCalls:", error);
    }
    return [];
  }
};

/**
 * Fetch featured/dedicated prayer recordings
 */
export const fetchFeaturedPrayers = async (): Promise<PrayerCall[]> => {
  try {
    const { data, error } = await supabase
      .from("prayer_calls_simple")
      .select("*")
      .eq("section", "dedicated")
      .order("call_date", { ascending: false })
      .limit(10);

    if (error) {
      if (__DEV__) {
      console.error("Error fetching featured prayers:", error);
      }
      return [];
    }

    return (data || []).map(transformPrayerCall);
  } catch (error) {
    if (__DEV__) {
    console.error("Error in fetchFeaturedPrayers:", error);
    }
    return [];
  }
};

/**
 * Transform database format to app format
 */
function transformPrayerCall(data: any): PrayerCall {
  return {
    id: data.id,
    title: data.title,
    audioUrl: data.audio_url,
    videoUrl: data.video_url,
    duration: data.duration,
    callDate: data.call_date,
    day: data.day,
    section: data.section || 'archive',
    createdAt: data.created_at,
  };
}
