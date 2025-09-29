import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

export interface FastingItem {
  id: string;
  name: string;
  category: "Food" | "Finances" | "Focus";
  week: number;
  icon: string;
}

export interface DevotionalData {
  day: number;
  theme: string;
  scripture: string;
  content: string;
  journalPrompt: string;
  backgroundImage?: string;
}

export interface UserProfile {
  firstName: string;
  profileImage?: string;
}

export interface AppState {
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
  
  // Fasting items
  fastingItems: FastingItem[];
  
  // Devotional
  currentDayDevotional: DevotionalData | null;
  
  // Actions
  updateLoginStreak: () => void;
  setUser: (user: Partial<UserProfile>) => void;
  setFastingItems: (items: FastingItem[]) => void;
  setDevotional: (devotional: DevotionalData) => void;
  initializeFast: (startDate: string, duration?: number) => void;
}

// Mock devotional data for development
const mockDevotionals: DevotionalData[] = [
  {
    day: 1,
    theme: "Begin with Faith",
    scripture: "Matthew 17:20 - 'If you have faith as small as a mustard seed, you can say to this mountain, Move from here to there, and it will move. Nothing will be impossible for you.'",
    content: "Welcome to your SEEK journey. Today marks the beginning of a transformative 30-day experience where we fast not just from physical things, but from distractions that keep us from drawing closer to God.\n\nFasting is an ancient spiritual discipline that creates space in our hearts and minds for God to work. As we begin this journey together, remember that every small step of faith matters.\n\nToday, we fast with intention - not just giving up something, but making room for something greater. Let this be a time of seeking God's presence, wisdom, and direction for your life.\n\nMay your faith grow stronger with each passing day of this journey.",
    journalPrompt: "What are you hoping to discover about yourself and your relationship with God during these 30 days? Write about your intentions and prayers for this SEEK journey."
  }
];

// Mock fasting items for different weeks
const mockFastingItems: FastingItem[] = [
  // Week 1 items
  { id: "1", name: "Social Media", category: "Focus", week: 1, icon: "phone-portrait-outline" },
  { id: "2", name: "Sweets", category: "Food", week: 1, icon: "ice-cream-outline" },
  { id: "3", name: "Coffee Shop Visits", category: "Finances", week: 1, icon: "cafe-outline" },
  
  // Week 2 items (added to front)
  { id: "4", name: "Entertainment", category: "Focus", week: 2, icon: "tv-outline" },
  { id: "5", name: "Fast Food", category: "Food", week: 2, icon: "fast-food-outline" },
  
  // Week 3 items
  { id: "6", name: "Online Shopping", category: "Finances", week: 3, icon: "card-outline" },
  { id: "7", name: "News/Media", category: "Focus", week: 3, icon: "newspaper-outline" },
  
  // Week 4 items
  { id: "8", name: "Snacking", category: "Food", week: 4, icon: "nutrition-outline" },
];

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Initial state
      user: {
        firstName: "Friend", // Default name until registration
      },
      
      currentStreak: 1,
      longestStreak: 1,
      lastLoginDate: new Date().toISOString().split("T")[0],
      loginDates: [new Date().toISOString().split("T")[0]],
      
      fastStartDate: new Date().toISOString().split("T")[0],
      fastDuration: 30,
      currentWeek: 1,
      
      fastingItems: mockFastingItems.filter(item => item.week <= 1),
      currentDayDevotional: mockDevotionals[0],
      
      // Actions
      updateLoginStreak: () => {
        const today = new Date().toISOString().split("T")[0];
        const state = get();
        
        if (state.lastLoginDate !== today) {
          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);
          const yesterdayStr = yesterday.toISOString().split("T")[0];
          
          let newStreak = 1;
          let newLoginDates = [...state.loginDates];
          
          if (state.lastLoginDate === yesterdayStr) {
            // Consecutive day
            newStreak = state.currentStreak + 1;
          }
          
          if (!newLoginDates.includes(today)) {
            newLoginDates.push(today);
          }
          
          set({
            currentStreak: newStreak,
            longestStreak: Math.max(state.longestStreak, newStreak),
            lastLoginDate: today,
            loginDates: newLoginDates,
          });
        }
      },
      
      setUser: (user) => {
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
      
      initializeFast: (startDate, duration = 30) => {
        const start = new Date(startDate);
        const today = new Date();
        const diffTime = Math.abs(today.getTime() - start.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        const currentWeek = Math.ceil(diffDays / 7);
        
        // Get appropriate fasting items for current week
        const weekItems = mockFastingItems.filter(item => item.week <= currentWeek);
        
        set({
          fastStartDate: startDate,
          fastDuration: duration,
          currentWeek,
          fastingItems: weekItems,
        });
      },
    }),
    {
      name: "app-storage",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        user: state.user,
        currentStreak: state.currentStreak,
        longestStreak: state.longestStreak,
        lastLoginDate: state.lastLoginDate,
        loginDates: state.loginDates,
        fastStartDate: state.fastStartDate,
        fastDuration: state.fastDuration,
        currentWeek: state.currentWeek,
      }),
    }
  )
);