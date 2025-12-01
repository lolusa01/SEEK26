import * as Crypto from "expo-crypto";
import * as AppleAuthentication from "expo-apple-authentication";
import { supabase } from "./supabase";
/**
 * Sign in with Apple
 */
export const signInWithApple = async (): Promise<AuthResult> => {
  try {
    console.log("Starting Apple sign in...");

    // Generate a random nonce
    const rawNonce = Math.random().toString(36).substring(2, 10) +
                     Math.random().toString(36).substring(2, 10);
    
    // Hash the nonce with SHA256 (Apple requires this)
    const hashedNonce = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      rawNonce
    );

    const credential = await AppleAuthentication.signInAsync({
      requestedScopes: [
        AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
        AppleAuthentication.AppleAuthenticationScope.EMAIL,
      ],
      nonce: hashedNonce,  // Pass hashed nonce to Apple
    });

    console.log("Got credential:", credential);

    if (credential.identityToken) {
      console.log("Sending to Supabase...");
      const { data, error } = await supabase.auth.signInWithIdToken({
        provider: "apple",
        token: credential.identityToken,
        nonce: rawNonce,  // Pass RAW nonce to Supabase (not hashed)
      });

      console.log("Supabase response:", { data, error });

      if (error) {
        console.error("Supabase error:", error);
        return { error: { message: error.message } };
      }

      // Create user profile if needed (like you do for Google)
      if (data.user) {
        await createUserProfileIfNeeded(data.user);
      }

      return { data: data.user };
    }

    return { error: { message: "No identity token received from Apple" } };
  } catch (error: any) {
    console.error("Apple sign in error", error);

    if (error.code === "ERR_REQUEST_CANCELED") {
      return { error: { message: "Sign in cancelled" } };
    }

    return { error: { message: error.message || "Apple sign in failed" } };
  }
};