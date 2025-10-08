import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

export interface UserData {
  userId: string;
  firstName: string;
  lastName?: string;
  profileImage?: string;
  
  // Streak tracking
  currentStreak: number;
  longestStreak: number;
  lastLoginDate: string;
  loginDates: string[];
  
  // Fast tracking
  fastStartDate: string;
  fastDuration: number;
  currentWeek: number;
  
  // Journal entries (stored per user)
  journalEntries: any[];
  
  // Saved resources (stored per user)
  savedResources: any[];
  
  // Fasting items (stored per user)
  fastingItems: any[];
}

interface UserStoreState {
  currentUserId: string | null;
  users: Record<string, UserData>;
  
  // Actions
  setCurrentUser: (userId: string, userData: Partial<UserData>) => void;
  clearCurrentUser: () => void;
  getCurrentUserData: () => UserData | null;
  updateUserData: (updates: Partial<UserData>) => void;
}

// User-specific store
export const useUserStore = create<UserStoreState>()(
  persist(
    (set, get) => ({
      currentUserId: null,
      users: {},
      
      setCurrentUser: (userId, userData) => {
        set((state) => {
          const existingUser = state.users[userId] || {};
          return {
            currentUserId: userId,
            users: {
              ...state.users,
              [userId]: {
                ...existingUser,
                userId,
                ...userData,
              } as UserData,
            },
          };
        });
      },
      
      clearCurrentUser: () => {
        set({ currentUserId: null });
      },
      
      getCurrentUserData: () => {
        const state = get();
        if (!state.currentUserId) return null;
        return state.users[state.currentUserId] || null;
      },
      
      updateUserData: (updates) => {
        const state = get();
        if (!state.currentUserId) return;
        
        set((state) => ({
          users: {
            ...state.users,
            [state.currentUserId!]: {
              ...state.users[state.currentUserId!],
              ...updates,
            },
          },
        }));
      },
    }),
    {
      name: "user-data-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

// Helper function to clear all user data when signing out
export const clearAllUserData = async () => {
  await AsyncStorage.removeItem("user-data-storage");
  useUserStore.getState().clearCurrentUser();
};
