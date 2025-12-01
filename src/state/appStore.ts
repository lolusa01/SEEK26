import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getCurrentFastDay } from "../utils/fastDayCalculations";
import * as JournalService from "../api/journal-service";
import * as ResourcesService from "../api/resources-service";
import * as UserService from "../api/user-service";
import * as FastService from "../api/fast-service";
import * as DevotionalsService from "../api/devotionals-service";
import { supabase } from "../api/supabase";

/**
 * Get today's date in YYYY-MM-DD format in local timezone
 */
const getTodayLocal = (): string => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Get yesterday's date in YYYY-MM-DD format in local timezone
 */
const getYesterdayLocal = (): string => {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const year = yesterday.getFullYear();
  const month = String(yesterday.getMonth() + 1).padStart(2, '0');
  const day = String(yesterday.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Calculate the current streak from an array of login dates
 * @param loginDates - Array of login dates in YYYY-MM-DD format (must be sorted)
 * @returns The current consecutive login streak
 */
const calculateStreakFromDates = (loginDates: string[]): number => {
  if (loginDates.length === 0) return 0;

  // Sort dates in descending order (most recent first)
  const sortedDates = [...loginDates].sort((a, b) => b.localeCompare(a));

  const today = getTodayLocal();
  const yesterday = getYesterdayLocal();
  const mostRecentLogin = sortedDates[0];

  // If the most recent login is not today or yesterday, streak is broken
  if (mostRecentLogin !== today && mostRecentLogin !== yesterday) {
    return 0;
  }

  let streak = 0;
  // Start from the most recent login date (could be today or yesterday)
  let checkDate = mostRecentLogin;

  for (let i = 0; i < sortedDates.length; i++) {
    if (sortedDates[i] === checkDate) {
      streak++;
      // Move to previous day (using local timezone to avoid UTC issues)
      const [year, month, day] = checkDate.split('-').map(Number);
      const date = new Date(year, month - 1, day); // month is 0-indexed in Date constructor
      date.setDate(date.getDate() - 1);
      const prevYear = date.getFullYear();
      const prevMonth = String(date.getMonth() + 1).padStart(2, '0');
      const prevDay = String(date.getDate()).padStart(2, '0');
      checkDate = `${prevYear}-${prevMonth}-${prevDay}`;
    } else {
      // If we find a gap, stop counting
      break;
    }
  }

  return streak;
};

export type JourneyType = 'walker' | 'trekker' | 'hiker' | 'custom';

export interface FastingItem {
  id: string;
  name: string;
  category: "Food" | "Finances" | "Focus";
  week: number;
  icon: string;
  isAction?: boolean; // true for financial action items
}

export interface FastConfig {
  journeyType: JourneyType | null;
  hasCompletedSetup: boolean;
  hasSeenWelcome: boolean;
  hasSeenWelcomeVideo: boolean;
  areas?: string[]; // ['food', 'financial', 'focus']
  isPreset?: boolean; // true for preset protocol, false for custom
  customItems?: FastingItem[];
}

export interface DevotionalData {
  day: number;
  date: string; // Date the devotional was released
  theme: string;
  scripture: string;
  content: string;
  journalPrompt: string;
  author?: string; // Author of the devotional
  prayer?: string; // Prayer text
  backgroundImage?: string;
  audioUrl?: string; // Optional audio content
  videoUrl?: string; // Optional video content
}

export interface JournalEntry {
  id: string;
  devotionalDay?: number; // Optional - only for devotional-related entries
  title?: string; // For general entries
  content: string;
  createdAt: string;
  updatedAt: string;
  isGeneral: boolean; // true for general entries, false for devotional entries
}

export interface UserProfile {
  firstName: string;
  lastName?: string;
  profileImage?: string;
  mobileNumber?: string;
  smsConsent?: boolean;
  country?: string;
  stateProvince?: string;
  gender?: string;
  ageGroup?: string;
}

export interface SavedResource {
  id: string;
  title: string;
  category: "Guide" | "Article" | "Media" | "Recipe" | "Downloads";
  description: string;
  imageUrl: string;
  savedAt: string;
}

export interface AppState {
  // User identification
  userId: string | null;
  isFirstTimeUser: boolean;
  isLoadingUserData: boolean; // Prevent duplicate loadUserData calls

  // User data
  user: UserProfile;
  
  // Streak tracking
  currentStreak: number;
  longestStreak: number;
  lastLoginDate: string;
  loginDates: string[];
  
  // Fast tracking
  fastStartDate: string;
  fastDuration: number; // in days
  currentWeek: number;
  fastConfig: FastConfig;
  hasSeenCompletionVideo: boolean; // Track if user has seen the fast completion video
  
  // Fasting items
  fastingItems: FastingItem[];
  
  // Devotionals
  devotionals: DevotionalData[];
  currentDayDevotional: DevotionalData | null;
  
  // Journal entries with pagination
  journalEntries: JournalEntry[];
  journalHasMore: boolean;
  journalNextCursor: string | undefined;
  journalLoading: boolean;
  
  // Saved resources
  savedResources: SavedResource[];
  
  // Actions
  setUserId: (userId: string | null) => void;
  setIsFirstTimeUser: (isFirstTime: boolean) => void;
  clearUserData: () => void;
  loadUserData: () => Promise<void>;
  loadDevotionals: () => Promise<void>;
  loadJournalEntries: (loadMore?: boolean) => Promise<void>;
  updateLoginStreak: () => Promise<void>;
  setUser: (user: Partial<UserProfile>) => Promise<void>;
  setFastingItems: (items: FastingItem[]) => void;
  setDevotional: (devotional: DevotionalData) => void;
  initializeFast: (startDate: string, duration?: number, journeyType?: JourneyType, areas?: string[], isPreset?: boolean) => void;
  updateFastStartDate: (startDate: string) => void;
  setCustomFastItems: (items: FastingItem[]) => void;
  markWelcomeAsSeen: () => void;
  markWelcomeVideoAsSeen: () => Promise<void>;
  markCompletionVideoAsSeen: () => void;
  addJournalEntry: (entry: Omit<JournalEntry, "id" | "createdAt" | "updatedAt">) => Promise<void>;
  updateJournalEntry: (id: string, content: string, title?: string) => Promise<void>;
  deleteJournalEntry: (id: string) => Promise<void>;
  getJournalEntry: (id: string) => JournalEntry | undefined;
  saveResource: (resource: SavedResource) => Promise<void>;
  unsaveResource: (id: string) => Promise<void>;
  isResourceSaved: (id: string) => boolean;
}

// Mock devotional data for development - 6 days
const generateMockDevotionals = (): DevotionalData[] => {
  const today = new Date();
  
  return [
    {
      day: 1,
      date: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      theme: "Begin with Faith",
      scripture: "Matthew 17:20 - If you have faith as small as a mustard seed, you can say to this mountain, Move from here to there, and it will move. Nothing will be impossible for you.",
      content: "Welcome to your SEEK journey. Today marks the beginning of a transformative 30-day experience where we fast not just from physical things, but from distractions that keep us from drawing closer to God.\n\nFasting is an ancient spiritual discipline that creates space in our hearts and minds for God to work. As we begin this journey together, remember that every small step of faith matters.\n\nToday, we fast with intention - not just giving up something, but making room for something greater. Let this be a time of seeking God's presence, wisdom, and direction for your life.\n\nMay your faith grow stronger with each passing day of this journey.",
      journalPrompt: "What are you hoping to discover about yourself and your relationship with God during these 30 days? Write about your intentions and prayers for this SEEK journey.",
      backgroundImage: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=800&fit=crop"
    },
    {
      day: 2,
      date: new Date(today.getTime() - 4 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      theme: "The Power of Stillness",
      scripture: "Psalm 46:10 - Be still, and know that I am God; I will be exalted among the nations, I will be exalted in the earth.",
      content: "In our fast-paced world, stillness has become a rare commodity. We fill every moment with noise, activity, and distraction. But God invites us to something different - to be still and know Him.\n\nStillness is not empty passivity. It is the active choice to quiet our minds and hearts before God. In the silence, we create space to hear His voice, to feel His presence, and to understand His will for our lives.\n\nAs you continue your fast today, practice moments of intentional stillness. Step away from the noise. Turn off the distractions. Sit quietly and simply be present with God.\n\nIn the stillness, you will discover a peace that surpasses understanding and a connection to the divine that transforms everything.",
      journalPrompt: "When was the last time you experienced true stillness before God? What makes it difficult for you to be still? What would it look like to incorporate more stillness into your daily life?",
      backgroundImage: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=800&fit=crop"
    },
    {
      day: 3,
      date: new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      theme: "Embracing Gratitude",
      scripture: "1 Thessalonians 5:16-18 - Rejoice always, pray continually, give thanks in all circumstances; for this is God's will for you in Christ Jesus.",
      content: "Gratitude is more than just saying thank you. It is a posture of the heart that recognizes every good gift comes from above. When we cultivate gratitude, we shift our focus from what we lack to the abundance we have been given.\n\nDuring this fast, as you set aside certain comforts and habits, you may become more aware of what you truly need versus what you simply want. This awareness can deepen your gratitude for the essentials - breath, life, relationships, and Gods unfailing love.\n\nToday, practice gratitude intentionally. Thank God for the obvious blessings, but also for the challenges that strengthen you and the trials that draw you closer to Him.\n\nA grateful heart is a magnet for Gods presence and peace.",
      journalPrompt: "List 10 things you are grateful for today. How has fasting helped you see blessings you might have overlooked? How can you make gratitude a daily practice?",
      backgroundImage: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=800&fit=crop"
    },
    {
      day: 4,
      date: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      theme: "Surrendering Control",
      scripture: "Proverbs 3:5-6 - Trust in the Lord with all your heart and lean not on your own understanding; in all your ways submit to him, and he will make your paths straight.",
      content: "Control is an illusion we desperately cling to. We plan, strategize, and try to manage every detail of our lives, believing we can secure our own future. But God calls us to something radical - complete surrender.\n\nSurrender does not mean giving up or being passive. It means actively trusting that Gods plans are better than our own. It means laying down our need to control outcomes and instead walking in faith, step by step.\n\nYour fast is a practice in surrender. Every time you resist something you want, you are declaring that God is enough. You are choosing to trust Him over your own desires.\n\nWhat areas of your life are you still holding tightly? Today, practice opening your hands and releasing control to the One who holds all things together.",
      journalPrompt: "What areas of your life do you struggle to surrender to God? Why is it hard to let go of control? What would change if you fully trusted God with every aspect of your life?",
      backgroundImage: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=800&fit=crop"
    },
    {
      day: 5,
      date: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      theme: "Living in Purpose",
      scripture: "Jeremiah 29:11 - For I know the plans I have for you, declares the Lord, plans to prosper you and not to harm you, plans to give you hope and a future.",
      content: "You were not created by accident. Every breath you take has purpose. Every talent you possess was given for a reason. God has a unique plan for your life - one that only you can fulfill.\n\nBut discovering and walking in that purpose requires clarity, and clarity requires space. When our lives are cluttered with distractions and noise, we cannot hear the still, small voice of God guiding us toward our calling.\n\nThis fast is creating that space. As you remove unnecessary things, you make room for what truly matters. You begin to see more clearly who you are meant to be and what you are meant to do.\n\nToday, ask God to reveal His purpose for your life. Listen carefully. Write down what you sense. Then take one step in that direction.",
      journalPrompt: "What do you believe God has called you to do? What gifts and passions has He placed in your heart? What is one step you can take today to move toward living in greater purpose?",
      backgroundImage: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=800&fit=crop"
    },
    {
      day: 6,
      date: today.toISOString().split("T")[0],
      theme: "Strength in Community",
      scripture: "Ecclesiastes 4:9-10 - Two are better than one, because they have a good return for their labor: If either of them falls down, one can help the other up. But pity anyone who falls and has no one to help them up.",
      content: "We were never meant to walk this journey alone. God designed us for community, for connection, for relationship. When we try to go it alone, we miss out on the strength, encouragement, and wisdom that comes from doing life together.\n\nYour fast is more powerful when shared with others. When you gather with fellow seekers, you multiply the impact of your prayers and deepen your commitment. You inspire each other to keep going when the journey gets difficult.\n\nCommunity is not just about having people around you. It is about authentic relationship - being known, being vulnerable, being supported, and supporting others in return.\n\nToday, reach out to someone in your community. Share what God is teaching you. Ask how you can pray for them. Let them into your journey.",
      journalPrompt: "Who is walking alongside you in this SEEK journey? How has community strengthened your faith? Who can you reach out to today to encourage and support?",
      backgroundImage: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=800&fit=crop"
    }
  ];
};

// NOTE: generateMockJournalEntries() removed - journal entries should come from Supabase only

// Progressive fast items for Hiker/Journeyman journey (traditional SEEK)
const hikerFastingItems: FastingItem[] = [
  // Week 1 - Food
  { id: "h1", name: "Caffeine", category: "Food", week: 1, icon: "cafe-outline" },
  { id: "h2", name: "Sugar", category: "Food", week: 1, icon: "ice-cream-outline" },
  { id: "h3", name: "Alcohol", category: "Food", week: 1, icon: "beer-outline" },
  
  // Week 2 - Food
  { id: "h4", name: "Dairy", category: "Food", week: 2, icon: "water-outline" },
  { id: "h5", name: "Red Meat", category: "Food", week: 2, icon: "restaurant-outline" },
  { id: "h6", name: "Fried Foods", category: "Food", week: 2, icon: "fast-food-outline" },
  
  // Week 3 - Food
  { id: "h7", name: "Meat", category: "Food", week: 3, icon: "nutrition-outline" },
  { id: "h8", name: "Processed Foods", category: "Food", week: 3, icon: "pizza-outline" },
  { id: "h9", name: "White Bread", category: "Food", week: 3, icon: "basket-outline" },
  { id: "h10", name: "Pasta", category: "Food", week: 3, icon: "restaurant-outline" },
  
  // Financial - Week 1
  { id: "h11", name: "Food Deliveries", category: "Finances", week: 1, icon: "bicycle-outline" },
  
  // Financial - Week 2
  { id: "h12", name: "Credit Card", category: "Finances", week: 2, icon: "card-outline" },
  { id: "h13", name: "Dining Out", category: "Finances", week: 2, icon: "storefront-outline" },
  
  // Financial - Week 3
  { id: "h14", name: "Shopping", category: "Finances", week: 3, icon: "cart-outline" },
  
  // Financial - Week 4
  { id: "h15", name: "Saving", category: "Finances", week: 4, icon: "wallet-outline" },
  
  // Focus - Week 1
  { id: "h16", name: "Gaming", category: "Focus", week: 1, icon: "game-controller-outline" },
  { id: "h17", name: "Social Media", category: "Focus", week: 1, icon: "logo-instagram" },
  
  // Focus - Week 2
  { id: "h18", name: "Gaming", category: "Focus", week: 2, icon: "game-controller-outline" },
  { id: "h19", name: "Social Media", category: "Focus", week: 2, icon: "logo-instagram" },
  
  // Focus - Week 3
  { id: "h20", name: "Digital Entertainment", category: "Focus", week: 3, icon: "tv-outline" },
  { id: "h21", name: "Talking", category: "Focus", week: 3, icon: "chatbubbles-outline" },
  
  // Focus - Week 4
  { id: "h22", name: "Talking", category: "Focus", week: 4, icon: "chatbubbles-outline" },
];

// Mock fasting items for testing - comprehensive list
const mockFastingItems: FastingItem[] = [
  // Food items
  { id: "1", name: "Caffeine", category: "Food", week: 1, icon: "cafe-outline" },
  { id: "2", name: "Sugar", category: "Food", week: 1, icon: "ice-cream-outline" },
  { id: "3", name: "Alcohol", category: "Food", week: 1, icon: "beer-outline" },
  { id: "4", name: "Dairy", category: "Food", week: 1, icon: "water-outline" },
  { id: "5", name: "Red Meat", category: "Food", week: 1, icon: "restaurant-outline" },
  { id: "6", name: "Fried Foods", category: "Food", week: 1, icon: "fast-food-outline" },
  { id: "7", name: "Fish", category: "Food", week: 1, icon: "fish-outline" },
  { id: "8", name: "Chicken", category: "Food", week: 1, icon: "egg-outline" },
  { id: "9", name: "Pork", category: "Food", week: 1, icon: "restaurant-outline" },
  { id: "10", name: "Meat", category: "Food", week: 1, icon: "nutrition-outline" },
  { id: "11", name: "Processed Foods", category: "Food", week: 1, icon: "pizza-outline" },
  { id: "12", name: "White Bread", category: "Food", week: 1, icon: "basket-outline" },
  { id: "13", name: "Potatoes", category: "Food", week: 1, icon: "leaf-outline" },
  { id: "14", name: "Pasta", category: "Food", week: 1, icon: "restaurant-outline" },
  { id: "15", name: "Dining Out", category: "Food", week: 1, icon: "storefront-outline" },
  { id: "16", name: "Food Deliveries", category: "Food", week: 1, icon: "bicycle-outline" },
  
  // Financial items
  { id: "17", name: "Credit Card", category: "Finances", week: 1, icon: "card-outline" },
  { id: "18", name: "Shopping", category: "Finances", week: 1, icon: "cart-outline" },
  { id: "19", name: "Online Shopping", category: "Finances", week: 1, icon: "laptop-outline" },
  { id: "20", name: "In-Person Shopping", category: "Finances", week: 1, icon: "storefront-outline" },
  { id: "21", name: "Saving", category: "Finances", week: 1, icon: "wallet-outline" },
  
  // Focus items
  { id: "22", name: "Gaming", category: "Focus", week: 1, icon: "game-controller-outline" },
  { id: "23", name: "Social Media", category: "Focus", week: 1, icon: "logo-instagram" },
  { id: "24", name: "Digital Entertainment", category: "Focus", week: 1, icon: "tv-outline" },
  { id: "25", name: "Technology", category: "Focus", week: 1, icon: "laptop-outline" },
  { id: "26", name: "Talking", category: "Focus", week: 1, icon: "chatbubbles-outline" },
  { id: "27", name: "Texting", category: "Focus", week: 1, icon: "chatbox-ellipses-outline" },
  { id: "28", name: "Cell Phone", category: "Focus", week: 1, icon: "phone-portrait-outline" },
];

// NOTE: generateTestLoginDates() removed - was causing issues with new user login streaks

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Initial state
      userId: null,
      isFirstTimeUser: false,
      isLoadingUserData: false,

      user: {
        firstName: "", // Will be set after registration/login
        lastName: "",
      },

      // Clean initial state - all data loaded from Supabase
      currentStreak: 0,
      longestStreak: 0,
      lastLoginDate: "",
      loginDates: [],

      fastStartDate: "",
      fastDuration: 30,
      currentWeek: 1,
      fastConfig: {
        journeyType: null,
        hasCompletedSetup: false,
        hasSeenWelcome: false,
        hasSeenWelcomeVideo: false,
        areas: [],
        isPreset: false,
        customItems: undefined,
      },
      hasSeenCompletionVideo: false,

      fastingItems: [],

      // Devotionals use mock data as fallback when Supabase fails
      devotionals: generateMockDevotionals(),
      currentDayDevotional: generateMockDevotionals()[0],

      journalEntries: [],
      journalHasMore: false,
      journalNextCursor: undefined,
      journalLoading: false,
      
      savedResources: [],
      
      // Actions
      setUserId: (userId) => {
        set({ userId });
      },
      
      setIsFirstTimeUser: (isFirstTime) => {
        set({ isFirstTimeUser: isFirstTime });
      },
      
      clearUserData: () => {
        // Clear all user data on logout
        // Fast configuration will be loaded from Supabase for each user
        set({
          userId: null,
          isFirstTimeUser: false,
          isLoadingUserData: false,
          user: { firstName: "", lastName: "" },
          currentStreak: 0,
          longestStreak: 0,
          lastLoginDate: "",
          loginDates: [],
          fastStartDate: "",
          fastDuration: 30,
          currentWeek: 1,
          fastConfig: {
            journeyType: null,
            hasCompletedSetup: false,
            hasSeenWelcome: false,
            hasSeenWelcomeVideo: false,
            areas: [],
            isPreset: false,
            customItems: undefined,
          },
          hasSeenCompletionVideo: false,
          fastingItems: [],
          devotionals: generateMockDevotionals(),
          currentDayDevotional: generateMockDevotionals()[0],
          journalEntries: [],
          journalHasMore: false,
          journalNextCursor: undefined,
          journalLoading: false,
          savedResources: [],
        });
      },
      
      loadUserData: async () => {
        // Prevent duplicate calls
        const state = get();
        if (state.isLoadingUserData) {
          if (__DEV__) {
          console.log("⏭️ loadUserData already in progress, skipping duplicate call");
          }
          return;
        }

        try {
          set({ isLoadingUserData: true });
          if (__DEV__) {
          console.log("=== START loadUserData ===");
          }
          const startTime = Date.now();

          // Get the current user ID with timeout
          if (__DEV__) {
          console.log("📍 Step 1: Getting auth user...");
          }
          const authUserPromise = supabase.auth.getUser();
          const authUserTimeout = new Promise<{ data: { user: null } }>((resolve) =>
            setTimeout(() => {
              if (__DEV__) {
              console.warn("⏱️ Auth user fetch timed out after 5s, continuing with cached session");
              }
              resolve({ data: { user: null } });
            }, 5000)
          );

          const { data: { user: authUser } } = await Promise.race([
            authUserPromise,
            authUserTimeout
          ]);

          let finalUserId: string;

          if (!authUser) {
            if (__DEV__) {
            console.warn("⚠️ No auth user from getUser() - attempting to get from session instead");
            }
            // Try to get user from session as fallback
            const { data: { session } } = await supabase.auth.getSession();
            if (!session?.user) {
              if (__DEV__) {
              console.log("ℹ️ No authenticated user found - user may have logged out");
              }
              set({ isLoadingUserData: false });
              return;
            }
            if (__DEV__) {
            console.log(`✅ Got user from session: ${session.user.id} (${Date.now() - startTime}ms)`);
            }
            finalUserId = session.user.id;
          } else {
            if (__DEV__) {
            console.log(`✅ Auth user ID: ${authUser.id} (${Date.now() - startTime}ms)`);
            }
            finalUserId = authUser.id;
          }

          // Set userId first to ensure proper persistence
          set({ userId: finalUserId });
          
          // Load all data in parallel for faster loading with individual timeouts
          if (__DEV__) {
          console.log("📍 Step 2: Fetching all data in parallel...");
          }
          const fetchStartTime = Date.now();
          
          // Helper to add timeout to any promise
          const withTimeout = <T>(promise: Promise<T>, timeoutMs: number, defaultValue: T): Promise<T> => {
            return Promise.race([
              promise,
              new Promise<T>((resolve) =>
                setTimeout(() => {
                  if (__DEV__) {
                  console.warn(`Request timed out after ${timeoutMs}ms, using default`);
                  }
                  resolve(defaultValue);
                }, timeoutMs)
              )
            ]);
          };

          const [
            userProfile,
            streakData,
            loginDates,
            savedResources,
            fastData,
          ]: [any | null, any | null, string[], any[], any | null] = await Promise.all([
            withTimeout(
              UserService.fetchUserProfile(),
              3000,
              null
            ).catch(err => {
              if (__DEV__) {
              console.error("Error fetching profile:", err);
              }
              return null;
            }),
            withTimeout(
              UserService.fetchStreakData(),
              3000,
              null
            ).catch(err => {
              if (__DEV__) {
              console.error("Error fetching streak:", err);
              }
              return null;
            }),
            withTimeout(
              UserService.fetchLoginDates(),
              3000,
              []
            ).catch(err => {
              if (__DEV__) {
              console.error("Error fetching login dates:", err);
              }
              return [];
            }),
            withTimeout(
              ResourcesService.fetchSavedResources(),
              3000,
              []
            ).catch(err => {
              if (__DEV__) {
              console.error("Error fetching resources:", err);
              }
              return [];
            }),
            withTimeout(
              FastService.fetchFastConfig(),
              3000,
              null
            ).catch(err => {
              if (__DEV__) {
              console.error("Error fetching fast config:", err);
              }
              return null;
            }),
          ]);
          
          if (__DEV__) {
          console.log(`📍 Step 3: Critical data fetched (${Date.now() - fetchStartTime}ms)`);
          }
          if (__DEV__) {
          console.log("- Profile:", userProfile ? "✅" : "❌");
          }
          if (__DEV__) {
          console.log("- Streak:", streakData ? "✅" : "❌");
          }
          if (__DEV__) {
          console.log("- Login dates:", loginDates.length);
          }
          if (__DEV__) {
          console.log("- Saved resources:", savedResources.length);
          }
          if (__DEV__) {
          console.log("- Fast config:", fastData ? "✅" : "❌");
          }
          
          // If profile doesn't exist yet, wait and retry once (for OAuth users)
          let finalProfile = userProfile;
          if (!userProfile) {
            if (__DEV__) {
            console.log("📍 Step 4: Profile not found, waiting for database trigger (1000ms)...");
            }
            await new Promise(resolve => setTimeout(resolve, 1000));

            if (__DEV__) {
            console.log("📍 Step 5: Retrying profile fetch...");
            }
            finalProfile = await withTimeout(
              UserService.fetchUserProfile(),
              2000,
              null
            ).catch(() => null);

            if (!finalProfile) {
              if (__DEV__) {
              console.warn("Profile still not found after retry - using defaults");
              }
            }
          }
          
          // Update local state with fetched data
          if (__DEV__) {
          console.log("📍 Step 6: Setting state with fetched data...");
          }
          if (__DEV__) {
          console.log("  - Streak data from DB:", streakData);
          }
          if (__DEV__) {
          console.log("  - Login dates from DB:", loginDates);
          }

          // Recalculate current streak from login dates (don't trust DB value)
          const calculatedStreak = calculateStreakFromDates(loginDates);
          if (__DEV__) {
          console.log("  - Calculated streak from dates:", calculatedStreak);
          }

          // Use the calculated streak if it's different from DB
          const currentStreak = calculatedStreak;
          const longestStreak = Math.max(streakData?.longestStreak || 0, calculatedStreak);

          // If calculated streak differs from DB, update Supabase
          if (streakData && calculatedStreak !== streakData.currentStreak) {
            if (__DEV__) {
            console.log(`  ⚠️ Streak mismatch! DB: ${streakData.currentStreak}, Calculated: ${calculatedStreak}`);
            }
            if (__DEV__) {
            console.log("  🔄 Updating Supabase with correct streak...");
            }
            const today = getTodayLocal();
            UserService.updateStreakData({
              currentStreak: calculatedStreak,
              longestStreak,
              lastLoginDate: today,
            }).catch(err => console.error("Failed to update streak in DB:", err));
          }

          // IMPORTANT: If lastLoginDate is today but today is not in loginDates, add it
          // This fixes the case where the database was updated but login_dates table wasn't
          const todayStr = getTodayLocal();
          if (streakData?.lastLoginDate === todayStr && !loginDates.includes(todayStr)) {
            if (__DEV__) {
            console.log(`  ⚠️ lastLoginDate is today but today not in loginDates - adding it now`);
            }
            UserService.addLoginDate(todayStr).catch(err => console.error("Failed to add today's login date:", err));
          }

          const newState = {
            userId: finalUserId,
            user: {
              firstName: finalProfile?.firstName || "Friend",
              lastName: finalProfile?.lastName || "",
              profileImage: finalProfile?.profileImageUrl,
              mobileNumber: finalProfile?.mobileNumber,
              smsConsent: finalProfile?.smsConsent,
              country: finalProfile?.country,
              stateProvince: finalProfile?.stateProvince,
              gender: finalProfile?.gender,
              ageGroup: finalProfile?.ageGroup,
            },
            currentStreak,
            longestStreak,
            // IMPORTANT: For new users with no streak data, use empty string for lastLoginDate
            // This ensures updateLoginStreak will run and add today's date
            lastLoginDate: streakData?.lastLoginDate || "",
            loginDates,
            journalEntries: [], // Will be loaded separately in background
            journalHasMore: false,
            journalNextCursor: undefined,
            savedResources,
            // Fast configuration from Supabase (or keep defaults if not found)
            ...(fastData ? {
              fastConfig: fastData.fastConfig,
              fastStartDate: fastData.fastStartDate,
              fastDuration: fastData.fastDuration,
              currentWeek: fastData.currentWeek,
              fastingItems: fastData.fastingItems,
              // Update devotionals based on fast start date
              currentDayDevotional: (() => {
                const currentDay = getCurrentFastDay(fastData.fastStartDate);
                const devotionals = generateMockDevotionals();
                return devotionals.find(d => d.day === currentDay) || devotionals[0];
              })(),
            } : {
              // Explicitly set defaults for first-time users
              fastConfig: {
                journeyType: null,
                hasCompletedSetup: false,
                hasSeenWelcome: false,
                hasSeenWelcomeVideo: false,
                areas: [],
                isPreset: false,
                customItems: undefined,
              },
            }),
          };
          
          if (__DEV__) {
          console.log(`Setting new state - hasCompletedSetup: ${newState.fastConfig?.hasCompletedSetup}`);
          }
          set(newState);
          
          if (__DEV__) {
          console.log(`Total load time: ${Date.now() - startTime}ms`);
          }
          
          // Load devotionals from Supabase (non-blocking, with timeout)
          if (__DEV__) {
          console.log("📍 Step 7: Loading devotionals (non-blocking)...");
          }
          withTimeout(
            get().loadDevotionals(),
            2000,
            undefined
          ).catch(error => {
            if (__DEV__) {
            console.error("Error loading devotionals (non-critical):", error);
            }
          });
          
          // Load journal entries in background (non-blocking)
          if (__DEV__) {
          console.log("📍 Step 8: Loading journal entries (background)...");
          }
          get().loadJournalEntries(false).catch(error => {
            if (__DEV__) {
            console.error("Error loading journal entries (non-critical):", error);
            }
            // App continues with empty journal entries
          });

          if (__DEV__) {
          console.log(`=== END loadUserData (${Date.now() - startTime}ms total) ===`);
          }
          set({ isLoadingUserData: false });
        } catch (error) {
          if (__DEV__) {
          console.error("Error loading user data:", error);
          }
          // Set default values on error so the app doesn't hang
          const { data: { user: authUser } } = await supabase.auth.getUser();
          set({
            userId: authUser?.id || null,
            user: { firstName: "Friend", lastName: "" },
            currentStreak: 0,
            longestStreak: 0,
            lastLoginDate: new Date().toISOString().split("T")[0],
            loginDates: [],
            journalEntries: [],
            journalHasMore: false,
            journalNextCursor: undefined,
            savedResources: [],
            isLoadingUserData: false,
          });
        }
      },
      
      loadDevotionals: async () => {
        try {
          if (__DEV__) {
          console.log("Loading devotionals from Supabase...");
          }
          const devotionals = await DevotionalsService.fetchDevotionals();

          if (devotionals.length === 0) {
            if (__DEV__) {
            console.warn("No devotionals found in Supabase, using fallback");
            }
            // Fallback to mock data if database is empty
            set({
              devotionals: generateMockDevotionals(),
              currentDayDevotional: generateMockDevotionals()[5],
            });
            return;
          }

          if (__DEV__) {
          console.log(`Loaded ${devotionals.length} devotionals from Supabase`);
          }

          // Get current day devotional based on fast start date
          const state = get();
          const currentDay = getCurrentFastDay(state.fastStartDate);
          if (__DEV__) {
          console.log(`📅 Fast start date: ${state.fastStartDate}`);
          }
          if (__DEV__) {
          console.log(`📅 Calculated current day: ${currentDay}`);
          }
          if (__DEV__) {
          console.log(`📚 Available devotional days: ${devotionals.map(d => d.day).join(', ')}`);
          }
          const todayDevotional = devotionals.find(d => d.day === currentDay) || devotionals[0];
          if (!devotionals.find(d => d.day === currentDay)) {
            if (__DEV__) {
            console.warn(`⚠️ No devotional found for day ${currentDay}, falling back to day ${todayDevotional?.day}`);
            }
          }
          if (__DEV__) {
          console.log(`📖 Selected devotional: Day ${todayDevotional?.day} - ${todayDevotional?.theme}`);
          }

          set({
            devotionals,
            currentDayDevotional: todayDevotional,
          });
        } catch (error) {
          if (__DEV__) {
          console.error("Error loading devotionals:", error);
          }
          // Fallback to mock data on error
          set({
            devotionals: generateMockDevotionals(),
            currentDayDevotional: generateMockDevotionals()[5],
          });
        }
      },
      
      loadJournalEntries: async (loadMore = false) => {
        try {
          const state = get();

          // Prevent multiple simultaneous loads
          if (state.journalLoading) {
            if (__DEV__) {
            console.log("Journal entries already loading, skipping...");
            }
            return;
          }

          set({ journalLoading: true });

          const cursor = loadMore ? state.journalNextCursor : undefined;
          if (__DEV__) {
          console.log(`Loading journal entries ${loadMore ? "(load more)" : "(initial)"}...`);
          }

          const result = await JournalService.fetchJournalEntries(6, cursor);
          
          if (loadMore) {
            // Append to existing entries
            set({
              journalEntries: [...state.journalEntries, ...result.entries],
              journalHasMore: result.hasMore,
              journalNextCursor: result.nextCursor,
              journalLoading: false,
            });
            if (__DEV__) {
            console.log(`Loaded ${result.entries.length} more journal entries`);
            }
          } else {
            // Replace entries (initial load or refresh)
            set({
              journalEntries: result.entries,
              journalHasMore: result.hasMore,
              journalNextCursor: result.nextCursor,
              journalLoading: false,
            });
            if (__DEV__) {
            console.log(`Loaded ${result.entries.length} journal entries (initial)`);
            }
          }
        } catch (error) {
          if (__DEV__) {
          console.error("Error loading journal entries:", error);
          }
          set({ journalLoading: false });
        }
      },
      
      updateLoginStreak: async () => {
        try {
          // Check if user is authenticated first
          const { data: { user: authUser } } = await supabase.auth.getUser();
          if (!authUser) {
            if (__DEV__) {
            console.log("No authenticated user, skipping streak update");
            }
            return;
          }

          const today = getTodayLocal();
          const state = get();

          if (__DEV__) {
          console.log("🔥 updateLoginStreak called");
          }
          if (__DEV__) {
          console.log("  - Today:", today);
          }
          if (__DEV__) {
          console.log("  - Last login date:", state.lastLoginDate);
          }
          if (__DEV__) {
          console.log("  - Current login dates:", state.loginDates);
          }
          if (__DEV__) {
          console.log("  - Current streak:", state.currentStreak);
          }

          // Only update if it's a new day
          if (state.lastLoginDate !== today) {
            const yesterdayStr = getYesterdayLocal();

            let newStreak = 1;
            let newLoginDates = [...state.loginDates];

            if (state.lastLoginDate === yesterdayStr) {
              // Consecutive day
              newStreak = state.currentStreak + 1;
              if (__DEV__) {
              console.log("  ✅ Consecutive login! New streak:", newStreak);
              }
            } else {
              if (__DEV__) {
              console.log("  🔄 Non-consecutive login, resetting streak to 1");
              }
            }

            if (!newLoginDates.includes(today)) {
              newLoginDates.push(today);
              if (__DEV__) {
              console.log("  📅 Adding today to login dates:", today);
              }
            } else {
              if (__DEV__) {
              console.log("  ⏭️ Today already in login dates");
              }
            }

            const newLongestStreak = Math.max(state.longestStreak, newStreak);

            // Update streak data in Supabase
            if (__DEV__) {
            console.log("  💾 Updating streak data in Supabase...");
            }
            const streakUpdateSuccess = await UserService.updateStreakData({
              currentStreak: newStreak,
              longestStreak: newLongestStreak,
              lastLoginDate: today,
            });
            if (__DEV__) {
            console.log("  Streak update result:", streakUpdateSuccess ? "✅ Success" : "❌ Failed");
            }

            // Add today's login date to Supabase
            if (__DEV__) {
            console.log("  💾 Adding login date to Supabase...");
            }
            const loginDateSuccess = await UserService.addLoginDate(today);
            if (__DEV__) {
            console.log("  Login date add result:", loginDateSuccess ? "✅ Success" : "❌ Failed");
            }

            // Update local state
            if (__DEV__) {
            console.log("  📝 Updating local state...");
            }
            set({
              currentStreak: newStreak,
              longestStreak: newLongestStreak,
              lastLoginDate: today,
              loginDates: newLoginDates,
            });
            if (__DEV__) {
            console.log("  ✅ Local state updated successfully");
            }
            if (__DEV__) {
            console.log("  🔥 Final login dates:", newLoginDates);
            }
          } else {
            if (__DEV__) {
            console.log("  ⏭️ Already logged in today, skipping update");
            }
          }
        } catch (error) {
          if (__DEV__) {
          console.error("❌ Error updating login streak:", error);
          }
          // Silently fail - don't break the app
        }
      },
      
      setUser: async (user) => {
        // Update in Supabase first
        await UserService.updateUserProfile({
          firstName: user.firstName,
          lastName: user.lastName,
          profileImageUrl: user.profileImage,
        });
        
        // Update local state
        set((state) => ({
          user: { ...state.user, ...user },
        }));
      },
      
      setFastingItems: (items) => {
        set({ fastingItems: items });
      },
      
      setDevotional: (devotional) => {
        set({ currentDayDevotional: devotional });
      },
      
      initializeFast: async (startDate, duration = 30, journeyType = 'walker', areas = [], isPreset = false) => {
        try {
          if (__DEV__) {
          console.log("=== START initializeFast ===");
          }
          if (__DEV__) {
          console.log("Journey type:", journeyType);
          }
          if (__DEV__) {
          console.log("Start date:", startDate);
          }
          
          const start = new Date(startDate);
          const today = new Date();
          const diffTime = Math.abs(today.getTime() - start.getTime());
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          const currentWeek = Math.ceil(diffDays / 7);
          
          // Get appropriate fasting items based on journey type
          let weekItems: FastingItem[] = [];
          
          if (journeyType === 'hiker' && isPreset) {
            // Progressive fast: only show items up to current week, filtered by selected areas
            weekItems = hikerFastingItems.filter(item => {
              const itemCategory = item.category.toLowerCase();
              return item.week <= currentWeek && areas.some(area => {
                // Match category to area (handle both "Food" and "food", "Finances" and "financial", "Focus" and "focus")
                if (area === 'food' && itemCategory === 'food') return true;
                if (area === 'financial' && (itemCategory === 'finances' || itemCategory === 'financial')) return true;
                if (area === 'focus' && itemCategory === 'focus') return true;
                return false;
              });
            });
          } else if (journeyType === 'custom' || !isPreset) {
            // Custom items will be set separately via setCustomFastItems
            weekItems = [];
          } else {
            // Walker/Trekker: use default items (all week 1), filtered by selected areas
            weekItems = mockFastingItems.filter(item => {
              const itemCategory = item.category.toLowerCase();
              return areas.some(area => {
                // Match category to area (handle both "Food" and "food", "Finances" and "financial", "Focus" and "focus")
                if (area === 'food' && itemCategory === 'food') return true;
                if (area === 'financial' && (itemCategory === 'finances' || itemCategory === 'financial')) return true;
                if (area === 'focus' && itemCategory === 'focus') return true;
                return false;
              });
            });
          }
          
          // Get the current day devotional based on start date
          const currentDay = getCurrentFastDay(startDate);
          const state = get();
          const todayDevotional = state.devotionals.find(d => d.day === currentDay) || state.devotionals[0];
          
          const newFastConfig: FastConfig = {
            journeyType,
            hasCompletedSetup: true,
            hasSeenWelcome: true,
            hasSeenWelcomeVideo: true,
            areas,
            isPreset,
            customItems: undefined,
          };
          
          // Update local state FIRST - this ensures the button works even if Supabase fails
          if (__DEV__) {
          console.log("Setting hasCompletedSetup to true");
          }
          set({
            fastStartDate: startDate,
            fastDuration: duration,
            currentWeek,
            fastingItems: weekItems,
            currentDayDevotional: todayDevotional,
            fastConfig: newFastConfig,
            hasSeenCompletionVideo: false, // Reset so video plays again when new journey completes
          });
          
          if (__DEV__) {
          console.log("Local state updated, hasCompletedSetup:", get().fastConfig.hasCompletedSetup);
          }
          
          // Try to load devotionals (non-blocking)
          try {
            await get().loadDevotionals();
          } catch (error) {
            if (__DEV__) {
            console.error("Error loading devotionals (non-critical):", error);
            }
          }
          
          // Save to Supabase - BLOCKING to ensure it completes before navigation
          if (__DEV__) {
          console.log("Saving fast config to Supabase...");
          }
          const saveSuccess = await FastService.saveFastConfig(
            newFastConfig,
            startDate,
            duration,
            currentWeek,
            weekItems
          );
          
          if (saveSuccess) {
            if (__DEV__) {
            console.log("✅ Fast config saved to Supabase successfully");
            }
          } else {
            if (__DEV__) {
            console.error("❌ Failed to save fast config to Supabase");
            }
            // Still continue - local state is set
          }
          
          if (__DEV__) {
          console.log("=== END initializeFast ===");
          }
        } catch (error) {
          if (__DEV__) {
          console.error("Critical error in initializeFast:", error);
          }
          // Even on error, try to set hasCompletedSetup to true
          set((state) => ({
            fastConfig: {
              ...state.fastConfig,
              hasCompletedSetup: true,
              hasSeenWelcome: true,
            },
          }));
        }
      },
      
      updateFastStartDate: async (startDate) => {
        const start = new Date(startDate);
        const today = new Date();
        const diffTime = Math.abs(today.getTime() - start.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        const currentWeek = Math.ceil(diffDays / 7);
        
        // Update local state
        set({
          fastStartDate: startDate,
          currentWeek,
        });
        
        // Reload devotionals to get the correct current day devotional
        await get().loadDevotionals();
        
        // Save to Supabase
        const state = get();
        await FastService.saveFastConfig(
          state.fastConfig,
          startDate,
          state.fastDuration,
          currentWeek,
          state.fastingItems
        );
      },
      
      setCustomFastItems: async (items) => {
        const state = get();
        const newFastConfig = {
          ...state.fastConfig,
          customItems: items,
          hasCompletedSetup: true,
        };
        
        // Update local state
        set({
          fastingItems: items,
          fastConfig: newFastConfig,
        });
        
        // Save to Supabase
        await FastService.saveFastConfig(
          newFastConfig,
          state.fastStartDate,
          state.fastDuration,
          state.currentWeek,
          items
        );
      },
      
      markWelcomeAsSeen: async () => {
        set((state) => ({
          fastConfig: {
            ...state.fastConfig,
            hasSeenWelcome: true,
          },
        }));

        // Save to Supabase
        await FastService.markWelcomeSeen();
      },

      markWelcomeVideoAsSeen: async () => {
        set((state) => ({
          fastConfig: {
            ...state.fastConfig,
            hasSeenWelcomeVideo: true,
          },
        }));

        // Save to Supabase
        await FastService.markWelcomeVideoSeen();
      },

      markCompletionVideoAsSeen: () => {
        set({ hasSeenCompletionVideo: true });
      },

      addJournalEntry: async (entry) => {
        // Save to Supabase first
        const savedEntry = await JournalService.createJournalEntry(entry);
        
        if (savedEntry) {
          // Prepend new entry to the beginning of the list (newest first)
          set((state) => ({
            journalEntries: [savedEntry, ...state.journalEntries],
          }));
        } else {
          // Fallback: save locally if Supabase fails (offline mode)
          set((state) => ({
            journalEntries: [{
              ...entry,
              id: `local-${Date.now()}`,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            }, ...state.journalEntries],
          }));
        }
      },
      
      updateJournalEntry: async (id, content, title) => {
        // Update in Supabase first
        const success = await JournalService.updateJournalEntry(id, content, title);
        
        if (success) {
          // Update local state
          set((state) => {
            const entries = state.journalEntries.map(e => 
              e.id === id 
                ? {
                    ...e,
                    content,
                    title: title !== undefined ? title : e.title,
                    updatedAt: new Date().toISOString(),
                  }
                : e
            );
            return { journalEntries: entries };
          });
        }
      },
      
      deleteJournalEntry: async (id) => {
        // Delete from Supabase first
        const success = await JournalService.deleteJournalEntry(id);
        
        if (success) {
          // Update local state
          set((state) => ({
            journalEntries: state.journalEntries.filter(e => e.id !== id),
          }));
        }
      },
      
      getJournalEntry: (id) => {
        return get().journalEntries.find(e => e.id === id);
      },
      
      saveResource: async (resource) => {
        // Save to Supabase first
        const success = await ResourcesService.saveResource(resource);
        
        if (success) {
          // Update local state
          set((state) => ({
            savedResources: [...state.savedResources, resource],
          }));
        }
      },
      
      unsaveResource: async (id) => {
        // Remove from Supabase first
        const success = await ResourcesService.unsaveResource(id);
        
        if (success) {
          // Update local state
          set((state) => ({
            savedResources: state.savedResources.filter(r => r.id !== id),
          }));
        }
      },
      
      isResourceSaved: (id) => {
        return get().savedResources.some(r => r.id === id);
      },
    }),
    {
      name: "app-storage",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => {
        // Persist minimal data locally for faster load times
        // Most data loads from Supabase, but we cache some for offline/quick access
        return {
          userId: state.userId,
          devotionals: state.devotionals,
          currentDayDevotional: state.currentDayDevotional,
          // Persist fastConfig to prevent setup loop on reload
          fastConfig: state.fastConfig,
          // Persist user profile for immediate display
          user: state.user,
        };
      },
    }
  )
);