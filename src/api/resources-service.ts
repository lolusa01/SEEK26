import { supabase } from "./supabase";
import { SavedResource } from "../state/appStore";

export interface Resource {
  id: string;
  resource_id: string;
  title: string;
  category: "Guide" | "Article" | "Media" | "Recipe" | "Downloads";
  description: string;
  image_url: string;
  content: string;
  media_embed_url?: string;
  duration?: string;
  download_url?: string;
  file_type?: string;
  file_size?: number;
  published: boolean;
  featured: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

/**
 * Fetch all published resources from the database
 */
export const fetchAllResources = async (): Promise<Resource[]> => {
  try {
    const { data, error } = await supabase
      .from("resources")
      .select("*")
      .eq("published", true)
      .order("created_at", { ascending: false });

    if (error) {
      if (__DEV__) {
        console.error("Error fetching resources:", error);
      }
      return [];
    }

    return data || [];
  } catch (error) {
    if (__DEV__) {
      console.error("Error in fetchAllResources:", error);
    }
    return [];
  }
};

/**
 * Fetch resources by category
 */
export const fetchResourcesByCategory = async (
  category: string
): Promise<Resource[]> => {
  try {
    const { data, error } = await supabase
      .from("resources")
      .select("*")
      .eq("published", true)
      .eq("category", category)
      .order("created_at", { ascending: false });

    if (error) {
      if (__DEV__) {
        console.error("Error fetching resources by category:", error);
      }
      return [];
    }

    return data || [];
  } catch (error) {
    if (__DEV__) {
      console.error("Error in fetchResourcesByCategory:", error);
    }
    return [];
  }
};

/**
 * Fetch all saved resources for the current user
 */
export const fetchSavedResources = async (): Promise<SavedResource[]> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      if (__DEV__) {
        console.error("No authenticated user");
      }
      return [];
    }

    const { data, error } = await supabase
      .from("saved_resources")
      .select("*")
      .eq("user_id", user.id)
      .order("saved_at", { ascending: false });

    if (error) {
      if (__DEV__) {
        console.error("Error fetching saved resources:", error);
      }
      return [];
    }

    // Transform database format to app format
    return (data || []).map((resource) => ({
      id: resource.id,
      title: resource.title,
      category: resource.category as "Guide" | "Article" | "Media" | "Recipe" | "Downloads",
      description: resource.description,
      imageUrl: resource.image_url,
      savedAt: resource.saved_at,
    }));
  } catch (error) {
    if (__DEV__) {
      console.error("Error in fetchSavedResources:", error);
    }
    return [];
  }
};

/**
 * Save a new resource
 */
export const saveResource = async (
  resource: SavedResource
): Promise<boolean> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      if (__DEV__) {
        console.error("No authenticated user");
      }
      return false;
    }

    // Validate that resource has an ID
    if (!resource.id) {
      if (__DEV__) {
        console.error("Cannot save resource: resource.id is null or undefined", resource);
      }
      return false;
    }

    if (__DEV__) {
      console.log("Saving resource with ID:", resource.id);
    }

    const { error } = await supabase
      .from("saved_resources")
      .insert({
        id: resource.id,
        user_id: user.id,
        title: resource.title,
        category: resource.category,
        description: resource.description,
        image_url: resource.imageUrl,
      });

    if (error) {
      // Check if it's a duplicate error (resource already saved)
      if (error.code === "23505") {
        if (__DEV__) {
          console.log("Resource already saved");
        }
        return true;
      }
      if (__DEV__) {
        console.error("Error saving resource:", error);
      }
      return false;
    }

    return true;
  } catch (error) {
    if (__DEV__) {
      console.error("Error in saveResource:", error);
    }
    return false;
  }
};

/**
 * Remove a saved resource
 */
export const unsaveResource = async (resourceId: string): Promise<boolean> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      if (__DEV__) {
        console.error("No authenticated user");
      }
      return false;
    }

    const { error } = await supabase
      .from("saved_resources")
      .delete()
      .eq("id", resourceId)
      .eq("user_id", user.id);

    if (error) {
      if (__DEV__) {
        console.error("Error unsaving resource:", error);
      }
      return false;
    }

    return true;
  } catch (error) {
    if (__DEV__) {
      console.error("Error in unsaveResource:", error);
    }
    return false;
  }
};

/**
 * Check if a resource is saved
 */
export const isResourceSaved = async (resourceId: string): Promise<boolean> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return false;
    }

    const { data, error } = await supabase
      .from("saved_resources")
      .select("id")
      .eq("id", resourceId)
      .eq("user_id", user.id)
      .single();

    if (error) {
      // Not found is not an error in this case
      if (error.code === "PGRST116") {
        return false;
      }
      if (__DEV__) {
        console.error("Error checking saved resource:", error);
      }
      return false;
    }

    return !!data;
  } catch (error) {
    if (__DEV__) {
      console.error("Error in isResourceSaved:", error);
    }
    return false;
  }
};
