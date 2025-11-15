import { Alert } from 'react-native';
import { useAppStore } from '../state/appStore';
import { syncLocalToSupabase } from '../api/supabase-service';
import { getCurrentUser } from '../api/supabase';

/**
 * Migration Helper - Sync Local Data to Supabase
 * 
 * This helper function will sync all local data from AsyncStorage/Zustand
 * to Supabase when a user first signs in or creates an account.
 * 
 * Usage:
 * 1. User signs in or signs up
 * 2. Call syncUserData() to upload their local data
 * 3. Local data is preserved in Supabase
 */

export const syncUserData = async () => {
  try {
    // Check if user is authenticated
    const user = await getCurrentUser();
    if (!user) {
      if (__DEV__) {
      console.log('User not authenticated, skipping sync');
      }
      return { success: false, error: 'Not authenticated' };
    }

    // Get current local state
    const state = useAppStore.getState();

    if (__DEV__) {
    console.log('📤 Starting data sync to Supabase...');
    }

    // Sync data to Supabase
    const result = await syncLocalToSupabase({
      journalEntries: state.journalEntries,
      savedResources: state.savedResources,
      currentStreak: state.currentStreak,
      longestStreak: state.longestStreak,
      lastLoginDate: state.lastLoginDate,
    });

    if (result.success) {
      if (__DEV__) {
      console.log('✅ Data synced successfully!');
      }
      return { success: true };
    } else {
      if (__DEV__) {
      console.error('⚠️ Some data failed to sync:', result.errors);
      }
      return { 
        success: false, 
        errors: result.errors,
        message: 'Some items failed to sync'
      };
    }
  } catch (error) {
    if (__DEV__) {
    console.error('❌ Sync error:', error);
    }
    return { success: false, error };
  }
};

/**
 * Prompt user to sync their data after signing in
 */
export const promptDataSync = () => {
  Alert.alert(
    'Sync Your Data',
    'Would you like to sync your journal entries and saved resources to the cloud? This will back them up and make them available on other devices.',
    [
      {
        text: 'Not Now',
        style: 'cancel',
      },
      {
        text: 'Yes, Sync Now',
        onPress: async () => {
          const result = await syncUserData();
          
          if (result.success) {
            Alert.alert(
              'Success!',
              'Your data has been synced to the cloud.',
              [{ text: 'OK' }]
            );
          } else {
            Alert.alert(
              'Sync Issue',
              'Some items could not be synced. Please try again later or contact support.',
              [{ text: 'OK' }]
            );
          }
        },
      },
    ]
  );
};

/**
 * Check if this is user's first time syncing
 * Returns true if local data exists but hasn't been synced yet
 */
export const shouldPromptSync = (): boolean => {
  const state = useAppStore.getState();
  
  // Check if user has any local data worth syncing
  const hasLocalData = 
    (state.journalEntries && state.journalEntries.length > 0) ||
    (state.savedResources && state.savedResources.length > 0);
  
  // You could add a flag to state to track if sync has been done
  // For now, we'll just check if there's local data
  return hasLocalData;
};

/**
 * Example usage in your sign-in flow:
 * 
 * ```typescript
 * // After successful sign-in
 * const handleSignIn = async (email: string, password: string) => {
 *   const { data, error } = await signIn(email, password);
 *   
 *   if (data?.user && shouldPromptSync()) {
 *     promptDataSync();
 *   }
 * };
 * ```
 */
