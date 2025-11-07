import { supabase } from "../api/supabase";
import * as Notifications from "expo-notifications";
import { registerForPushNotificationsAsync } from "../utils/notifications";

/**
 * Push Notification Service for Remote Notifications
 *
 * This service handles:
 * - Registering device tokens with Supabase
 * - Updating tokens when they change
 * - Removing tokens on logout
 */

/**
 * Register device for push notifications and store token in Supabase
 */
export async function registerDeviceForPushNotifications(userId: string): Promise<string | null> {
  try {
    const result = await registerForPushNotificationsAsync();

    if (!result || !result.pushToken) {
      console.log('No push token received');
      return null;
    }

    const pushToken = result.pushToken;

    // Store token in Supabase
    const { error } = await supabase
      .from('push_tokens')
      .upsert({
        user_id: userId,
        push_token: pushToken,
        updated_at: new Date().toISOString(),
      }, {
        onConflict: 'user_id',
      });

    if (error) {
      console.error('Error storing push token:', error);
      return null;
    }

    console.log('✅ Push token registered successfully');
    return pushToken;
  } catch (error) {
    console.error('Error in registerDeviceForPushNotifications:', error);
    return null;
  }
}

/**
 * Remove device token from Supabase (on logout)
 */
export async function unregisterDeviceForPushNotifications(userId: string): Promise<void> {
  try {
    const { error } = await supabase
      .from('push_tokens')
      .delete()
      .eq('user_id', userId);

    if (error) {
      console.error('Error removing push token:', error);
    } else {
      console.log('✅ Push token removed successfully');
    }
  } catch (error) {
    console.error('Error in unregisterDeviceForPushNotifications:', error);
  }
}

/**
 * Handle incoming push notification
 * This is called when user taps on a notification
 */
export function setupPushNotificationHandlers(
  onNotificationReceived?: (notification: Notifications.Notification) => void,
  onNotificationTapped?: (response: Notifications.NotificationResponse) => void
) {
  // Handle notification received while app is in foreground
  const receivedSubscription = Notifications.addNotificationReceivedListener((notification) => {
    console.log('📬 Notification received:', notification);
    onNotificationReceived?.(notification);
  });

  // Handle notification tapped (opens the app)
  const responseSubscription = Notifications.addNotificationResponseReceivedListener((response) => {
    console.log('👆 Notification tapped:', response);
    onNotificationTapped?.(response);
  });

  // Return cleanup function
  return () => {
    receivedSubscription.remove();
    responseSubscription.remove();
  };
}

/**
 * Send push notification via Expo Push API
 *
 * Note: This should typically be done from your backend server.
 * For testing purposes only, you can call this from the app.
 *
 * @param pushToken - Expo push token (starts with ExponentPushToken[...])
 * @param title - Notification title
 * @param body - Notification body
 * @param data - Additional data to send with notification
 */
export async function sendPushNotification(
  pushToken: string,
  title: string,
  body: string,
  data?: Record<string, any>
) {
  const message = {
    to: pushToken,
    sound: 'default',
    title,
    body,
    data: data || {},
  };

  try {
    const response = await fetch('https://exp.host/--/api/v2/push/send', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Accept-encoding': 'gzip, deflate',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(message),
    });

    const result = await response.json();
    console.log('Push notification sent:', result);
    return result;
  } catch (error) {
    console.error('Error sending push notification:', error);
    throw error;
  }
}
