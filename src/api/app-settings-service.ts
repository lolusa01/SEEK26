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
      // Silently return null if table doesn't exist (PGRST205) or no data found
      // This is expected when the app_settings table hasn't been created yet
      if (error.code === "PGRST205" || error.code === "PGRST116") {
        return null;
      }
      if (__DEV__) {
        console.error(`Error fetching app setting '${key}':`, error);
      }
      return null;
    }

    return data?.setting_value || null;
  } catch (error) {
    // Silently handle errors - app_settings is an optional feature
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
      // Silently return empty object if table doesn't exist
      if (error.code === "PGRST205") {
        return {};
      }
      if (__DEV__) {
        console.error("Error fetching app settings:", error);
      }
      return {};
    }

    // Convert array to key-value object
    const settings: Record<string, string> = {};
    data?.forEach((setting) => {
      settings[setting.setting_key] = setting.setting_value;
    });

    return settings;
  } catch (error) {
    // Silently handle errors - app_settings is an optional feature
    return {};
  }
};
