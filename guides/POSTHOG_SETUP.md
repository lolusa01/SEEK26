# PostHog Analytics Setup Guide

This guide will help you set up PostHog analytics for your prayer app.

## What is PostHog?

PostHog is an open-source product analytics platform that helps you understand how users interact with your app. It's privacy-focused, can be self-hosted, and provides powerful insights without compromising user data.

## Step 1: Create a PostHog Account

1. Go to [PostHog Cloud](https://app.posthog.com/signup) (free tier available)
2. Sign up for a new account
3. Create a new project for your app

**Alternative**: You can also [self-host PostHog](https://posthog.com/docs/self-host) if you prefer complete data ownership.

## Step 2: Get Your API Key

1. After creating your project, go to **Project Settings** in PostHog
2. Copy your **Project API Key** (starts with `phc_`)
3. Note your **Host URL**:
   - For PostHog Cloud: `https://app.posthog.com` (default)
   - For self-hosted: Your custom domain

## Step 3: Add Environment Variables

Add the following to your Vibecode ENV tab or local `.env` file:

```bash
EXPO_PUBLIC_POSTHOG_API_KEY=phc_your_api_key_here
EXPO_PUBLIC_POSTHOG_HOST=https://app.posthog.com
```

**Note**: If using PostHog Cloud, you can omit `EXPO_PUBLIC_POSTHOG_HOST` as it defaults to `https://app.posthog.com`.

## Step 4: Verify Installation

The PostHog SDK is already installed and configured in your app. After adding the environment variables:

1. Restart your app
2. Sign in or create a new account
3. Navigate around the app
4. Check your PostHog dashboard - you should see events appearing within a few seconds

## What Events Are Being Tracked?

The app automatically tracks the following events:

### Authentication Events
- `user_signed_up` - When a user creates a new account
- `user_signed_in` - When a user logs in
- `user_signed_out` - When a user logs out

### Devotional Events
- `devotional_viewed` - When a user opens a devotional
- `devotional_completed` - When a user finishes reading a devotional

### Prayer Call Events
- `prayer_call_started` - When a user starts playing a prayer call
- `prayer_call_completed` - When a user finishes a prayer call

### Journal Events
- `journal_entry_created` - When a user creates a new journal entry
- `journal_entry_updated` - When a user edits an entry
- `journal_entry_deleted` - When a user deletes an entry

### Resource Events
- `resource_viewed` - When a user views a resource
- `resource_downloaded` - When a user downloads a resource

### Fast Tracking Events
- `fast_started` - When a user begins a new fast
- `fast_day_completed` - When a user completes a day of fasting

### Streak Events
- `streak_updated` - When a user's streak changes

### Onboarding Events
- `onboarding_started` - When a user begins onboarding
- `onboarding_step_completed` - When a user completes an onboarding step
- `onboarding_completed` - When a user finishes onboarding

## Adding Custom Events

You can track custom events anywhere in your app:

```typescript
import { analytics } from '../services/analytics';

// Track a simple event
analytics.track('button_clicked', {
  button_name: 'Subscribe to Newsletter',
  screen: 'Settings',
});

// Or use pre-built methods
analytics.devotionalViewed(devotionalId, day, title);
analytics.journalEntryCreated(devotionalId, contentLength);
```

## User Identification

Users are automatically identified when they sign in. PostHog will track their:
- User ID
- Email
- Account creation date
- Authentication method (email, Google, Apple, Facebook)

## Privacy Considerations

- PostHog is GDPR compliant
- User data is automatically anonymized if they haven't created an account
- When a user signs out, their session is reset
- You can configure data retention policies in PostHog settings

## Useful PostHog Features

### Dashboards
Create custom dashboards to visualize:
- Daily active users
- Most viewed devotionals
- Prayer call engagement
- Journal entry frequency
- User retention over time

### Funnels
Track user journeys like:
- Sign up → Complete onboarding → View first devotional
- Sign in → Start prayer call → Complete prayer call

### Session Recordings
Enable session recordings in PostHog to see exactly how users interact with your app (opt-in feature).

### Feature Flags
Use PostHog's feature flags to:
- A/B test new features
- Gradually roll out features to users
- Enable/disable features remotely

## Troubleshooting

### Events not appearing in PostHog?

1. **Check your API key**: Make sure `EXPO_PUBLIC_POSTHOG_API_KEY` is set correctly
2. **Check your host**: Verify `EXPO_PUBLIC_POSTHOG_HOST` if using self-hosted PostHog
3. **Restart the app**: Changes to environment variables require a full app restart
4. **Check the logs**: Look for any PostHog errors in the Expo logs
5. **Network issues**: Ensure the app has internet connectivity

### Events are delayed?

- PostHog batches events for efficiency. Events may take a few seconds to appear in the dashboard.
- In development, some events might be cached until the app is closed.

### Want to disable analytics in development?

You can add a check in `src/services/analytics.ts`:

```typescript
track(eventName: string, properties?: Record<string, any>) {
  if (__DEV__) return; // Disable in development
  posthog.capture(eventName, properties);
}
```

## Resources

- [PostHog Documentation](https://posthog.com/docs)
- [PostHog React Native SDK](https://posthog.com/docs/libraries/react-native)
- [Privacy & GDPR](https://posthog.com/docs/privacy)

## Support

If you need help with PostHog setup, refer to:
- PostHog Community Slack
- PostHog GitHub Issues
- Your Vibecode support channel
