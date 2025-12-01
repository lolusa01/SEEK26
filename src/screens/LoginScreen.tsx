import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  Keyboard,
  Modal,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { signInWithEmail, signInWithGoogle } from "../api/auth-service";
// Apple auth import kept for future use
import { signInWithApple } from "../api/auth-service";
import * as AppleAuthentication from "expo-apple-authentication";

interface LoginScreenProps {
  navigation: any;
  onLoginSuccess?: () => void;
}

export default function LoginScreen({ navigation, onLoginSuccess }: LoginScreenProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [detailedError, setDetailedError] = useState("");

  // Apple auth state - commented out for future use
  const [isAppleAuthAvailable, setIsAppleAuthAvailable] = React.useState(false);
  React.useEffect(() => {
  AppleAuthentication.isAvailableAsync().then(setIsAppleAuthAvailable);
  }, []);

  const handleEmailLogin = async () => {
    if (!email.trim() || !password.trim()) {
      setError("Please enter both email and password");
      return;
    }

    Keyboard.dismiss();
    setLoading(true);
    setError("");

    const { data, error: authError } = await signInWithEmail(email, password);

    setLoading(false);

    if (authError) {
      setError(authError.message);
    } else if (data) {
      // Auth state change will handle navigation automatically
      // onLoginSuccess is optional for manual handling
      onLoginSuccess?.();
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError("");
    setDetailedError("");

    try {
      if (__DEV__) {
      console.log("=== START Google Login ===");
      }
      if (__DEV__) {
      console.log("Step 1: Calling signInWithGoogle()");
      }

      const { data, error: authError } = await signInWithGoogle();

      if (__DEV__) {
      console.log("Step 2: signInWithGoogle() returned");
      }
      if (__DEV__) {
      console.log("Has data:", !!data);
      }
      if (__DEV__) {
      console.log("Has error:", !!authError);
      }

      if (authError) {
        // Check if user cancelled the authentication
        if (authError.message === "Authentication was cancelled") {
          // User cancelled - just reset loading state, no error
          if (__DEV__) {
          console.log("User cancelled Google sign in");
          }
          setLoading(false);
          return;
        }

        // Actual error occurred
        if (__DEV__) {
        console.error("Google auth error:", authError);
        }
        setLoading(false);
        setError("Google Sign In Failed");
        setDetailedError(authError.message || "Unknown error occurred");
        setShowErrorModal(true);
      } else if (data) {
        if (__DEV__) {
        console.log("Google login successful");
        }
        if (__DEV__) {
        console.log("=== END Google Login (Success) ===");
        }
      } else {
        // No data and no error - unexpected state
        if (__DEV__) {
        console.warn("Google login returned no data and no error");
        }
        setLoading(false);
        setError("Google Sign In Failed");
        setDetailedError("Unexpected response from authentication service");
        setShowErrorModal(true);
      }
      // If successful, the onAuthStateChange listener in AppNavigator will handle navigation
      // We keep loading=true to show the spinner while the app transitions
    } catch (err: any) {
      if (__DEV__) {
      console.error("=== EXCEPTION in Google Login ===");
      }
      if (__DEV__) {
      console.error("Exception type:", err?.name);
      }
      if (__DEV__) {
      console.error("Exception message:", err?.message);
      }
      if (__DEV__) {
      console.error("Exception stack:", err?.stack);
      }
      if (__DEV__) {
      console.error("Full error object:", JSON.stringify(err, null, 2));
      }

      setLoading(false);
      setError("Google Sign In Failed");
      setDetailedError(
        err.message ||
        err.toString() ||
        "An unexpected error occurred during Google sign in. Please try again."
      );
      setShowErrorModal(true);
    }
  };

  // Apple login handler - commented out for future use
   const handleAppleLogin = async () => {
 setLoading(true);
    setError("");
  
   const { data, error: authError } = await signInWithApple();

  setLoading(false);

    if (authError) {
      // Check if user cancelled
    if (authError.message.includes("cancelled")) {
       // User cancelled - just return, no error
       return;
    }
    setError(authError.message);
    } else if (data) {
      // Auth state change will handle navigation automatically
    onLoginSuccess?.();
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-black">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View className="px-6 pt-8 pb-6 items-center">
            <Image
              source={{ uri: "https://images.composerapi.com/a2aa582e-3581-4848-8a56-6dbbe54e9751.jpg" }}
              style={{ width: 280, height: 90, resizeMode: "contain" }}
            />
            <Text className="text-white text-4xl font-bold mb-2 mt-4">
              Welcome Back
            </Text>
            <Text className="text-gray-400 text-base">
              Sign in to continue your SEEK journey
            </Text>
          </View>

          {/* Error Message */}
          {error ? (
            <View className="mx-6 mb-4 bg-red-500/20 border border-red-500 rounded-xl p-4">
              <Text className="text-red-400 text-sm">{error}</Text>
            </View>
          ) : null}

          {/* Email and Password Form */}
          <View className="px-6 mb-6">
            {/* Email Input */}
            <View className="mb-4">
              <Text className="text-gray-400 text-sm mb-2 font-medium">
                Email
              </Text>
              <View className="bg-gray-900 rounded-xl border border-gray-800">
                <TextInput
                  className="text-white px-4 py-4 text-base"
                  placeholder="Enter your email"
                  placeholderTextColor="#6b7280"
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  editable={!loading}
                />
              </View>
            </View>

            {/* Password Input */}
            <View className="mb-6">
              <Text className="text-gray-400 text-sm mb-2 font-medium">
                Password
              </Text>
              <View className="bg-gray-800 rounded-xl border border-gray-700 flex-row items-center">
                <TextInput
                  className="text-white px-4 py-4 text-base flex-1"
                  placeholder="Enter your password"
                  placeholderTextColor="#6b7280"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  editable={!loading}
                  style={{ color: "#ffffff" }}
                  textContentType="password"
                  autoComplete="password"
                />
                <Pressable
                  onPress={() => setShowPassword(!showPassword)}
                  className="px-4"
                  disabled={loading}
                >
                  <Ionicons
                    name={showPassword ? "eye-off" : "eye"}
                    size={22}
                    color="#9ca3af"
                  />
                </Pressable>
              </View>
            </View>

            {/* Sign In Button */}
            <Pressable
              onPress={handleEmailLogin}
              disabled={loading}
              className="bg-[#D1FF43] rounded-full py-4 mb-4"
              style={{ opacity: loading ? 0.6 : 1 }}
            >
              {loading ? (
                <ActivityIndicator color="#000000" />
              ) : (
                <Text className="text-black text-center text-base font-bold">
                  Sign In
                </Text>
              )}
            </Pressable>

            {/* Forgot Password */}
            <Pressable
              onPress={() => navigation.navigate("ForgotPassword")}
              disabled={loading}
            >
              <Text className="text-[#D1FF43] text-center text-sm font-medium">
                Forgot Password?
              </Text>
            </Pressable>
          </View>

          {/* Divider */}
          <View className="flex-row items-center px-6 mb-6">
            <View className="flex-1 h-px bg-gray-800" />
            <Text className="text-gray-500 text-sm px-4">Or continue with</Text>
            <View className="flex-1 h-px bg-gray-800" />
          </View>

          {/* Social Login Buttons */}
          <View className="px-6 mb-8">
            {/* Google Sign In */}
            <Pressable
              onPress={handleGoogleLogin}
              disabled={loading}
              className="bg-gray-900 border border-gray-800 rounded-full py-4 flex-row items-center justify-center"
              style={{ opacity: loading ? 0.6 : 1 }}
            >
              <Ionicons name="logo-google" size={20} color="#EA4335" />
              <Text className="text-white text-base font-semibold ml-2">
                Continue with Google
              </Text>
            </Pressable>

            {/* Apple Sign In - commented out for future use */}
            {isAppleAuthAvailable && (
              <Pressable
                onPress={handleAppleLogin}
                disabled={loading}
                className="bg-gray-900 border border-gray-800 rounded-full py-4 flex-row items-center justify-center mt-3"
                style={{ opacity: loading ? 0.6 : 1 }}
              >
                <Ionicons name="logo-apple" size={20} color="#FFFFFF" />
                <Text className="text-white text-base font-semibold ml-2">
                  Continue with Apple
                </Text>
              </Pressable>
            )}
          </View>

          {/* Sign Up Link */}
          <View className="flex-row items-center justify-center px-6">
            <Text className="text-gray-400 text-base">
              {"Don't have an account? "}
            </Text>
            <Pressable
              onPress={() => navigation.navigate("Register")}
              disabled={loading}
            >
              <Text className="text-[#D1FF43] text-base font-bold">
                Sign Up
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Error Details Modal */}
      <Modal
        visible={showErrorModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowErrorModal(false)}
      >
        <View className="flex-1 bg-black/80 justify-center items-center px-6">
          <View className="bg-gray-900 rounded-2xl p-6 w-full max-w-sm border border-red-500/50">
            <View className="items-center mb-4">
              <View className="w-16 h-16 rounded-full bg-red-500/20 items-center justify-center mb-4">
                <Ionicons name="alert-circle" size={40} color="#EF4444" />
              </View>
              <Text className="text-white text-xl font-bold mb-2 text-center">
                Google Sign In Failed
              </Text>
            </View>

            {/* Error Details */}
            <View className="bg-gray-800 rounded-xl p-4 mb-4">
              <Text className="text-gray-300 text-sm leading-6">
                {detailedError}
              </Text>
            </View>

            {/* Troubleshooting Tips */}
            <View className="bg-gray-800/50 rounded-xl p-4 mb-4">
              <Text className="text-white text-sm font-semibold mb-2">
                Troubleshooting Tips:
              </Text>
              <Text className="text-gray-400 text-xs leading-5 mb-2">
                • Check your internet connection
              </Text>
              <Text className="text-gray-400 text-xs leading-5 mb-2">
                • Make sure Google OAuth is configured in Supabase
              </Text>
              <Text className="text-gray-400 text-xs leading-5 mb-2">
                • Try email/password login instead
              </Text>
              <Text className="text-gray-400 text-xs leading-5">
                • Contact support if the issue persists
              </Text>
            </View>

            {/* Close Button */}
            <Pressable
              onPress={() => setShowErrorModal(false)}
              className="bg-red-500 rounded-xl py-3 items-center"
            >
              <Text className="text-white text-base font-bold">
                Close
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
