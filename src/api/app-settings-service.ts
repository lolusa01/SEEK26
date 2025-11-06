import { supabase } from "./supabase";

export interface AppSetting {
  id: string;
  settingKey: string;
  settingValue: string;
  description?: string;
  updatedAt: string;
  createdAt: string;
}

/**
 * Fetch a specific app setting by key
 */
export const fetchAppSetting = async (key: string): Promise<string | null> => {
  try {
    const { data, error } = await supabase
      .from("app_settings")
      .select("setting_value")
      .eq("setting_key", key)
      .single();

    if (error) {
      console.error(`Error fetching app setting '${key}':`, error);
      return null;
    }

    return data?.setting_value || null;
  } catch (error) {
    console.error(`Error in fetchAppSetting for key '${key}':`, error);
    return null;
  }
};

/**
 * Fetch the welcome video URL
 */
export const fetchWelcomeVideoUrl = async (): Promise<string | null> => {
  return fetchAppSetting("welcome_video_url");
};

/**
 * Fetch all app settings (useful for caching)
 */
export const fetchAllAppSettings = async (): Promise<Record<string, string>> => {
  try {
    const { data, error } = await supabase
      .from("app_settings")
      .select("setting_key, setting_value");

    if (error) {
      console.error("Error fetching app settings:", error);
      return {};
    }

    // Convert array to key-value object
    const settings: Record<string, string> = {};
    data?.forEach((setting) => {
      settings[setting.setting_key] = setting.setting_value;
    });

    return settings;
  } catch (error) {
    console.error("Error in fetchAllAppSettings:", error);
    return {};
  }
};
