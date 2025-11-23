import { supabase } from "./supabase";
import * as AppleAuthentication from "expo-apple-authentication";
import * as WebBrowser from "expo-web-browser";
import { validatePasswordStrength } from "../utils/passwordValidation";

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
 * Resend verification email for signup
 */
export const resendVerificationEmail = async (email: string): Promise<AuthResult> => {
  try {
    const { data, error } = await supabase.auth.resend({
      type: "signup",
      email,
      // Intentionally omit emailRedirectTo to default to Supabase Site URL
    } as any);

    if (error) return { error: { message: error.message } };
    return { data };
  } catch (error: any) {
    return { error: { message: error.message || "Failed to resend verification email" } };
  }
};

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
    // Validate password strength
    const passwordValidation = validatePasswordStrength(password);
    if (!passwordValidation.isValid) {
      return {
        error: {
          message: `Password is not strong enough:\n${passwordValidation.errors.join("\n")}`,
        },
      };
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return { error: { message: "Invalid email format" } };
    }

    // Validate first name
    if (!firstName || firstName.trim().length === 0) {
      return { error: { message: "First name is required" } };
    }

    if (firstName.length > 100) {
      return { error: { message: "First name is too long (max 100 characters)" } };
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          first_name: firstName,
          last_name: lastName || "",
        }
        // Intentionally omitting emailRedirectTo to use Supabase Site URL
      },
    });

    if (error) {
      return { error: { message: error.message } };
    }

    // User profile and streak data are automatically created by database trigger
    // No manual insertion needed here
    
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
    // Use explicit URL scheme for redirect
    const redirectUrl = "seekapp://auth/callback";
    
    if (__DEV__) {
    console.log("Starting Google OAuth flow...");
    }
    if (__DEV__) {
    console.log("Redirect URL:", redirectUrl);
    }

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: redirectUrl,
        skipBrowserRedirect: false,
      },
    });

    if (error) {
      if (__DEV__) {
      console.error("OAuth initialization error:", error);
      }
      return { error: { message: error.message } };
    }

    // Open the OAuth URL
    if (data.url) {
      if (__DEV__) {
      console.log("Opening OAuth URL in browser...");
      }
      
      try {
        const result = await WebBrowser.openAuthSessionAsync(
          data.url,
          redirectUrl
        );

        if (__DEV__) {
        console.log("WebBrowser result type:", result.type);
        }

        if (result.type === "success" && result.url) {
          if (__DEV__) {
          console.log("OAuth success, parsing URL...");
          }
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

          if (__DEV__) {
          console.log("OAuth result:", { hasAccessToken: !!accessToken, hasRefreshToken: !!refreshToken });
          }

          if (accessToken && refreshToken) {
            if (__DEV__) {
            console.log("Setting session with tokens...");
            }
            const { data: sessionData, error: sessionError } =
              await supabase.auth.setSession({
                access_token: accessToken,
                refresh_token: refreshToken,
              });

            if (sessionError) {
              if (__DEV__) {
              console.error("Session error:", sessionError);
              }
              return { error: { message: sessionError.message } };
            }

            // Create user profile if it doesn't exist
            if (sessionData.user) {
              if (__DEV__) {
              console.log("Creating user profile if needed...");
              }
              await createUserProfileIfNeeded(sessionData.user);
            }

            if (__DEV__) {
            console.log("Google OAuth login successful!");
            }
            return { data: sessionData };
          }
          
          return { error: { message: "Could not extract authentication tokens from redirect" } };
        }

        if (result.type === "cancel") {
          if (__DEV__) {
          console.log("User cancelled OAuth");
          }
          return { error: { message: "Authentication was cancelled" } };
        }

        if (result.type === "dismiss") {
          if (__DEV__) {
          console.log("OAuth browser dismissed");
          }
          return { error: { message: "Authentication was cancelled" } };
        }

        if (__DEV__) {
        console.log("Unknown OAuth result type:", result.type);
        }
        return { error: { message: "Authentication failed or was cancelled" } };
      } catch (browserError: any) {
        if (__DEV__) {
        console.error("WebBrowser error:", browserError);
        }
        return { error: { message: `Browser error: ${browserError.message || "Failed to open authentication browser"}` } };
      }
    }

    return { error: { message: "Failed to get OAuth URL from Supabase. Please check your Supabase Google OAuth configuration." } };
  } catch (error: any) {
    if (__DEV__) {
    console.error("Google OAuth error:", error);
    }
    
    // Provide more specific error messages
    let errorMessage = "An unexpected error occurred during Google sign in";
    
    if (error.message) {
      if (error.message.includes("network")) {
        errorMessage = "Network error. Please check your internet connection.";
      } else if (error.message.includes("Invalid redirect URL")) {
        errorMessage = "Configuration error. Please contact support.";
      } else {
        errorMessage = error.message;
      }
    }
    
    return { error: { message: errorMessage } };
  }
};

/**
 * Sign in with Apple
 */
export const signInWithApple = async (): Promise<AuthResult> => {
  try {
    console.log("Starting Apple sign in...");
    const credential = await AppleAuthentication.signInAsync({
      requestedScopes: [
        AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
        AppleAuthentication.AppleAuthenticationScope.EMAIL,
      ],
    });

    console.log("Got credential:", credential);

    if (credential.identityToken) {
      console.log("Sending to Supabase...");
      const { data, error } = await supabase.auth.signInWithIdToken({
        provider: "apple",
        token: credential.identityToken,
      });

      console.log("Supabase response:", { data, error });
      
      if (error) {
        console.error("Supabase error:", error);
        return { error: { message: error.message } };
      }
      // ... rest of code
    }
  } catch (error: any) {
    console.error("Apple sign in error:", error);
    // ... rest of error handling
  }
};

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
    const redirectUrl = "seekapp://auth/callback";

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
      redirectTo: "seekapp://reset-password",
    });

    if (error) {
      // Handle specific error types
      let errorMessage = error.message;
      
      if (error.message.includes("504") || error.message.includes("timeout")) {
        errorMessage = "Email service is not responding. Please check your SMTP configuration in Supabase.";
      } else if (error.message.includes("SMTP")) {
        errorMessage = "Email service error. Please verify your SMTP settings in Supabase.";
      }
      
      return { error: { message: errorMessage } };
    }

    return { data };
  } catch (error: any) {
    // Handle network or unexpected errors
    let errorMessage = "Failed to send reset email. Please try again later.";
    
    if (error.message) {
      if (error.message.includes("network") || error.message.includes("fetch")) {
        errorMessage = "Network error. Please check your internet connection.";
      } else if (error.message.includes("504") || error.message.includes("timeout")) {
        errorMessage = "Request timed out. Your SMTP service may not be configured correctly.";
      }
    }
    
    return { error: { message: errorMessage } };
  }
};

/**
 * Helper function to verify user profile exists
 * Note: For new signups, the database trigger handles profile creation automatically
 * This is mainly for OAuth logins where we need to ensure profile exists
 */
const createUserProfileIfNeeded = async (
  user: any,
  _options?: { firstName?: string }
) => {
  if (!user) return;

  // Check if profile exists
  const { data: existingProfile } = await supabase
    .from("users")
    .select("id")
    .eq("id", user.id)
    .single();

  if (!existingProfile) {
    // For OAuth, the trigger should have created the profile
    // But if it didn't (edge case), we wait a moment and check again
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const { data: retryProfile } = await supabase
      .from("users")
      .select("id")
      .eq("id", user.id)
      .single();
    
    if (!retryProfile) {
      // Still no profile - this shouldn't happen with the trigger
      // but we'll log it for debugging
      if (__DEV__) {
      console.error("Profile was not created by database trigger for user:", user.id);
      }
    }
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
