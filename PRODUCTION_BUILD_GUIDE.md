# SEEK App - Production Build & Deployment Guide

This guide will walk you through building and deploying your SEEK app for testing and production on Android.

## Prerequisites

1. **Expo Account**: Sign up at https://expo.dev
2. **EAS CLI**: Install globally with `npm install -g eas-cli`
3. **Google Play Developer Account**: Required for Play Store submission ($25 one-time fee)

## Step 1: Prepare App Assets

Before building, ensure you have all required assets:

### Required Files (Create using IMAGES tab in Vibecode):
- [ ] `/assets/icon.png` (1024x1024)
- [ ] `/assets/adaptive-icon.png` (1024x1024)
- [ ] `/assets/notification-icon.png` (96x96+)
- [ ] `/assets/splash.png` (1284x2778, optional)

See `/assets/ASSETS_REQUIRED.md` for detailed specifications.

## Step 2: Configure EAS Build

### 2.1 Login to Expo
```bash
eas login
```

### 2.2 Configure Your Project
```bash
eas build:configure
```

This will link your project to your Expo account.

### 2.3 Set Environment Variables (Optional but Recommended)
For security, store sensitive keys as EAS secrets instead of in code:

```bash
# Example: Store Supabase keys
eas secret:create --scope project --name EXPO_PUBLIC_SUPABASE_URL --value "your-url-here" --type string
eas secret:create --scope project --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value "your-key-here" --type string

# Store other API keys similarly
eas secret:create --scope project --name EXPO_PUBLIC_SENTRY_DSN --value "your-dsn-here" --type string
```

## Step 3: Build for Internal Testing

### 3.1 Build Preview APK
For quick testing with your team, create an APK:

```bash
eas build --platform android --profile preview
```

This creates an APK you can share directly with testers.

### 3.2 Install on Test Devices
After build completes:
1. EAS will provide a download URL
2. Share the URL with testers
3. They can download and install the APK directly

**Note**: Testers may need to enable "Install from Unknown Sources" on Android.

## Step 4: Build for Production (Google Play Store)

### 4.1 Build Production AAB
For Play Store submission, build an Android App Bundle:

```bash
eas build --platform android --profile production
```

### 4.2 Create Google Play Console Listing

1. Go to https://play.google.com/console
2. Create a new app
3. Fill in required information:
   - App name: SEEK
   - Default language: English (United States)
   - App or game: App
   - Free or paid: Free

### 4.3 Set Up Internal Testing Track

1. In Play Console, go to **Testing > Internal testing**
2. Create a new release
3. Upload the AAB file from EAS Build
4. Add testers by email
5. Click **Review release** → **Start rollout**

### 4.4 Share with Testers
Once approved (usually instant for internal):
1. Copy the internal testing URL
2. Share with testers
3. They can opt-in and download from Play Store

## Step 5: Monitor & Update

### View Build Status
```bash
eas build:list
```

### Create New Builds
When you make updates:

1. Update version in `app.json`:
   ```json
   "version": "1.0.1",
   "android": {
     "versionCode": 2
   }
   ```

2. Build again:
   ```bash
   eas build --platform android --profile production
   ```

3. Upload new AAB to Play Console

## Step 6: Production Release

When ready for public release:

1. In Play Console, go to **Production**
2. Create a production release
3. Upload your tested AAB
4. Complete store listing requirements:
   - App description
   - Screenshots (2-8 images)
   - Feature graphic (1024x500)
   - Privacy policy URL
   - Content rating questionnaire
5. Submit for review (1-7 days typically)

## Build Profiles Explained

### `development`
- For local development with Expo Dev Client
- Includes debugging tools
- Creates APK files

### `preview`
- For internal testing
- Creates APK files (easy to share)
- No debugging overhead

### `production`
- For Play Store submission
- Creates AAB (Android App Bundle)
- Optimized and minified

## Troubleshooting

### Build Fails
- Check `eas build:list` for error logs
- Ensure all assets exist in `/assets/`
- Verify `app.json` configuration

### App Crashes
- Check Sentry dashboard for error reports
- View logs: `npx react-native log-android`

### Environment Variables Not Working
- Verify secrets are set: `eas secret:list`
- Ensure variable names match in code

### Google Play Rejection
- Review rejection reason in Play Console
- Common issues:
  - Missing privacy policy
  - Incomplete store listing
  - Content rating not completed
  - App crashes on startup

## Best Practices

1. **Test Thoroughly**: Use internal testing track before production
2. **Version Management**: Always increment version codes
3. **Staged Rollouts**: Start with 10% rollout in production
4. **Monitor Analytics**: Check PostHog and Sentry after releases
5. **Backup Builds**: Keep AAB files for each release

## Resources

- [EAS Build Documentation](https://docs.expo.dev/build/introduction/)
- [Google Play Console Help](https://support.google.com/googleplay/android-developer)
- [App Store Guidelines](https://developer.android.com/distribute/best-practices)
- [Expo Forums](https://forums.expo.dev/)

## Quick Reference Commands

```bash
# Login
eas login

# Build preview (APK for testing)
eas build --platform android --profile preview

# Build production (AAB for Play Store)
eas build --platform android --profile production

# View builds
eas build:list

# View secrets
eas secret:list

# Submit to Play Store (automated)
eas submit --platform android --profile production
```

## Current Build Configuration

Your `eas.json` is configured with three profiles:

- **development**: Development builds with dev client
- **preview**: Internal testing APKs
- **production**: Play Store AABs

All builds use the environment variables from `.env` or EAS secrets.

---

**Need Help?** Check the Expo Discord or forums at https://forums.expo.dev/
