import { supabase } from "./supabase";
import * as AppleAuthentication from "expo-apple-authentication";
import * as WebBrowser from "expo-web-browser";
import * as Linking from "expo-linking";

// Complete the web authentication flow
WebBrowser.maybeCompleteAuthSession();

export interface AuthError {
  message: string;
  status?: number;
}

export interface AuthResult {
  data?: any;
  error?: AuthError;
}

/**
 * Sign up with email and password
 */
export const signUpWithEmail = async (
  email: string,
  password: string,
  firstName: string,
  lastName?: string
): Promise<AuthResult> => {
  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          first_name: firstName,
          last_name: lastName || "",
        },
      },
    });

    if (error) {
      return { error: { message: error.message } };
    }

    // Create user profile in public.users table
    if (data.user) {
      const { error: profileError } = await supabase.from("users").insert({
        id: data.user.id,
        email: data.user.email,
        first_name: firstName,
        last_name: lastName || "",
      });

      if (profileError) {
        console.error("Error creating user profile:", profileError);
        
        // If RLS error, return helpful message
        if (profileError.code === "42501") {
          return { 
            error: { 
              message: "Database configuration error. Please contact support or run the database setup script." 
            } 
          };
        }
      }

      // Initialize streak data
      const { error: streakError } = await supabase.from("streaks").insert({
        user_id: data.user.id,
        current_streak: 0,
        longest_streak: 0,
        last_login_date: new Date().toISOString().split("T")[0],
      });

      if (streakError) {
        console.error("Error creating streak data:", streakError);
        // Don't fail registration if streak creation fails
      }
    }

    return { data };
  } catch (error: any) {
    return { error: { message: error.message || "An unexpected error occurred" } };
  }
};

/**
 * Sign in with email and password
 */
export const signInWithEmail = async (
  email: string,
  password: string
): Promise<AuthResult> => {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return { error: { message: error.message } };
    }

    return { data };
  } catch (error: any) {
    return { error: { message: error.message || "An unexpected error occurred" } };
  }
};

/**
 * Sign in with Google
 */
export const signInWithGoogle = async (): Promise<AuthResult> => {
  try {
    // Use the app's custom URL scheme for redirect
    const redirectUrl = Linking.createURL("auth/callback");
    
    console.log("Redirect URL:", redirectUrl);

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: redirectUrl,
        skipBrowserRedirect: false,
      },
    });

    if (error) {
      return { error: { message: error.message } };
    }

    // Open the OAuth URL
    if (data.url) {
      const result = await WebBrowser.openAuthSessionAsync(
        data.url,
        redirectUrl
      );

      if (result.type === "success" && result.url) {
        // Parse the URL to extract tokens
        const url = result.url;
        
        // Tokens can be in URL hash (#) or query (?)
        const hashParams = url.includes("#") 
          ? new URLSearchParams(url.split("#")[1]) 
          : null;
        const queryParams = url.includes("?") 
          ? new URLSearchParams(url.split("?")[1]) 
          : null;

        const accessToken = 
          hashParams?.get("access_token") || 
          queryParams?.get("access_token");
        const refreshToken = 
          hashParams?.get("refresh_token") || 
          queryParams?.get("refresh_token");

        console.log("OAuth result:", { hasAccessToken: !!accessToken, hasRefreshToken: !!refreshToken });

        if (accessToken && refreshToken) {
          const { data: sessionData, error: sessionError } =
            await supabase.auth.setSession({
              access_token: accessToken,
              refresh_token: refreshToken,
            });

          if (sessionError) {
            return { error: { message: sessionError.message } };
          }

          // Create user profile if it doesn't exist
          if (sessionData.user) {
            await createUserProfileIfNeeded(sessionData.user);
          }

          return { data: sessionData };
        }
        
        return { error: { message: "Could not extract authentication tokens from redirect" } };
      }

      if (result.type === "cancel") {
        return { error: { message: "Authentication was cancelled" } };
      }

      return { error: { message: "Authentication failed or was cancelled" } };
    }

    return { error: { message: "Failed to get OAuth URL from Supabase" } };
  } catch (error: any) {
    console.error("Google OAuth error:", error);
    return { error: { message: error.message || "An unexpected error occurred" } };
  }
};

/**
 * Sign in with Apple
 */
export const signInWithApple = async (): Promise<AuthResult> => {
  try {
    const credential = await AppleAuthentication.signInAsync({
      requestedScopes: [
        AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
        AppleAuthentication.AppleAuthenticationScope.EMAIL,
      ],
    });

    if (credential.identityToken) {
      const { data, error } = await supabase.auth.signInWithIdToken({
        provider: "apple",
        token: credential.identityToken,
      });

      if (error) {
        return { error: { message: error.message } };
      }

      // Create user profile if it doesn't exist
      await createUserProfileIfNeeded(data.user, {
        firstName: credential.fullName?.givenName || undefined,
      });

      return { data };
    }

    return { error: { message: "No identity token received from Apple" } };
  } catch (error: any) {
    if (error.code === "ERR_REQUEST_CANCELED") {
      return { error: { message: "Apple sign in was cancelled" } };
    }
    return { error: { message: error.message || "An unexpected error occurred" } };
  }
};

/**
 * Sign in with Facebook
 */
export const signInWithFacebook = async (): Promise<AuthResult> => {
  try {
    const redirectUrl = Linking.createURL("/");

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "facebook",
      options: {
        redirectTo: redirectUrl,
        skipBrowserRedirect: false,
      },
    });

    if (error) {
      return { error: { message: error.message } };
    }

    // Open the OAuth URL
    if (data.url) {
      const result = await WebBrowser.openAuthSessionAsync(
        data.url,
        redirectUrl
      );

      if (result.type === "success") {
        const url = result.url;
        const params = new URLSearchParams(url.split("#")[1]);
        const accessToken = params.get("access_token");
        const refreshToken = params.get("refresh_token");

        if (accessToken && refreshToken) {
          const { data: sessionData, error: sessionError } =
            await supabase.auth.setSession({
              access_token: accessToken,
              refresh_token: refreshToken,
            });

          if (sessionError) {
            return { error: { message: sessionError.message } };
          }

          // Create user profile if it doesn't exist
          await createUserProfileIfNeeded(sessionData.user);

          return { data: sessionData };
        }
      }

      return { error: { message: "Authentication was cancelled or failed" } };
    }

    return { error: { message: "Failed to get OAuth URL" } };
  } catch (error: any) {
    return { error: { message: error.message || "An unexpected error occurred" } };
  }
};

/**
 * Sign out
 */
export const signOut = async (): Promise<AuthResult> => {
  try {
    const { error } = await supabase.auth.signOut();

    if (error) {
      return { error: { message: error.message } };
    }

    return { data: { success: true } };
  } catch (error: any) {
    return { error: { message: error.message || "An unexpected error occurred" } };
  }
};

/**
 * Reset password
 */
export const resetPassword = async (email: string): Promise<AuthResult> => {
  try {
    const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: Linking.createURL("/reset-password"),
    });

    if (error) {
      return { error: { message: error.message } };
    }

    return { data };
  } catch (error: any) {
    return { error: { message: error.message || "An unexpected error occurred" } };
  }
};

/**
 * Helper function to create user profile if it doesn't exist
 */
const createUserProfileIfNeeded = async (
  user: any,
  options?: { firstName?: string }
) => {
  if (!user) return;

  // Check if profile exists
  const { data: existingProfile } = await supabase
    .from("users")
    .select("id")
    .eq("id", user.id)
    .single();

  if (!existingProfile) {
    // Create profile
    const firstName =
      options?.firstName ||
      user.user_metadata?.first_name ||
      user.user_metadata?.full_name?.split(" ")[0] ||
      "Friend";

    await supabase.from("users").insert({
      id: user.id,
      email: user.email,
      first_name: firstName,
    });

    // Initialize streak data
    await supabase.from("streaks").insert({
      user_id: user.id,
      current_streak: 0,
      longest_streak: 0,
      last_login_date: new Date().toISOString().split("T")[0],
    });
  }
};

/**
 * Get current session
 */
export const getSession = async () => {
  try {
    const { data, error } = await supabase.auth.getSession();

    if (error) {
      return { error: { message: error.message } };
    }

    return { data };
  } catch (error: any) {
    return { error: { message: error.message || "An unexpected error occurred" } };
  }
};

/**
 * Get current user
 */
export const getCurrentUser = async () => {
  try {
    const { data, error } = await supabase.auth.getUser();

    if (error) {
      return { error: { message: error.message } };
    }

    return { data };
  } catch (error: any) {
    return { error: { message: error.message || "An unexpected error occurred" } };
  }
};
