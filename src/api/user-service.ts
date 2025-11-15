import { supabase } from "./supabase";
import * as FileSystem from 'expo-file-system';
import * as ImageManipulator from 'expo-image-manipulator';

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
 * Upload profile image to Supabase Storage with compression
 */
export const uploadProfileImage = async (imageUri: string): Promise<string | null> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      if (__DEV__) {
      console.error("No authenticated user");
      }
      return null;
    }

    // Validate file extension (security: only allow images)
    const fileExt = imageUri.split('.').pop()?.toLowerCase() || 'jpg';
    const allowedExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp'];

    if (!allowedExtensions.includes(fileExt)) {
      if (__DEV__) {
      console.error("Invalid file type. Only images are allowed.");
      }
      return null;
    }

    if (__DEV__) {
    console.log("Original image URI:", imageUri);
    }

    // Compress and resize image before upload
    const manipulatedImage = await ImageManipulator.manipulateAsync(
      imageUri,
      [
        // Resize to max 1024px width/height (maintains aspect ratio)
        { resize: { width: 1024 } }
      ],
      {
        // Compress with quality 0.8 (80%)
        compress: 0.8,
        format: ImageManipulator.SaveFormat.JPEG,
      }
    );

    if (__DEV__) {
      console.log("Compressed image URI:", manipulatedImage.uri);
      console.log("Original dimensions vs compressed:", {
        original: imageUri,
        compressed: manipulatedImage
      });
    }

    // Generate a unique filename with user ID prefix
    const fileName = `${user.id}/${Date.now()}.jpg`; // Always use .jpg after compression
    const filePath = fileName;

    if (__DEV__) {
    console.log("Uploading image to:", filePath);
    }

    // Read the compressed file as base64
    const base64 = await FileSystem.readAsStringAsync(manipulatedImage.uri, {
      encoding: FileSystem.EncodingType.Base64,
    });

    if (__DEV__) {
    console.log("Compressed base64 length:", base64.length);
    }

    // Basic size check (limit to ~5MB base64 = ~3.75MB actual)
    if (base64.length > 5 * 1024 * 1024) {
      if (__DEV__) {
      console.error("Image too large even after compression. Maximum size is 5MB.");
      }
      return null;
    }

    // Convert base64 to binary array
    const binaryString = atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }

    if (__DEV__) {
    console.log("Binary array size:", bytes.length, "bytes (~" + (bytes.length / 1024).toFixed(2) + " KB)");
    }

    // Upload to Supabase Storage using ArrayBuffer
    const { error } = await supabase.storage
      .from('profile-images')
      .upload(filePath, bytes.buffer, {
        contentType: 'image/jpeg',
        upsert: true, // Replace existing image
        cacheControl: '3600', // Cache for 1 hour
      });

    if (error) {
      if (__DEV__) {
      console.error("Error uploading image:", error);
      }
      return null;
    }

    if (__DEV__) {
    console.log("Upload successful, file path:", filePath);
    }

    // Get public URL - bucket must be public for this to work
    const { data: publicUrlData } = supabase.storage
      .from('profile-images')
      .getPublicUrl(filePath);

    const publicUrl = publicUrlData.publicUrl;
    if (__DEV__) {
    console.log("Generated public URL:", publicUrl);
    }

    // Verify the URL is valid
    if (!publicUrl || !publicUrl.startsWith('http')) {
      if (__DEV__) {
      console.error("Invalid public URL generated:", publicUrl);
      }
      return null;
    }

    return publicUrl;
  } catch (error) {
    if (__DEV__) {
    console.error("Error in uploadProfileImage:", error);
    }
    return null;
  }
};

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
      if (__DEV__) {
      console.error("Error fetching user profile:", error);
      }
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
    if (__DEV__) {
    console.error("Error in fetchUserProfile:", error);
    }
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
      if (__DEV__) {
      console.error("Error fetching streak data:", error);
      }
      return null;
    }

    return {
      currentStreak: data.current_streak || 0,
      longestStreak: data.longest_streak || 0,
      lastLoginDate: data.last_login_date || new Date().toISOString().split("T")[0],
    };
  } catch (error) {
    if (__DEV__) {
    console.error("Error in fetchStreakData:", error);
    }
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
      if (__DEV__) {
      console.error("No authenticated user");
      }
      return false;
    }

    // Input validation for security
    if (updates.firstName !== undefined) {
      if (updates.firstName.length > 100) {
        if (__DEV__) {
        console.error("First name too long (max 100 characters)");
        }
        return false;
      }
      if (updates.firstName.length === 0) {
        if (__DEV__) {
        console.error("First name cannot be empty");
        }
        return false;
      }
    }

    if (updates.lastName !== undefined && updates.lastName.length > 100) {
      if (__DEV__) {
      console.error("Last name too long (max 100 characters)");
      }
      return false;
    }

    if (updates.profileImageUrl !== undefined) {
      if (updates.profileImageUrl.length > 500) {
        if (__DEV__) {
        console.error("Profile image URL too long");
        }
        return false;
      }
      if (updates.profileImageUrl && !updates.profileImageUrl.startsWith('http')) {
        if (__DEV__) {
        console.error("Invalid profile image URL format");
        }
        return false;
      }
    }

    const updateData: any = {
      updated_at: new Date().toISOString(),
    };

    if (updates.firstName !== undefined) updateData.first_name = updates.firstName.trim();
    if (updates.lastName !== undefined) updateData.last_name = updates.lastName.trim();
    if (updates.profileImageUrl !== undefined) updateData.profile_image_url = updates.profileImageUrl;

    const { error } = await supabase
      .from("users")
      .update(updateData)
      .eq("id", user.id);

    if (error) {
      if (__DEV__) {
      console.error("Error updating user profile:", error);
      }
      return false;
    }

    return true;
  } catch (error) {
    if (__DEV__) {
    console.error("Error in updateUserProfile:", error);
    }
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
      if (__DEV__) {
      console.error("Error updating streak data:", error);
      }
      return false;
    }

    return true;
  } catch (error) {
    if (__DEV__) {
    console.error("Error in updateStreakData:", error);
    }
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

    if (__DEV__) {
    console.log(`📅 Fetching login dates for user ${user.id}...`);
    }
    const { data, error } = await supabase
      .from("login_dates")
      .select("login_date")
      .eq("user_id", user.id)
      .order("login_date", { ascending: true });

    if (error) {
      if (__DEV__) {
      console.error("❌ Error fetching login dates:", error);
      }
      return [];
    }

    const loginDates = data?.map(row => row.login_date) || [];
    if (__DEV__) {
    console.log(`✅ Fetched ${loginDates.length} login dates from Supabase:`, loginDates);
    }
    return loginDates;
  } catch (error) {
    if (__DEV__) {
    console.error("❌ Error in fetchLoginDates:", error);
    }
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

    // Use upsert with onConflict to handle duplicate key constraint gracefully
    // This prevents race conditions when multiple calls happen simultaneously
    if (__DEV__) {
    console.log(`Upserting login date ${date} for user ${user.id}`);
    }
    const { error } = await supabase
      .from("login_dates")
      .upsert(
        {
          user_id: user.id,
          login_date: date,
        },
        {
          onConflict: 'user_id,login_date',
          ignoreDuplicates: true, // Don't throw error if record already exists
        }
      );

    if (error) {
      // If it's a duplicate key error, treat it as success (date already exists)
      if (error.code === '23505') {
        if (__DEV__) {
        console.log(`Login date ${date} already exists for user ${user.id} - treating as success`);
        }
        return true;
      }
      // Log other errors
      if (__DEV__) {
      console.error("Error adding login date:", error);
      }
      return false;
    }

    if (__DEV__) {
    console.log(`✅ Successfully added login date ${date}`);
    }
    return true;
  } catch (error) {
    if (__DEV__) {
    console.error("Error in addLoginDate:", error);
    }
    return false;
  }
};
