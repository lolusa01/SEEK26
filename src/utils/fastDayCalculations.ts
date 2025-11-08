/**
 * Fast Day Calculation Utilities
 *
 * These helpers calculate which day of the fast the user is on
 * based on their personal fast start date.
 */

/**
 * Parse date string in local timezone (prevents UTC offset issues)
 */
const parseLocalDate = (dateString: string): Date => {
  // Split the date string (format: YYYY-MM-DD)
  const [year, month, day] = dateString.split('-').map(Number);
  // Create date in local timezone (month is 0-indexed)
  return new Date(year, month - 1, day);
};

/**
 * Get the current day number of the fast (1-30)
 * Based on the user's personal fast start date
 */
export const getCurrentFastDay = (fastStartDate: string): number => {
  const start = parseLocalDate(fastStartDate);
  const today = new Date();
  
  // Reset time to midnight for accurate day calculation
  start.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  
  const diffTime = today.getTime() - start.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  // Day 1 is the start date, so add 1
  const dayNumber = diffDays + 1;
  
  // Clamp between 1 and 30
  return Math.max(1, Math.min(30, dayNumber));
};

/**
 * Get days remaining in the fast
 */
export const getDaysRemaining = (fastStartDate: string, duration: number = 30): number => {
  const currentDay = getCurrentFastDay(fastStartDate);
  return Math.max(0, duration - currentDay + 1);
};

/**
 * Check if the fast is complete
 */
export const isFastComplete = (fastStartDate: string, duration: number = 30): boolean => {
  const currentDay = getCurrentFastDay(fastStartDate);
  return currentDay > duration;
};

/**
 * Get the current week number (1-5 for 30-day fast)
 */
export const getCurrentWeek = (fastStartDate: string): number => {
  const currentDay = getCurrentFastDay(fastStartDate);
  return Math.ceil(currentDay / 7);
};

/**
 * Calculate progress percentage (0-100)
 */
export const getFastProgress = (fastStartDate: string, duration: number = 30): number => {
  const currentDay = getCurrentFastDay(fastStartDate);
  const progress = (currentDay / duration) * 100;
  return Math.min(100, Math.max(0, progress));
};

/**
 * Get the date for a specific day of the fast
 * Useful for displaying past or future devotional dates
 */
export const getDateForFastDay = (fastStartDate: string, dayNumber: number): string => {
  const start = parseLocalDate(fastStartDate);
  const targetDate = new Date(start.getTime() + (dayNumber - 1) * 24 * 60 * 60 * 1000);
  const year = targetDate.getFullYear();
  const month = String(targetDate.getMonth() + 1).padStart(2, '0');
  const day = String(targetDate.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Check if a specific fast day has passed
 * Useful to know if devotionals should be available
 */
export const hasFastDayPassed = (fastStartDate: string, dayNumber: number): boolean => {
  const currentDay = getCurrentFastDay(fastStartDate);
  return dayNumber <= currentDay;
};

/**
 * Get formatted date string for display
 */
export const formatFastDate = (dateString: string): string => {
  const date = parseLocalDate(dateString);
  return date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
};

/**
 * Get relative day description (e.g., "Today", "Tomorrow", "2 days ago")
 */
export const getRelativeDayText = (fastStartDate: string, dayNumber: number): string => {
  const currentDay = getCurrentFastDay(fastStartDate);
  const diff = dayNumber - currentDay;
  
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff === -1) return 'Yesterday';
  if (diff > 0) return `In ${diff} days`;
  return `${Math.abs(diff)} days ago`;
};

/**
 * Calculate community fast day based on original start date
 * Useful for showing what day the community is on
 */
export const getCommunityDay = (communityStartDate: string): number => {
  return getCurrentFastDay(communityStartDate);
};

/**
 * Check if user is synced with community
 */
export const isSyncedWithCommunity = (
  userStartDate: string, 
  communityStartDate: string
): boolean => {
  return userStartDate === communityStartDate;
};
