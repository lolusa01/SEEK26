import { supabase } from "./supabase";

export interface PrayerCall {
  id: string;
  title: string;
  description?: string;
  callDate: string;
  callTime?: string;

  // Section assignment
  section: 'archive' | 'dedicated';

  // Live call information
  zoomUrl?: string;
  phoneNumber?: string;
  meetingId?: string;
  passcode?: string;

  // Archive information
  isArchived: boolean;
  recordingUrl?: string;
  audioUrl?: string;
  videoUrl?: string;
  transcriptUrl?: string;
  notes?: string;

  // Metadata
  duration?: string;
  participantCount?: number;
  topics?: string[];

  // Display control
  published: boolean;
  featured?: boolean;

  createdAt: string;
  updatedAt: string;
}

/**
 * Fetch all published archived prayer calls (recordings)
 */
export const fetchArchivedPrayerCalls = async (): Promise<PrayerCall[]> => {
  try {
    const { data, error } = await supabase
      .from("prayer_calls")
      .select("*")
      .eq("published", true)
      .eq("is_archived", true)
      .eq("section", "archive")
      .not("audio_url", "is", null) // Only get calls with audio
      .order("call_date", { ascending: false });

    if (error) {
      console.error("Error fetching archived prayer calls:", error);
      return [];
    }

    return (data || []).map(transformPrayerCall);
  } catch (error) {
    console.error("Error in fetchArchivedPrayerCalls:", error);
    return [];
  }
};

/**
 * Fetch current/upcoming prayer call information
 */
export const fetchCurrentPrayerCall = async (): Promise<PrayerCall | null> => {
  try {
    const today = new Date().toISOString().split('T')[0];

    const { data, error } = await supabase
      .from("prayer_calls")
      .select("*")
      .eq("published", true)
      .eq("is_archived", false)
      .gte("call_date", today)
      .order("call_date", { ascending: true })
      .limit(1)
      .maybeSingle();

    if (error) {
      console.error("Error fetching current prayer call:", error);
      return null;
    }

    return data ? transformPrayerCall(data) : null;
  } catch (error) {
    console.error("Error in fetchCurrentPrayerCall:", error);
    return null;
  }
};

/**
 * Fetch featured/dedicated prayer recordings
 */
export const fetchFeaturedPrayers = async (): Promise<PrayerCall[]> => {
  try {
    const { data, error } = await supabase
      .from("prayer_calls")
      .select("*")
      .eq("published", true)
      .eq("section", "dedicated")
      .not("audio_url", "is", null)
      .order("call_date", { ascending: false })
      .limit(10);

    if (error) {
      console.error("Error fetching featured prayers:", error);
      return [];
    }

    return (data || []).map(transformPrayerCall);
  } catch (error) {
    console.error("Error in fetchFeaturedPrayers:", error);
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
    description: data.description,
    callDate: data.call_date,
    callTime: data.call_time,
    section: data.section || 'archive',
    zoomUrl: data.zoom_url,
    phoneNumber: data.phone_number,
    meetingId: data.meeting_id,
    passcode: data.passcode,
    isArchived: data.is_archived,
    recordingUrl: data.recording_url,
    audioUrl: data.audio_url,
    videoUrl: data.video_url,
    transcriptUrl: data.transcript_url,
    notes: data.notes,
    duration: data.duration,
    participantCount: data.participant_count,
    topics: data.topics,
    published: data.published,
    featured: data.featured,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  };
}
