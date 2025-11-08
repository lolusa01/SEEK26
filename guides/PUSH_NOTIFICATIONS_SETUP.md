# Push Notifications Setup Guide

This guide covers both **local notifications** (scheduled on device) and **remote push notifications** (sent from server) for your prayer app.

## What's Already Set Up

✅ **Local Notifications** - Fully working
- Daily devotional reminders
- Fast day reminders
- Journal reminders
- Custom reminders

✅ **Notification UI** - Complete
- NotificationSettingsScreen with toggles
- Permission handling
- Notification scheduling

## Setting Up Remote Push Notifications

Remote push notifications let you send messages to users from your server (e.g., new prayer call available, community announcements, etc.).

### Step 1: Create Supabase Table for Push Tokens

Run this SQL in your Supabase SQL Editor:

```sql
-- Create push_tokens table
CREATE TABLE push_tokens (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  push_token TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id)
);

-- Enable Row Level Security
ALTER TABLE push_tokens ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only access their own tokens
CREATE POLICY "Users can manage own push tokens"
  ON push_tokens
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Policy: Service role can read all tokens (for backend sending)
CREATE POLICY "Service role can read all tokens"
  ON push_tokens
  FOR SELECT
  USING (auth.role() = 'service_role');

-- Create index for faster lookups
CREATE INDEX idx_push_tokens_user_id ON push_tokens(user_id);

-- Create function to update timestamp
CREATE OR REPLACE FUNCTION update_push_token_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to auto-update timestamp
CREATE TRIGGER update_push_tokens_timestamp
  BEFORE UPDATE ON push_tokens
  FOR EACH ROW
  EXECUTE FUNCTION update_push_token_timestamp();
```

### Step 2: Integrate Token Registration on Login

Add this to your `AppNavigator.tsx` where users sign in:

```typescript
import { registerDeviceForPushNotifications } from '../services/pushNotifications';

// After successful login (in your auth state change handler)
if (session && _event === "SIGNED_IN") {
  // ... existing code ...

  // Register for push notifications
  try {
    await registerDeviceForPushNotifications(session.user.id);
  } catch (error) {
    console.error('Failed to register push token:', error);
  }
}
```

And on logout:

```typescript
import { unregisterDeviceForPushNotifications } from '../services/pushNotifications';

// Before logout
if (!session && prevAuth) {
  // ... existing code ...

  // Unregister push token
  const userId = useAppStore.getState().userId;
  if (userId) {
    await unregisterDeviceForPushNotifications(userId);
  }
}
```

### Step 3: Testing Push Notifications

#### Option A: Using Expo's Push Notification Tool

1. Get your push token from the app logs (look for "📱 Expo Push Token:")
2. Go to https://expo.dev/notifications
3. Enter your push token (format: `ExponentPushToken[xxxxx]`)
4. Enter title and message
5. Click "Send a Notification"

#### Option B: Using the Expo API (for backend integration)

```typescript
// Example: Send from Node.js backend
const fetch = require('node-fetch');

async function sendPushNotification(pushToken, title, body) {
  const message = {
    to: pushToken,
    sound: 'default',
    title: title,
    body: body,
    data: { someData: 'goes here' },
  };

  await fetch('https://exp.host/--/api/v2/push/send', {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Accept-encoding': 'gzip, deflate',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(message),
  });
}

// Usage
await sendPushNotification(
  'ExponentPushToken[xxxxxx]',
  'New Prayer Call',
  'Join us for today\'s prayer call at 7 PM'
);
```

### Step 4: Sending Notifications from Supabase (Advanced)

You can trigger push notifications from Supabase using Edge Functions:

1. Create a Supabase Edge Function:

```typescript
// supabase/functions/send-push-notification/index.ts
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

serve(async (req) => {
  const { userIds, title, body, data } = await req.json()

  // Get push tokens for users
  const { data: tokens } = await supabaseClient
    .from('push_tokens')
    .select('push_token')
    .in('user_id', userIds)

  // Send notifications
  const messages = tokens.map(t => ({
    to: t.push_token,
    sound: 'default',
    title,
    body,
    data: data || {},
  }))

  const response = await fetch('https://exp.host/--/api/v2/push/send', {
    method: 'POST',
    headers: {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(messages),
  })

  return new Response(JSON.stringify(await response.json()), {
    headers: { 'Content-Type': 'application/json' },
  })
})
```

2. Deploy the function:
```bash
supabase functions deploy send-push-notification
```

3. Call it from your app or trigger it with database webhooks.

## Notification Types & Use Cases

### Local Notifications (Already Working)

✅ **Daily Devotional** - 8:00 AM
- Reminds users to read daily devotional

✅ **Fast Day Reminder** - 7:00 AM
- Motivates users on their fast journey

✅ **Journal Reminder** - 8:00 PM
- Encourages evening reflection

✅ **Custom Reminders**
- Users can create their own (e.g., prayer times)

### Remote Push Notifications (New Capability)

Use remote notifications for:

📢 **Community Announcements**
- New prayer calls available
- Special events or services
- Community updates

🙏 **Prayer Requests**
- Urgent prayer requests from community
- Group prayer sessions

📚 **New Content**
- New devotionals published
- New resources added
- New features launched

👥 **Social Features** (if added)
- Friend requests
- Comments on journal entries
- Encouragement from community

## How to Access Settings

Users can manage notifications in the app:
1. Go to **Settings** (from home screen)
2. Tap **Notifications**
3. Toggle notifications on/off
4. Customize reminder times
5. Add custom reminders

## Notification Best Practices

### 1. Timing
- ⏰ Send devotional reminders in the morning (7-9 AM)
- 🌙 Send reflection reminders in the evening (7-9 PM)
- 🚫 Avoid late night (10 PM - 7 AM) unless urgent

### 2. Frequency
- 📅 Daily max: 2-3 notifications
- 🎯 Be intentional - each notification should add value
- ⚠️ Too many = users disable notifications

### 3. Content
- 📝 Keep titles short (< 50 characters)
- 💬 Make body text actionable
- ✨ Use emojis sparingly for personality

### 4. Personalization
- 👤 Address users by first name when possible
- 📊 Send based on user preferences (fast type, journey)
- 🎯 Segment by user behavior

## Troubleshooting

### Notifications not appearing?

**Check permissions:**
```typescript
import { checkNotificationPermissions } from '../utils/notifications';

const hasPermission = await checkNotificationPermissions();
console.log('Has permission:', hasPermission);
```

**Check scheduled notifications:**
```typescript
import { getScheduledNotifications } from '../utils/notifications';

const scheduled = await getScheduledNotifications();
console.log('Scheduled:', scheduled.length);
```

### Push token not registering?

1. **Check project ID**: Make sure `EXPO_PUBLIC_VIBECODE_PROJECT_ID` is set
2. **Check device**: Push notifications only work on physical devices (not simulator)
3. **Check logs**: Look for "📱 Expo Push Token:" in logs
4. **Check Supabase**: Verify token is in `push_tokens` table

### Notifications not working in production?

1. **Build the app**: Push notifications require a standalone build (not Expo Go)
2. **iOS**: Needs proper provisioning profile with push notification capability
3. **Android**: Should work with default Expo build

## Important Notes

⚠️ **Development vs Production**
- Local notifications work in Expo Go
- Remote push notifications require standalone build (EAS Build)
- Test thoroughly on physical devices

📱 **Platform Differences**
- iOS: Needs explicit user permission
- Android: More permissive by default
- Both need notification channels configured

🔒 **Privacy & Security**
- Never send sensitive information via notifications
- Users can disable notifications anytime
- Respect user preferences

## Example: Sending Bulk Notifications

Send to all users who enabled devotional reminders:

```typescript
// In your backend or Supabase function
async function sendDevotionalNotification() {
  // Get all push tokens
  const { data: tokens } = await supabase
    .from('push_tokens')
    .select('push_token, user_id');

  // Create messages
  const messages = tokens.map(t => ({
    to: t.push_token,
    sound: 'default',
    title: "Today's Devotional is Ready! 📖",
    body: "Start your day with Day 10: Compassionate Love",
    data: {
      type: 'devotional',
      day: 10,
      screen: 'Devotional'
    },
  }));

  // Send in batches (Expo recommends max 100 per request)
  const batches = chunkArray(messages, 100);

  for (const batch of batches) {
    await fetch('https://exp.host/--/api/v2/push/send', {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(batch),
    });
  }
}
```

## Resources

- [Expo Push Notifications Docs](https://docs.expo.dev/push-notifications/overview/)
- [Expo Push Notification Tool](https://expo.dev/notifications)
- [Supabase Edge Functions](https://supabase.com/docs/guides/functions)
- [Notification Best Practices](https://docs.expo.dev/push-notifications/push-notifications-setup/)

## Summary

You now have:
1. ✅ **Local notifications** - Fully working for scheduled reminders
2. ✅ **Push notification infrastructure** - Ready for remote notifications
3. ✅ **User controls** - Complete settings UI
4. 📋 **Supabase table schema** - For storing push tokens
5. 🚀 **Integration code** - Ready to connect on login/logout

**Next steps:**
1. Run the SQL to create `push_tokens` table in Supabase
2. Test with the Expo Push Notification Tool
3. Build your app with EAS Build for production push notifications
4. Set up backend/Edge Functions for automated notifications
