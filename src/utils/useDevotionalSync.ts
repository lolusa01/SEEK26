import { useEffect } from 'react';
import { useAppStore } from '../state/appStore';
import { getCurrentFastDay } from '../utils/fastDayCalculations';

/**
 * useDevotionalSync Hook
 * 
 * Automatically syncs the current day's devotional based on the user's
 * fast start date. Call this in your main App component or HomeScreen.
 * 
 * This ensures users always see the correct devotional for their current day,
 * even if they started their fast on a different date than the community.
 */
export const useDevotionalSync = () => {
  const { fastStartDate, devotionals, currentDayDevotional, setDevotional } = useAppStore();

  useEffect(() => {
    if (!fastStartDate) return;

    // Calculate current day based on user's personal start date
    const currentDay = getCurrentFastDay(fastStartDate);
    
    // Find the devotional for this day
    const todayDevotional = devotionals.find(d => d.day === currentDay);
    
    // Update if it's different from what's currently set
    if (todayDevotional && todayDevotional.day !== currentDayDevotional?.day) {
      setDevotional(todayDevotional);
    }
  }, [fastStartDate, devotionals, currentDayDevotional, setDevotional]);

  // Return current day for display purposes
  return {
    currentDay: fastStartDate ? getCurrentFastDay(fastStartDate) : 1,
  };
};

/**
 * Example Usage:
 * 
 * In HomeScreen.tsx:
 * 
 * export default function HomeScreen() {
 *   const { currentDay } = useDevotionalSync();
 *   
 *   return (
 *     <View>
 *       <Text>Day {currentDay} of 30</Text>
 *       ...
 *     </View>
 *   );
 * }
 */
