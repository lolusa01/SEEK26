import React, { useState, useEffect } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";
import { useAppStore } from "../state/appStore";
import StreakLoadingScreen from "../components/StreakLoadingScreen";
import { supabase } from "../api/supabase";
import { ActivityIndicator, View } from "react-native";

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
            case "Prayer Call":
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
      <Tab.Screen name="Prayer Call" component={PrayerCallScreen} />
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
    </RootStack.Navigator>
  );
}

export default function AppNavigator() {
  const [showLoadingScreen, setShowLoadingScreen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [hasCheckedToday, setHasCheckedToday] = useState(false);
  const { currentStreak, lastLoginDate, updateLoginStreak } = useAppStore();

  // Check authentication state
  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setIsAuthenticated(!!session);
    };

    checkAuth();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        setIsAuthenticated(!!session);
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (isAuthenticated && !hasCheckedToday) {
      const today = new Date().toISOString().split("T")[0];
      
      // Show loading screen if it's a new calendar day
      if (lastLoginDate !== today) {
        setShowLoadingScreen(true);
        updateLoginStreak();
        setHasCheckedToday(true);
      }
    }
  }, [lastLoginDate, updateLoginStreak, isAuthenticated, hasCheckedToday]);

  const handleAnimationComplete = () => {
    setShowLoadingScreen(false);
  };

  // Show loading indicator while checking auth
  if (isAuthenticated === null) {
    return (
      <View style={{ flex: 1, backgroundColor: "#000000", justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#D1FF43" />
      </View>
    );
  }

  // Show auth screens if not authenticated
  if (!isAuthenticated) {
    return (
      <NavigationContainer>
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

  return (
    <NavigationContainer>
      <RootStackNavigator />
    </NavigationContainer>
  );
}