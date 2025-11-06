import { supabase } from "./supabase";
import { JourneyType, FastConfig, FastingItem } from "../state/appStore";

/**
 * Fetch user's fast configuration from Supabase
 */
export const fetchFastConfig = async (): Promise<{
  fastConfig: FastConfig;
  fastStartDate: string;
  fastDuration: number;
  currentWeek: number;
  fastingItems: FastingItem[];
} | null> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      console.error("No authenticated user");
      return null;
    }

    // Fetch the most recent fast for this user
    const { data: fastData, error: fastError } = await supabase
      .from("fasts")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .single();

    if (fastError) {
      // If no fast exists yet, return null (user hasn't completed setup)
      if (fastError.code === "PGRST116") {
        console.log("No fast found for user - they haven't completed setup");
        return null;
      }
      console.error("Error fetching fast config:", fastError);
      return null;
    }

    if (!fastData) {
      return null;
    }

    // Fetch fasting items for this fast
    const { data: itemsData, error: itemsError } = await supabase
      .from("fasting_items")
      .select("*")
      .eq("fast_id", fastData.id)
      .order("week", { ascending: true });

    if (itemsError) {
      console.error("Error fetching fasting items:", itemsError);
    }

    // Transform database format to app format
    const fastingItems: FastingItem[] = (itemsData || []).map((item) => ({
      id: item.id,
      name: item.name,
      category: item.category as "Food" | "Finances" | "Focus",
      week: item.week,
      icon: item.icon,
      isAction: item.is_action || false,
    }));

    return {
      fastConfig: {
        journeyType: fastData.journey_type as JourneyType | null,
        hasCompletedSetup: fastData.has_completed_setup,
        hasSeenWelcome: fastData.has_seen_welcome,
        hasSeenWelcomeVideo: fastData.has_seen_welcome_video || false,
        areas: fastData.areas || [],
        isPreset: fastData.is_preset,
        customItems: fastingItems.length > 0 ? fastingItems : undefined,
      },
      fastStartDate: fastData.start_date,
      fastDuration: fastData.duration,
      currentWeek: fastData.current_week,
      fastingItems,
    };
  } catch (error) {
    console.error("Error in fetchFastConfig:", error);
    return null;
  }
};

/**
 * Save or update user's fast configuration in Supabase
 */
export const saveFastConfig = async (
  fastConfig: FastConfig,
  fastStartDate: string,
  fastDuration: number,
  currentWeek: number,
  fastingItems: FastingItem[]
): Promise<boolean> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      console.error("No authenticated user");
      return false;
    }

    // Check if fast already exists
    const { data: existingFast, error: fetchError } = await supabase
      .from("fasts")
      .select("id")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (fetchError && fetchError.code !== "PGRST116") {
      console.error("Error checking existing fast:", fetchError);
      return false;
    }

    let fastId: string;

    if (existingFast) {
      // Update existing fast
      const { data: updatedFast, error: updateError } = await supabase
        .from("fasts")
        .update({
          start_date: fastStartDate,
          duration: fastDuration,
          current_week: currentWeek,
          journey_type: fastConfig.journeyType,
          has_completed_setup: fastConfig.hasCompletedSetup,
          has_seen_welcome: fastConfig.hasSeenWelcome,
          areas: fastConfig.areas,
          is_preset: fastConfig.isPreset,
          updated_at: new Date().toISOString(),
        })
        .eq("id", existingFast.id)
        .select("id")
        .single();

      if (updateError) {
        console.error("Error updating fast:", updateError);
        return false;
      }

      fastId = updatedFast.id;

      // Delete old fasting items
      await supabase
        .from("fasting_items")
        .delete()
        .eq("fast_id", fastId);
    } else {
      // Create new fast
      const { data: newFast, error: createError } = await supabase
        .from("fasts")
        .insert({
          user_id: user.id,
          start_date: fastStartDate,
          duration: fastDuration,
          current_week: currentWeek,
          journey_type: fastConfig.journeyType,
          has_completed_setup: fastConfig.hasCompletedSetup,
          has_seen_welcome: fastConfig.hasSeenWelcome,
          areas: fastConfig.areas,
          is_preset: fastConfig.isPreset,
        })
        .select("id")
        .single();

      if (createError) {
        console.error("Error creating fast:", createError);
        return false;
      }

      fastId = newFast.id;
    }

    // Insert fasting items
    if (fastingItems.length > 0) {
      const itemsToInsert = fastingItems.map((item) => ({
        user_id: user.id,
        fast_id: fastId,
        name: item.name,
        category: item.category,
        week: item.week,
        icon: item.icon,
        is_action: item.isAction || false,
      }));

      const { error: itemsError } = await supabase
        .from("fasting_items")
        .insert(itemsToInsert);

      if (itemsError) {
        console.error("Error inserting fasting items:", itemsError);
        // Don't return false - fast was saved, just items failed
      }
    }

    return true;
  } catch (error) {
    console.error("Error in saveFastConfig:", error);
    return false;
  }
};

/**
 * Update only the has_completed_setup flag
 */
export const markSetupComplete = async (): Promise<boolean> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      console.error("No authenticated user");
      return false;
    }

    const { error } = await supabase
      .from("fasts")
      .update({ 
        has_completed_setup: true,
        updated_at: new Date().toISOString(),
      })
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1);

    if (error) {
      console.error("Error marking setup complete:", error);
      return false;
    }

    return true;
  } catch (error) {
    console.error("Error in markSetupComplete:", error);
    return false;
  }
};

/**
 * Update only the has_seen_welcome flag
 */
export const markWelcomeSeen = async (): Promise<boolean> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      console.error("No authenticated user");
      return false;
    }

    // Check if fast exists first
    const { data: existingFast, error: fetchError } = await supabase
      .from("fasts")
      .select("id")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (fetchError && fetchError.code !== "PGRST116") {
      console.error("Error checking existing fast:", fetchError);
      return false;
    }

    if (existingFast) {
      // Update existing fast
      const { error } = await supabase
        .from("fasts")
        .update({
          has_seen_welcome: true,
          updated_at: new Date().toISOString(),
        })
        .eq("id", existingFast.id);

      if (error) {
        console.error("Error marking welcome as seen:", error);
        return false;
      }
    } else {
      // Create a placeholder fast record with just has_seen_welcome set
      // This will be fully populated when setup is completed
      const { error: createError } = await supabase
        .from("fasts")
        .insert({
          user_id: user.id,
          has_seen_welcome: true,
          has_completed_setup: false,
          start_date: new Date().toISOString(),
          duration: 30,
          current_week: 1,
          journey_type: null,
          areas: [],
          is_preset: false,
        });

      if (createError) {
        console.error("Error creating fast record:", createError);
        return false;
      }

      console.log("Created placeholder fast record with has_seen_welcome=true");
    }

    return true;
  } catch (error) {
    console.error("Error in markWelcomeSeen:", error);
    return false;
  }
};

/**
 * Update only the has_seen_welcome_video flag
 */
export const markWelcomeVideoSeen = async (): Promise<boolean> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      console.error("No authenticated user");
      return false;
    }

    // Check if fast exists first
    const { data: existingFast, error: fetchError } = await supabase
      .from("fasts")
      .select("id")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (fetchError && fetchError.code !== "PGRST116") {
      console.error("Error checking existing fast:", fetchError);
      return false;
    }

    if (existingFast) {
      // Update existing fast
      const { error } = await supabase
        .from("fasts")
        .update({
          has_seen_welcome_video: true,
          updated_at: new Date().toISOString(),
        })
        .eq("id", existingFast.id);

      if (error) {
        console.error("Error marking welcome video as seen:", error);
        return false;
      }
    } else {
      // Create a placeholder fast record with just has_seen_welcome_video set
      const { error: createError } = await supabase
        .from("fasts")
        .insert({
          user_id: user.id,
          has_seen_welcome_video: true,
          has_completed_setup: false,
          start_date: new Date().toISOString(),
          duration: 30,
          current_week: 1,
          journey_type: null,
          areas: [],
          is_preset: false,
        });

      if (createError) {
        console.error("Error creating fast record:", createError);
        return false;
      }

      console.log("Created placeholder fast record with has_seen_welcome_video=true");
    }

    return true;
  } catch (error) {
    console.error("Error in markWelcomeVideoSeen:", error);
    return false;
  }
};

