# OAuth & Deep Linking Issues in Development

## Current Problem

Your friend is experiencing:
1. **App crashes when trying Google OAuth** - The app quits instead of redirecting back from Google
2. **Email verification links don't open the app** - Clicking the link in the email doesn't work

## Root Cause

**These issues are caused by the development environment (Expo Go / Vibecode), NOT your code.**

### Why This Happens

1. **Custom URL Schemes (`seekapp://`) don't work in Expo Go**
   - Expo Go uses its own URL scheme (`exp://`)
   - When Google tries to redirect to `seekapp://auth/callback`, the device doesn't know where to send it
   - This causes the app to quit or the link to fail

2. **OAuth requires native builds**
   - OAuth providers like Google redirect to your app's URL scheme
   - Expo Go can't register custom schemes like `seekapp://`
   - Only standalone/development builds can handle these redirects

## Solutions

### Option 1: Development Build (Recommended for Testing)

Create a development build that can handle custom URL schemes:

```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Configure the project
eas build:configure

# Build for iOS (development)
eas build --profile development --platform ios

# Build for Android (development)
eas build --profile development --platform android
```

This creates a custom development app (not Expo Go) that:
- Handles the `seekapp://` URL scheme
- Works with Google OAuth redirects
- Opens email verification links
- Still supports hot reload and fast refresh

### Option 2: Use Expo Proxy (Quick Test - iOS Only)

For iOS devices, you can use Expo's auth proxy:

**Update auth-service.ts:**
```typescript
export const signInWithGoogle = async (): Promise<AuthResult> => {
  try {
    // Use Expo's auth proxy for development
    const redirectUrl = AuthSession.makeRedirectUri({
      useProxy: true,
    });
    
    console.log("Redirect URL:", redirectUrl);
    // Will be something like: https://auth.expo.io/@yourname/seek-app

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: redirectUrl,
        skipBrowserRedirect: false,
      },
    });
    // ... rest of code
  }
}
```

**Note:** This requires adding the Expo proxy URL to your Supabase allowed redirect URLs.

### Option 3: Test on Production Build

Build a production version and test through TestFlight (iOS) or internal testing (Android):

```bash
# Build for production
eas build --profile production --platform ios
eas build --profile production --platform android

# Submit to TestFlight
eas submit --platform ios

# Or download and install the APK directly for Android
```

## What Works Now vs. What Needs Native Build

### ✅ Works in Vibecode/Expo Go
- Email/password authentication
- Password reset (the reset form works, but the email link won't open the app)
- All app functionality except OAuth and deep links
- Profile management
- Fast setup
- Devotionals, journal, resources

### ❌ Doesn't Work in Vibecode/Expo Go
- Google OAuth (app crashes/quits)
- Apple Sign In
- Facebook OAuth
- Email verification links opening the app
- Password reset links opening the app
- Any custom deep links (`seekapp://`)

### ✅ Will Work in Native/Production Build
- Everything listed above
- Google OAuth will work perfectly
- Email links will open the app
- Deep linking will work as expected

## Supabase Configuration

When you move to a native build, make sure your Supabase project has these redirect URLs configured:

### For Development Builds:
```
seekapp://auth/callback
seekapp://reset-password
```

### For Production:
```
seekapp://auth/callback
seekapp://reset-password
https://yourdomain.com/auth/callback (if you have a website)
```

### For Expo Proxy (development testing):
```
https://auth.expo.io/@your-expo-username/seek-app
```

## How to Configure Supabase Redirect URLs

1. Go to your Supabase Dashboard
2. Navigate to **Authentication → URL Configuration**
3. Add your redirect URLs to the **Redirect URLs** list:
   ```
   seekapp://auth/callback
   seekapp://reset-password
   https://auth.expo.io/@your-expo-username/seek-app
   ```
4. Save changes

## Testing Strategy

### Phase 1: Current Environment (Expo Go / Vibecode)
**Test these features:**
- ✅ Email/password sign up and login
- ✅ Profile editing
- ✅ Fast setup flow
- ✅ Devotionals and journal
- ✅ Streak tracking
- ✅ All core app functionality

**Skip these features:**
- ⏭️ Google OAuth (will work in production)
- ⏭️ Email verification links (will work in production)
- ⏭️ Password reset links (will work in production)

### Phase 2: Native Development Build
**Test everything including:**
- ✅ Google OAuth
- ✅ Email verification links
- ✅ Password reset links
- ✅ Deep linking

### Phase 3: Production/Staging
**Final testing on real devices through:**
- TestFlight (iOS)
- Google Play Internal Testing (Android)

## Answer to Your Question

> "Will these problems go away once it is moved to a staging server?"

**Yes, BUT only if you create a proper native build (development or production).**

- ❌ If you just deploy the same Expo Go setup → OAuth still won't work
- ✅ If you create a development build with EAS → OAuth will work
- ✅ If you build for production/staging → OAuth will work perfectly

The code is correct. The issue is purely environmental.

## Recommended Next Steps

1. **Continue development in Vibecode** - Use email/password auth for testing
2. **When ready for OAuth testing** - Create a development build with EAS
3. **Before production launch** - Create production builds and test through TestFlight/Play Store

## Quick Fix for Testing OAuth Now

If you want to test Google OAuth immediately without a native build:

**Alternative: Test OAuth in a Web Browser**

You could create a simple Expo web build to test OAuth:

```bash
# Start web version
npx expo start --web
```

OAuth works in web browsers because they can handle redirects properly. This won't help with the mobile app issue, but it can verify your Supabase Google OAuth configuration is correct.

## Summary

| Environment | Google OAuth | Email Links | Deep Links |
|-------------|--------------|-------------|------------|
| Expo Go / Vibecode | ❌ Crashes | ❌ Don't open app | ❌ Don't work |
| Development Build | ✅ Works | ✅ Works | ✅ Works |
| Production Build | ✅ Works | ✅ Works | ✅ Works |
| Web (npx expo start --web) | ✅ Works | ✅ Works | N/A |

**Your code is correct. This is a known limitation of Expo Go that will be resolved when you create a native build.**
