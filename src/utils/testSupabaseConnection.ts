import { supabase } from '../api/supabase';

/**
 * Test Supabase Connection
 * 
 * This function tests if your app can successfully connect to Supabase.
 * Run this once to verify everything is set up correctly.
 */
export const testSupabaseConnection = async () => {
  if (__DEV__) {
  console.log('🔄 Testing Supabase connection...');
  }
  
  try {
    // Try to query the users table (will return empty, but proves connection works)
    const { error } = await supabase
      .from('users')
      .select('count')
      .limit(1);
    
    if (error) {
      if (__DEV__) {
      console.error('❌ Supabase connection FAILED:', error.message);
      }
      return { success: false, error };
    }
    
    if (__DEV__) {
    console.log('✅ Supabase connected successfully!');
    }
    if (__DEV__) {
    console.log('📊 Database tables are accessible');
    }
    return { success: true };
    
  } catch (err) {
    if (__DEV__) {
    console.error('❌ Connection error:', err);
    }
    return { success: false, error: err };
  }
};

/**
 * Usage in any component:
 * 
 * import { testSupabaseConnection } from '@/utils/testSupabaseConnection';
 * 
 * useEffect(() => {
 *   testSupabaseConnection();
 * }, []);
 */
