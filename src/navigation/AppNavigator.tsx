import React, { useState, useEffect } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";
import { useAppStore } from "../state/appStore";
import StreakLoadingScreen from "../components/StreakLoadingScreen";
import { supabase } from "../api/supabase";
import { ActivityIndicator, View, Text } from "react-native";
import * as Linking from "expo-linking";
import { analytics } from "../services/analytics";

// Import screens
import HomeScreen from "../screens/HomeScreen";
import DevotionalScreen from "../screens/DevotionalScreen";
import DevotionalDetailScreen from "../screens/DevotionalDetailScreen";
import PrayerCallScreen from "../screens/PrayerCallScreen";
import ResourcesScreen from "../screens/ResourcesScreen";
import MyJourneyScreen from "../screens/MyJourneyScreen";
import JournalScreen from "../screens/JournalScreen";
import LoginScreen from "../screens/LoginScreen";
import RegisterScreen from "../screens/RegisterScreen";
import ForgotPasswordScreen from "../screens/ForgotPasswordScreen";
import SettingsScreen from "../screens/SettingsScreen";
import ProfileEditScreen from "../screens/ProfileEditScreen";
import DataViewerScreen from "../screens/DataViewerScreen";
import WelcomeVideoScreen from "../screens/WelcomeVideoScreen";
import FastWelcomeScreen from "../screens/FastWelcomeScreen";
import UserInfoCollectionScreen from "../screens/UserInfoCollectionScreen";
import FastJourneyChoiceScreen from "../screens/FastJourneyChoiceScreen";
import FastProtocolChoiceScreen from "../screens/FastProtocolChoiceScreen";
import FastAreaSelectionScreen from "../screens/FastAreaSelectionScreen";
import FastPresetProtocolScreen from "../screens/FastPresetProtocolScreen";
import FastIntensitySelectionScreen from "../screens/FastIntensitySelectionScreen";
import FastSummaryScreen from "../screens/FastSummaryScreen";
import FastSetupScreen from "../screens/FastSetupScreen";
import CustomFastSetupScreen from "../screens/CustomFastSetupScreen";
import CustomFoodSelection from "../screens/CustomFoodSelection";
import CustomFoodWeekAssignment from "../screens/CustomFoodWeekAssignment";
import CustomFinancialSelection from "../screens/CustomFinancialSelection";
import CustomFinancialWeekAssignment from "../screens/CustomFinancialWeekAssignment";
import CustomFocusSelection from "../screens/CustomFocusSelection";
import CustomFocusWeekAssignment from "../screens/CustomFocusWeekAssignment";
import CustomPrayerSelection from "../screens/CustomPrayerSelection";
import CustomBibleStudySelection from "../screens/CustomBibleStudySelection";
import CustomJournalingSelection from "../screens/CustomJournalingSelection";
import CustomFastSummary from "../screens/CustomFastSummary";
import FastEditSummaryScreen from "../screens/FastEditSummaryScreen";
import NotificationSettingsScreen from "../screens/NotificationSettingsScreen";
import PrivacyPolicyScreen from "../screens/PrivacyPolicyScreen";
import TermsOfServiceScreen from "../screens/TermsOfServiceScreen";

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();
const AuthStack = createNativeStackNavigator();
const RootStack = createNativeStackNavigator();

// Auth Stack Navigator
function AuthStackNavigator() {
  return (
    <AuthStack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Register" component={RegisterScreen} />
      <AuthStack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
    </AuthStack.Navigator>
  );
}

// Stack navigator for Home tab (includes journal)
function HomeStackNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="HomeMain" component={HomeScreen} />
      <Stack.Screen
        name="Journal"
        component={JournalScreen}
        options={{
          headerShown: false,
          presentation: "fullScreenModal",
        }}
      />
    </Stack.Navigator>
  );
}

// Stack navigator for Devotional tab (includes detail and journal)
function DevotionalStackNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="DevotionalMain" component={DevotionalScreen} />
      <Stack.Screen
        name="DevotionalDetail"
        component={DevotionalDetailScreen}
        options={{
          headerShown: false,
          presentation: "card",
        }}
      />
      <Stack.Screen
        name="Journal"
        component={JournalScreen}
        options={{
          headerShown: false,
          presentation: "fullScreenModal",
        }}
      />
    </Stack.Navigator>
  );
}

// Stack navigator for My Journey tab (includes journal)
function MyJourneyStackNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="MyJourneyMain" component={MyJourneyScreen} />
      <Stack.Screen
        name="Journal"
        component={JournalScreen}
        options={{
          headerShown: false,
          presentation: "fullScreenModal",
        }}
      />
    </Stack.Navigator>
  );
}

// Main Tab Navigator
function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap;

          switch (route.name) {
            case "Home":
              iconName = focused ? "home" : "home-outline";
              break;
            case "Devotional":
              iconName = focused ? "book" : "book-outline";
              break;
            case "Prayer":
              iconName = focused ? "phone-portrait" : "phone-portrait-outline";
              break;
            case "Resources":
              iconName = focused ? "library" : "library-outline";
              break;
            case "My Journey":
              iconName = focused ? "walk" : "walk-outline";
              break;
            default:
              iconName = "home-outline";
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: "#D1FF43",
        tabBarInactiveTintColor: "#666666",
        tabBarStyle: {
          backgroundColor: "#1a1a1a",
          borderTopColor: "transparent",
          borderTopWidth: 0,
          elevation: 0,
          shadowOpacity: 0,
          shadowOffset: {
            width: 0,
            height: 0,
          },
          shadowRadius: 0,
          height: 90,
          paddingTop: 10,
          paddingBottom: 30,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "500",
        },
        headerShown: false,
      })}
    >
      <Tab.Screen name="Home" component={HomeStackNavigator} />
      <Tab.Screen name="Devotional" component={DevotionalStackNavigator} />
      <Tab.Screen name="Prayer" component={PrayerCallScreen} />
      <Tab.Screen name="Resources" component={ResourcesScreen} />
      <Tab.Screen name="My Journey" component={MyJourneyStackNavigator} />
    </Tab.Navigator>
  );
}

// Root Stack with Tabs + Modal Screens
function RootStackNavigator() {
  return (
    <RootStack.Navigator screenOptions={{ headerShown: false }}>
      <RootStack.Screen name="MainTabs" component={TabNavigator} />
      <RootStack.Screen
        name="WelcomeVideo"
        component={WelcomeVideoScreen}
        options={{
          presentation: "card",
        }}
      />
      <RootStack.Screen
        name="FastWelcome"
        component={FastWelcomeScreen}
        options={{
          presentation: "card",
        }}
      />
      <RootStack.Screen
        name="UserInfoCollection"
        component={UserInfoCollectionScreen}
        options={{
          presentation: "card",
        }}
      />
      <RootStack.Screen
        name="FastJourneyChoice"
        component={FastJourneyChoiceScreen}
        options={{
          presentation: "card",
        }}
      />
      <RootStack.Screen
        name="FastProtocolChoice"
        component={FastProtocolChoiceScreen}
        options={{
          presentation: "card",
        }}
      />
      <RootStack.Screen
        name="FastAreaSelection"
        component={FastAreaSelectionScreen}
        options={{
          presentation: "card",
        }}
      />
      <RootStack.Screen
        name="FastPresetProtocol"
        component={FastPresetProtocolScreen}
        options={{
          presentation: "card",
        }}
      />
      <RootStack.Screen
        name="FastIntensitySelection"
        component={FastIntensitySelectionScreen}
        options={{
          presentation: "card",
        }}
      />
      <RootStack.Screen
        name="FastSummary"
        component={FastSummaryScreen}
        options={{
          presentation: "card",
        }}
      />
      <RootStack.Screen
        name="FastSetup"
        component={FastSetupScreen}
        options={{
          presentation: "card",
        }}
      />
      <RootStack.Screen
        name="CustomFastSetup"
        component={CustomFastSetupScreen}
        options={{
          presentation: "card",
        }}
      />
      <RootStack.Screen
        name="CustomFoodSelection"
        component={CustomFoodSelection}
        options={{
          presentation: "card",
        }}
      />
      <RootStack.Screen
        name="CustomFoodWeekAssignment"
        component={CustomFoodWeekAssignment}
        options={{
          presentation: "card",
        }}
      />
      <RootStack.Screen
        name="CustomFinancialSelection"
        component={CustomFinancialSelection}
        options={{
          presentation: "card",
        }}
      />
      <RootStack.Screen
        name="CustomFinancialWeekAssignment"
        component={CustomFinancialWeekAssignment}
        options={{
          presentation: "card",
        }}
      />
      <RootStack.Screen
        name="CustomFocusSelection"
        component={CustomFocusSelection}
        options={{
          presentation: "card",
        }}
      />
      <RootStack.Screen
        name="CustomFocusWeekAssignment"
        component={CustomFocusWeekAssignment}
        options={{
          presentation: "card",
        }}
      />
      <RootStack.Screen
        name="CustomPrayerSelection"
        component={CustomPrayerSelection}
        options={{
          presentation: "card",
        }}
      />
      <RootStack.Screen
        name="CustomBibleStudySelection"
        component={CustomBibleStudySelection}
        options={{
          presentation: "card",
        }}
      />
      <RootStack.Screen
        name="CustomJournalingSelection"
        component={CustomJournalingSelection}
        options={{
          presentation: "card",
        }}
      />
      <RootStack.Screen
        name="CustomFastSummary"
        component={CustomFastSummary}
        options={{
          presentation: "card",
        }}
      />
      <RootStack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          presentation: "card",
        }}
      />
      <RootStack.Screen
        name="ProfileEdit"
        component={ProfileEditScreen}
        options={{
          presentation: "card",
        }}
      />
      <RootStack.Screen
        name="DataViewer"
        component={DataViewerScreen}
        options={{
          presentation: "card",
        }}
      />
      <RootStack.Screen
        name="FastEditSummary"
        component={FastEditSummaryScreen}
        options={{
          presentation: "card",
        }}
      />
      <RootStack.Screen
        name="NotificationSettings"
        component={NotificationSettingsScreen}
        options={{
          presentation: "card",
        }}
      />
      <RootStack.Screen
        name="PrivacyPolicy"
        component={PrivacyPolicyScreen}
        options={{
          presentation: "card",
        }}
      />
      <RootStack.Screen
        name="TermsOfService"
        component={TermsOfServiceScreen}
        options={{
          presentation: "card",
        }}
      />
    </RootStack.Navigator>
  );
}

export default function AppNavigator() {
  const [showLoadingScreen, setShowLoadingScreen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [hasCheckedToday, setHasCheckedToday] = useState(false);
  const [shouldShowFastSetup, setShouldShowFastSetup] = useState(false);
  const [isLoadingUserData, setIsLoadingUserData] = useState(false);
  const [lastSeenLoginDate, setLastSeenLoginDate] = useState<string>("");

  // Use individual selectors for better reactivity
  const currentStreak = useAppStore((state) => state.currentStreak);
  const lastLoginDate = useAppStore((state) => state.lastLoginDate);
  const updateLoginStreak = useAppStore((state) => state.updateLoginStreak);
  const loadUserData = useAppStore((state) => state.loadUserData);
  const hasCompletedSetup = useAppStore((state) => state.fastConfig.hasCompletedSetup);
  const hasSeenWelcome = useAppStore((state) => state.fastConfig.hasSeenWelcome);
  const hasSeenWelcomeVideo = useAppStore((state) => state.fastConfig.hasSeenWelcomeVideo);

  // Reset hasCheckedToday when lastLoginDate changes (new user or data refresh)
  useEffect(() => {
    if (lastLoginDate && lastLoginDate !== lastSeenLoginDate) {
      if (__DEV__) {
      console.log("📍 lastLoginDate changed from", lastSeenLoginDate, "to", lastLoginDate, "- resetting hasCheckedToday");
      }
      setLastSeenLoginDate(lastLoginDate);
      setHasCheckedToday(false);
    }
  }, [lastLoginDate, lastSeenLoginDate]);

  // Handle deep links for OAuth callbacks and password reset
  useEffect(() => {
    const handleDeepLink = async (event: { url: string }) => {
      const { url } = event;
      
      if (__DEV__) {
      console.log("Deep link received:", url);
      }
      
      // Handle OAuth callback or password reset
      if (url.includes("auth/callback") || url.includes("reset-password") || url.includes("#access_token") || url.includes("type=recovery")) {
        const parsedUrl = Linking.parse(url);
        const queryParams = parsedUrl.queryParams || {};
        const fragment = url.split("#")[1];
        const fragmentParams = fragment ? Object.fromEntries(new URLSearchParams(fragment)) : {};
        
        const accessToken = fragmentParams.access_token || queryParams.access_token;
        const refreshToken = fragmentParams.refresh_token || queryParams.refresh_token;
        const type = fragmentParams.type || queryParams.type;

        if (__DEV__) {
        console.log("Link type:", type, "Has tokens:", !!accessToken, !!refreshToken);
        }

        if (accessToken && refreshToken) {
          const { error } = await supabase.auth.setSession({
            access_token: accessToken as string,
            refresh_token: refreshToken as string,
          });
          
          if (error) {
            if (__DEV__) {
            console.error("Error setting session:", error);
            }
          } else {
            if (__DEV__) {
            console.log("Session set successfully");
            }
            
            // If it's a password recovery, you could navigate to a password reset screen here
            if (type === "recovery") {
              if (__DEV__) {
              console.log("Password recovery link - user is now authenticated");
              }
              // You could navigate to a password change screen here if you have one
            }
          }
        }
      }
    };

    // Handle initial URL (app opened from link)
    Linking.getInitialURL().then((url) => {
      if (url) {
        if (__DEV__) {
        console.log("Initial URL:", url);
        }
        handleDeepLink({ url });
      }
    });

    // Handle subsequent deep links (app already open)
    const subscription = Linking.addEventListener("url", handleDeepLink);

    return () => {
      subscription.remove();
    };
  }, []);

  // Check authentication state
  useEffect(() => {
    let isLoadingData = false; // Track if we're already loading to prevent duplicate calls

    const checkAuth = async () => {
      try {
        if (__DEV__) {
        console.log("🔍 Checking authentication state...");
        }
        const { data: { session } } = await supabase.auth.getSession();
        const wasAuthenticated = isAuthenticated;
        setIsAuthenticated(!!session);

        if (session) {
          if (__DEV__) {
          console.log("✅ Session found, user:", session.user.email);
          }
        } else {
          if (__DEV__) {
          console.log("❌ No session found");
          }
        }

        // Load user data from Supabase if authenticated
        if (session && !isLoadingData) {
          if (__DEV__) {
          console.log("📥 Loading user data from Supabase...");
          }
          isLoadingData = true;
          setIsLoadingUserData(true);

          // Set userId first to ensure proper persistence
          useAppStore.getState().setUserId(session.user.id);

          try {
            // Add timeout to prevent infinite loading (25 seconds for slower connections)
            const timeoutPromise = new Promise((_, reject) =>
              setTimeout(() => reject(new Error("Data loading is taking longer than expected")), 25000)
            );

            await Promise.race([
              loadUserData(),
              timeoutPromise
            ]);

            if (__DEV__) {
            console.log("✅ User data loaded successfully");
            }

            // Check setup status after loading
            const state = useAppStore.getState();
            if (__DEV__) {
            console.log("📊 Setup status - hasCompletedSetup:", state.fastConfig.hasCompletedSetup);
            }
            if (__DEV__) {
            console.log("📊 Setup status - hasSeenWelcome:", state.fastConfig.hasSeenWelcome);
            }
          } catch (error) {
            if (__DEV__) {
            console.warn("⚠️ User data loading timed out:", error);
            }
            if (__DEV__) {
            console.log("📝 App will continue with cached values");
            }
            // Continue anyway - app will use defaults/cached values
          } finally {
            setIsLoadingUserData(false);
            isLoadingData = false;
          }
        } else if (session && isLoadingData) {
          if (__DEV__) {
          console.log("📝 User data already loading, skipping duplicate call");
          }
        } else if (wasAuthenticated === true && !session) {
          // User just logged out - clear store
          if (__DEV__) {
          console.log("🧹 No session, clearing user data");
          }
          setShouldShowFastSetup(false);
          useAppStore.getState().clearUserData();
        }
      } catch (error) {
        if (__DEV__) {
        console.error("💥 Error in checkAuth:", error);
        }
        // Reset auth state on error
        setIsAuthenticated(false);
        setIsLoadingUserData(false);
        isLoadingData = false;
      }
    };

    checkAuth();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (__DEV__) {
        console.log("Auth state changed:", _event);
        }
        const prevAuth = isAuthenticated;

        // Handle logout immediately before other updates
        if (!session && prevAuth) {
          if (__DEV__) {
          console.log("Sign out detected, clearing data immediately");
          }

          // Track sign out before clearing data (with error handling)
          try {
            await analytics.userSignedOut();
            await analytics.reset();
          } catch (error) {
            if (__DEV__) {
            console.warn("Analytics error during sign out:", error);
            }
          }

          // Immediately update auth state to trigger navigation
          setIsAuthenticated(false);
          // Hide the setup screen to prevent flashing
          setShouldShowFastSetup(false);
          // Clear user data
          useAppStore.getState().clearUserData();
          // Reset loading state
          setIsLoadingUserData(false);
          isLoadingData = false;
          return; // Exit early to avoid setting auth state again
        }

        // Update auth state for login
        setIsAuthenticated(!!session);

        // Handle login or registration - but only if we're not already loading
        if (session && (_event === "SIGNED_IN" || _event === "TOKEN_REFRESHED") && !isLoadingData) {
          if (__DEV__) {
          console.log("Sign in detected, loading user data...");
          }
          isLoadingData = true;
          setIsLoadingUserData(true);

          // Set userId first to ensure proper persistence
          useAppStore.getState().setUserId(session.user.id);

          // Identify user in PostHog (with error handling)
          try {
            await analytics.identify(session.user.id, {
              email: session.user.email,
              created_at: session.user.created_at,
            });

            // Track sign in event
            if (_event === "SIGNED_IN") {
              await analytics.userSignedIn(session.user.app_metadata?.provider || "email");
            }
          } catch (error) {
            if (__DEV__) {
            console.warn("Analytics error during sign in:", error);
            }
          }

          try {
            // Add timeout to prevent infinite loading (25 seconds for slower connections)
            const timeoutPromise = new Promise((_, reject) =>
              setTimeout(() => reject(new Error("Data loading is taking longer than expected")), 25000)
            );

            await Promise.race([
              loadUserData(),
              timeoutPromise
            ]);

            if (__DEV__) {
            console.log("User data loaded successfully after sign in");
            }
          } catch (error) {
            if (__DEV__) {
            console.warn("User data loading timed out after sign in:", error);
            }
            if (__DEV__) {
            console.log("📝 App will continue with default/cached values");
            }
            // Continue anyway - app will use defaults
          } finally {
            setIsLoadingUserData(false);
            isLoadingData = false;
          }
        } else if (session && isLoadingData) {
          if (__DEV__) {
          console.log("📝 User data already loading from initial check, skipping auth state change load");
          }
        }
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, [loadUserData, isAuthenticated]);

  // Check if user needs to complete fast setup
  useEffect(() => {
    // Wait for user data to be loaded before checking setup status
    if (isLoadingUserData) {
      if (__DEV__) {
      console.log("🎯 Setup check - still loading user data, waiting...");
      }
      return;
    }
    
    if (isAuthenticated) {
      // Only check setup status if user has a userId (data has been loaded)
      // This prevents showing setup screen during logout when clearUserData is called
      const currentUserId = useAppStore.getState().userId;
      
      if (currentUserId) {
        const needsSetup = !hasCompletedSetup;
        if (__DEV__) {
        console.log("🎯 Setup check - isAuthenticated:", isAuthenticated);
        }
        if (__DEV__) {
        console.log("🎯 Setup check - userId:", currentUserId);
        }
        if (__DEV__) {
        console.log("🎯 Setup check - hasCompletedSetup:", hasCompletedSetup);
        }
        if (__DEV__) {
        console.log("🎯 Setup check - needsSetup:", needsSetup);
        }
        setShouldShowFastSetup(needsSetup);
      } else {
        // User is authenticated but userId is null (during logout transition)
        if (__DEV__) {
        console.log("🎯 Setup check - authenticated but no userId, hiding setup");
        }
        setShouldShowFastSetup(false);
      }
    } else {
      if (__DEV__) {
      console.log("🎯 Setup check - not authenticated, hiding setup");
      }
      setShouldShowFastSetup(false);
    }
  }, [isAuthenticated, hasCompletedSetup, isLoadingUserData]);

  useEffect(() => {
    // Only update streak if authenticated, user data is loaded, and it's a new day
    // IMPORTANT: Wait for isLoadingUserData to complete to avoid race conditions
    if (isAuthenticated && !isLoadingUserData) {
      const today = new Date();
      const todayString = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

      // Show loading screen if it's a new calendar day and user is logged in
      // For new users (lastLoginDate is empty), loadUserData already handles the first login
      if (lastLoginDate && lastLoginDate !== todayString && !hasCheckedToday) {
        if (__DEV__) {
        console.log("📍 Showing streak animation for returning user on new day");
        }
        setShowLoadingScreen(true);
        setHasCheckedToday(true); // Set flag ONLY when we actually trigger the update
        // Call updateLoginStreak which now has auth guards
        updateLoginStreak().catch(err => {
          if (__DEV__) {
          console.error("Error updating streak:", err);
          }
          // Still hide loading screen even if update fails
          setShowLoadingScreen(false);
        });
      }
    } else if (!isAuthenticated) {
      // Reset the flag when user logs out
      setHasCheckedToday(false);
    }
  }, [lastLoginDate, updateLoginStreak, isAuthenticated, hasCheckedToday, isLoadingUserData]);

  const handleAnimationComplete = () => {
    setShowLoadingScreen(false);
  };

  // Linking configuration for deep links
  const linking = {
    prefixes: ["seekapp://", "https://seekapp.com"],
    config: {
      screens: {
        MainTabs: "app",
        Settings: "settings",
        ProfileEdit: "profile",
        DataViewer: "data",
      },
    },
  };

  // Show loading indicator while checking auth or loading user data
  if (isAuthenticated === null || (isAuthenticated && isLoadingUserData)) {
    return (
      <View style={{ flex: 1, backgroundColor: "#000000", justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#D1FF43" />
        <Text style={{ color: "#FFFFFF", marginTop: 20, fontSize: 16 }}>
          {isAuthenticated === null ? "Checking authentication..." : "Loading your data..."}
        </Text>
        <Text style={{ color: "#666666", marginTop: 10, fontSize: 12, paddingHorizontal: 40, textAlign: "center" }}>
          This may take a moment on slow connections
        </Text>
      </View>
    );
  }

  // Show auth screens if not authenticated
  if (!isAuthenticated) {
    return (
      <NavigationContainer linking={linking}>
        <AuthStackNavigator />
      </NavigationContainer>
    );
  }

  if (showLoadingScreen) {
    return (
      <StreakLoadingScreen
        streakCount={currentStreak}
        onAnimationComplete={handleAnimationComplete}
      />
    );
  }

  // Show Fast Setup if user hasn't completed it
  if (shouldShowFastSetup) {
    // Determine the initial route based on what they've seen
    // Flow: WelcomeVideo -> FastWelcome -> FastJourneyChoice
    let initialRoute = "WelcomeVideo";
    if (hasSeenWelcomeVideo && !hasSeenWelcome) {
      initialRoute = "FastWelcome";
    } else if (hasSeenWelcomeVideo && hasSeenWelcome) {
      initialRoute = "FastJourneyChoice";
    }

    // Use a key to force re-mount when hasCompletedSetup changes
    return (
      <NavigationContainer key="setup" linking={linking}>
        <RootStack.Navigator
          screenOptions={{ headerShown: false }}
          initialRouteName={initialRoute}
        >
          <RootStack.Screen
            name="WelcomeVideo"
            component={WelcomeVideoScreen}
            options={{ headerShown: false }}
          />
          <RootStack.Screen
            name="FastWelcome"
            component={FastWelcomeScreen}
            options={{ headerShown: false }}
          />
          <RootStack.Screen
            name="UserInfoCollection"
            component={UserInfoCollectionScreen}
            options={{ headerShown: false }}
          />
          <RootStack.Screen
            name="FastJourneyChoice"
            component={FastJourneyChoiceScreen}
            options={{ headerShown: false }}
          />
          <RootStack.Screen 
            name="FastProtocolChoice" 
            component={FastProtocolChoiceScreen}
            options={{ headerShown: false }}
          />
          <RootStack.Screen 
            name="FastAreaSelection" 
            component={FastAreaSelectionScreen}
            options={{ headerShown: false }}
          />
          <RootStack.Screen 
            name="FastPresetProtocol" 
            component={FastPresetProtocolScreen}
            options={{ headerShown: false }}
          />
          <RootStack.Screen 
            name="FastIntensitySelection" 
            component={FastIntensitySelectionScreen}
            options={{ headerShown: false }}
          />
          <RootStack.Screen 
            name="FastSummary" 
            component={FastSummaryScreen}
            options={{ headerShown: false }}
          />
          <RootStack.Screen 
            name="FastSetup" 
            component={FastSetupScreen}
            options={{ headerShown: false }}
          />
          <RootStack.Screen 
            name="CustomFastSetup" 
            component={CustomFastSetupScreen}
            options={{ headerShown: false }}
          />
          <RootStack.Screen 
            name="CustomFoodSelection" 
            component={CustomFoodSelection}
            options={{ headerShown: false }}
          />
          <RootStack.Screen 
            name="CustomFoodWeekAssignment" 
            component={CustomFoodWeekAssignment}
            options={{ headerShown: false }}
          />
          <RootStack.Screen 
            name="CustomFinancialSelection" 
            component={CustomFinancialSelection}
            options={{ headerShown: false }}
          />
          <RootStack.Screen 
            name="CustomFinancialWeekAssignment" 
            component={CustomFinancialWeekAssignment}
            options={{ headerShown: false }}
          />
          <RootStack.Screen 
            name="CustomFocusSelection" 
            component={CustomFocusSelection}
            options={{ headerShown: false }}
          />
          <RootStack.Screen 
            name="CustomFocusWeekAssignment" 
            component={CustomFocusWeekAssignment}
            options={{ headerShown: false }}
          />
          <RootStack.Screen 
            name="CustomPrayerSelection" 
            component={CustomPrayerSelection}
            options={{ headerShown: false }}
          />
          <RootStack.Screen 
            name="CustomBibleStudySelection" 
            component={CustomBibleStudySelection}
            options={{ headerShown: false }}
          />
          <RootStack.Screen 
            name="CustomJournalingSelection" 
            component={CustomJournalingSelection}
            options={{ headerShown: false }}
          />
          <RootStack.Screen 
            name="CustomFastSummary" 
            component={CustomFastSummary}
            options={{ headerShown: false }}
          />
          <RootStack.Screen 
            name="MainTabs" 
            component={TabNavigator}
            options={{ headerShown: false }}
          />
        </RootStack.Navigator>
      </NavigationContainer>
    );
  }

  return (
    <NavigationContainer key="main-app" linking={linking}>
      <RootStackNavigator />
    </NavigationContainer>
  );
}