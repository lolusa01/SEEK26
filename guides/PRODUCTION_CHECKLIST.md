# Production Readiness Checklist

Use this checklist before building your app for testing or production.

## Pre-Build Checklist

### Assets (REQUIRED)
- [ ] Create `icon.png` (1024x1024) in `/assets/`
- [ ] Create `adaptive-icon.png` (1024x1024) in `/assets/`
- [ ] Create `notification-icon.png` (96x96+) in `/assets/`
- [ ] Create `splash.png` (1284x2778) in `/assets/` (optional)

**Use the IMAGES tab in Vibecode to create/upload these**

### Configuration (COMPLETED ✅)
- [x] `eas.json` created with build profiles
- [x] `app.json` configured with proper permissions
- [x] Version codes set (version: 1.0.0, versionCode: 1)
- [x] Package name set: `com.seekapp.seek`
- [x] Console.log statements wrapped in `__DEV__` checks
- [x] TypeScript compilation verified (no errors)

### Environment Variables (REVIEW)
- [x] Supabase URL and anon key set
- [x] Sentry DSN configured
- [x] PostHog API key configured
- [ ] **RECOMMENDED**: Move sensitive keys to EAS secrets for production

### Database & Backend (REVIEW)
- [ ] Supabase `push_tokens` table created (see `PUSH_NOTIFICATIONS_SETUP.md`)
- [ ] Row Level Security (RLS) policies verified
- [ ] Test data populated for devotionals, prayer calls, etc.
- [ ] Google OAuth configured (if using)

### Services & Integrations (CONFIGURED ✅)
- [x] Sentry error tracking initialized
- [x] PostHog analytics initialized
- [x] Push notifications service created
- [ ] Verify Sentry organization slug in Sentry dashboard matches: `seek-app`
- [ ] Verify PostHog project is receiving events

### Testing (DO BEFORE PRODUCTION)
- [ ] App runs without crashes on Android
- [ ] All screens navigate correctly
- [ ] Authentication flow works (sign up, sign in, sign out)
- [ ] Push notifications work (local and remote)
- [ ] Devotionals load and display
- [ ] Prayer calls play audio/video
- [ ] Journal entries save and load
- [ ] Fast tracking works
- [ ] Deep linking works (if applicable)

### Legal & Compliance (BEFORE PLAY STORE)
- [ ] Privacy policy URL prepared
- [ ] Terms of service prepared
- [ ] Content rating completed in Play Console
- [ ] App description written
- [ ] Screenshots prepared (2-8 images)
- [ ] Feature graphic created (1024x500)

## Build Commands

### For Internal Testing (APK)
```bash
eas build --platform android --profile preview
```

### For Play Store (AAB)
```bash
eas build --platform android --profile production
```

## Post-Build Steps

### After Preview Build
1. [ ] Download APK from build URL
2. [ ] Install on test devices
3. [ ] Test all critical flows
4. [ ] Check Sentry for crash reports
5. [ ] Check PostHog for usage analytics
6. [ ] Fix any bugs found
7. [ ] Create new build if needed

### After Production Build
1. [ ] Download AAB from build URL
2. [ ] Upload to Google Play Console (Internal Testing)
3. [ ] Add test users by email
4. [ ] Share internal testing link
5. [ ] Collect feedback
6. [ ] Monitor Sentry and PostHog
7. [ ] When ready, promote to production

## Common Issues

### Build Fails
- Missing assets in `/assets/` folder
- Invalid app.json configuration
- TypeScript compilation errors
- Missing dependencies

**Solution**: Run `bun tsc --noEmit` locally to catch TypeScript errors

### App Crashes on Launch
- Missing environment variables
- Invalid Supabase credentials
- Sentry DSN misconfigured

**Solution**: Check Sentry dashboard for crash reports

### Push Notifications Don't Work
- `push_tokens` table not created in Supabase
- Notifications permissions not granted on device
- Testing in Expo Go (doesn't support remote push)

**Solution**: Must build standalone app with EAS for remote push notifications

## Resources

- **Full Build Guide**: `PRODUCTION_BUILD_GUIDE.md`
- **Asset Requirements**: `/assets/ASSETS_REQUIRED.md`
- **Push Notifications**: `PUSH_NOTIFICATIONS_SETUP.md`
- **Sentry Setup**: `SENTRY_SETUP.md`
- **PostHog Setup**: `POSTHOG_SETUP.md`

---

**Status**: Ready for build after creating assets in `/assets/` folder.
