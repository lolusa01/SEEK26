import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';

// Configure how notifications should be handled when app is in foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

/**
 * Request notification permissions and get push token
 *
 * For remote push notifications:
 * - Returns both permission status and Expo push token
 * - Token should be stored in your backend (Supabase) for sending notifications
 */
export async function registerForPushNotificationsAsync() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#D1FF43',
    });
  }

  if (Device.isDevice) {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.log('Failed to get notification permissions!');
      return null;
    }

    console.log('Notification permissions granted!');

    // Get Expo push token for remote notifications
    try {
      const projectId = process.env.EXPO_PUBLIC_VIBECODE_PROJECT_ID;
      if (projectId) {
        const tokenData = await Notifications.getExpoPushTokenAsync({
          projectId,
        });
        console.log('📱 Expo Push Token:', tokenData.data);
        return {
          status: 'granted',
          pushToken: tokenData.data,
        };
      } else {
        console.log('⚠️ No project ID found for push tokens');
        return { status: 'granted', pushToken: null };
      }
    } catch (error) {
      console.error('Error getting push token:', error);
      return { status: 'granted', pushToken: null };
    }
  } else {
    console.log('Must use physical device for Push Notifications');
    return null;
  }
}

/**
 * Check if notifications are enabled
 */
export async function checkNotificationPermissions() {
  const { status } = await Notifications.getPermissionsAsync();
  return status === 'granted';
}

/**
 * Schedule a local notification
 */
export async function scheduleNotification(
  title: string,
  body: string,
  trigger: Notifications.NotificationTriggerInput
) {
  try {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        sound: true,
        priority: Notifications.AndroidNotificationPriority.HIGH,
      },
      trigger,
    });
    return id;
  } catch (error) {
    console.error('Error scheduling notification:', error);
    return null;
  }
}

/**
 * Schedule daily devotional reminder
 */
export async function scheduleDailyDevotionalReminder(hour: number = 8, minute: number = 0) {
  // Cancel any existing devotional reminders
  await cancelNotificationsByTag('daily-devotional');
  
  const trigger: Notifications.DailyTriggerInput = {
    type: Notifications.SchedulableTriggerInputTypes.DAILY,
    hour,
    minute,
  };

  return await scheduleNotification(
    "Today's Devotional",
    "Your daily SEEK devotional is ready! 🙏",
    trigger
  );
}

/**
 * Schedule fast day reminder
 */
export async function scheduleFastDayReminder(hour: number = 7, minute: number = 0) {
  // Cancel any existing fast reminders
  await cancelNotificationsByTag('fast-reminder');
  
  const trigger: Notifications.DailyTriggerInput = {
    type: Notifications.SchedulableTriggerInputTypes.DAILY,
    hour,
    minute,
  };

  return await scheduleNotification(
    'Fast Day Reminder',
    "Today is a fast day. Stay strong on your journey! 💪",
    trigger
  );
}

/**
 * Schedule journal reminder
 */
export async function scheduleJournalReminder(hour: number = 20, minute: number = 0) {
  // Cancel any existing journal reminders
  await cancelNotificationsByTag('journal-reminder');
  
  const trigger: Notifications.DailyTriggerInput = {
    type: Notifications.SchedulableTriggerInputTypes.DAILY,
    hour,
    minute,
  };

  return await scheduleNotification(
    'Reflection Time',
    "Take a moment to journal about your day. 📝",
    trigger
  );
}

/**
 * Cancel all scheduled notifications
 */
export async function cancelAllNotifications() {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

/**
 * Cancel notifications by tag/identifier
 */
export async function cancelNotificationsByTag(tag: string) {
  const scheduledNotifications = await Notifications.getAllScheduledNotificationsAsync();
  const notificationsToCancel = scheduledNotifications.filter(
    notification => notification.content.data?.tag === tag
  );
  
  for (const notification of notificationsToCancel) {
    await Notifications.cancelScheduledNotificationAsync(notification.identifier);
  }
}

/**
 * Get all scheduled notifications
 */
export async function getScheduledNotifications() {
  return await Notifications.getAllScheduledNotificationsAsync();
}

/**
 * Send immediate notification
 */
export async function sendImmediateNotification(title: string, body: string) {
  return await scheduleNotification(title, body, null);
}
