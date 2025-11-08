# Quick Start: Push Notifications

## ✅ What's Working Now (No Setup Needed)

Your app already has **local notifications** fully working:

1. **Daily Devotional** reminder at 8:00 AM
2. **Fast Day** reminder at 7:00 AM
3. **Journal** reminder at 8:00 PM
4. **Custom reminders** - Users can create their own

### How to use:
1. Open the app
2. Go to **Settings** → **Notifications**
3. Toggle notifications on (will ask for permission)
4. Each reminder can be toggled individually
5. Tap "Add" to create custom reminders

That's it! These work immediately in the app, even in development.

---

## 🚀 Setting Up Remote Push Notifications (Optional)

Remote push notifications let you send messages from your server (e.g., "New prayer call available").

### Quick Setup (3 steps):

**1. Create Supabase table:**
```sql
-- Copy/paste this into Supabase SQL Editor
CREATE TABLE push_tokens (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  push_token TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id)
);

ALTER TABLE push_tokens ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own push tokens"
  ON push_tokens FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
```

**2. Register tokens on login:**

Add to `AppNavigator.tsx` (around line 570):
```typescript
import { registerDeviceForPushNotifications } from '../services/pushNotifications';

// After user signs in
if (session && _event === "SIGNED_IN") {
  // ... existing code ...
  await registerDeviceForPushNotifications(session.user.id);
}
```

**3. Test it:**
- Sign in to the app
- Look for "📱 Expo Push Token:" in logs
- Go to https://expo.dev/notifications
- Paste your token and send a test notification

### That's it!

For production use, you'll need to:
- Build standalone app with EAS Build
- Set up backend to send notifications (see PUSH_NOTIFICATIONS_SETUP.md)

---

## 📋 Files Reference

- **PUSH_NOTIFICATIONS_SETUP.md** - Complete guide with examples
- **src/utils/notifications.ts** - Notification functions
- **src/services/pushNotifications.ts** - Token management
- **src/screens/NotificationSettingsScreen.tsx** - User settings UI

---

## Common Questions

**Q: Do local notifications work in Expo Go?**
A: Yes! They work perfectly in development.

**Q: Do remote push notifications work in Expo Go?**
A: No, they need a standalone build with EAS Build.

**Q: Where do I access notification settings?**
A: Settings → Notifications (in the app)

**Q: Can I customize notification times?**
A: Default times are fixed, but users can create custom reminders with their own times.

**Q: How do I send notifications to all users?**
A: See the "Sending Bulk Notifications" section in PUSH_NOTIFICATIONS_SETUP.md

---

## Need Help?

Check the full guide: **PUSH_NOTIFICATIONS_SETUP.md**
