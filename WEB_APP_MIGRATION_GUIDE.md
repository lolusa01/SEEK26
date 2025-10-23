# Web App Migration Guide for SEEK

## Overview

You want to create a web version of your SEEK app that:
- ✅ Shares the same Supabase database
- ✅ Users can login with same credentials
- ✅ All data syncs between mobile and web
- ✅ Same functionality as mobile app

This is **100% possible** and actually quite straightforward with your current setup!

## Architecture Options

### Option 1: Expo Web (Quickest - Same Codebase)

**Pros:**
- Uses your existing React Native code
- Minimal additional work
- Same components, same logic
- Already configured in your project

**Cons:**
- Not fully optimized for web
- Some React Native components don't translate perfectly to web
- Limited styling control for web-specific features
- Larger bundle size

**Time to Deploy:** 1-2 days

### Option 2: Next.js + React (Recommended - Best Web Experience)

**Pros:**
- Optimized for web performance
- Better SEO (if needed)
- Full control over web-specific features
- Better responsive design options
- Can share API/utility code with mobile app

**Cons:**
- Need to rebuild UI components for web
- More initial setup work
- Separate codebase to maintain

**Time to Deploy:** 1-2 weeks

### Option 3: Hybrid Monorepo (Best Long-term)

**Pros:**
- Shared business logic and API code
- Separate UI layers (React Native for mobile, React for web)
- Easy to maintain both platforms
- Can share types, utilities, state management

**Cons:**
- Most initial setup work
- Need to understand monorepo structure

**Time to Deploy:** 2-3 weeks

---

## Option 1: Expo Web (Quick Start)

Your project already supports Expo Web! Let's activate it.

### Step 1: Test Web Build Locally

```bash
# Start web version
npx expo start --web

# Or
npm run web
```

This will open your app in a browser at `http://localhost:8081`

### Step 2: Fix Web-Specific Issues

Some React Native components need web alternatives:

#### Install Web-Specific Packages

```bash
npx expo install react-native-web react-dom
```

Already installed in your project! ✅

#### Common Issues to Fix

**Issue 1: NativeWind/Tailwind on Web**
Your Tailwind should work, but you may need to adjust `tailwind.config.js`:

```javascript
module.exports = {
  content: [
    "./App.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
    "./index.ts",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {},
  },
  plugins: [],
};
```

**Issue 2: Safe Area on Web**
SafeAreaView doesn't apply on web. Wrap in conditional:

```typescript
import { Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// In your component:
const Container = Platform.OS === 'web' ? View : SafeAreaView;

return (
  <Container>
    {/* Your content */}
  </Container>
);
```

**Issue 3: Image Picker on Web**
`expo-image-picker` works on web but opens native file picker.

**Issue 4: Navigation**
React Navigation works on web, but you may want to adjust for web URLs:

```typescript
// In AppNavigator.tsx
const linking = {
  prefixes: ['https://seekapp.com', 'http://localhost:8081'],
  config: {
    screens: {
      MainTabs: {
        path: '',
        screens: {
          Home: 'home',
          Devotional: 'devotional',
          Prayer: 'prayer',
          Resources: 'resources',
          'My Journey': 'journey',
        },
      },
      DevotionalDetail: 'devotional/:id',
      Journal: 'journal/:id',
      Settings: 'settings',
      ProfileEdit: 'profile/edit',
      Login: 'login',
      Register: 'register',
    },
  },
};
```

### Step 3: Deploy to Web

**Option A: Netlify (Easiest)**

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Export web build
npx expo export:web

# Deploy
netlify deploy --dir=web-build --prod
```

**Option B: Vercel**

```bash
# Install Vercel CLI
npm install -g vercel

# Export and deploy
npx expo export:web
vercel --prod
```

**Option C: AWS Amplify, Firebase Hosting, etc.**

All work the same way - export to `web-build` folder and deploy.

### Step 4: Configure Custom Domain

1. Point your domain to the hosting service
2. Update Supabase redirect URLs to include web domain:
   ```
   https://yourdomain.com/auth/callback
   https://yourdomain.com/reset-password
   ```

### Pros/Cons of Expo Web

**What Works Well:**
- ✅ Authentication (email/password, OAuth)
- ✅ Supabase integration
- ✅ State management (Zustand)
- ✅ Most UI components
- ✅ Navigation

**What Needs Attention:**
- ⚠️ Image picker (works but not ideal UX)
- ⚠️ Camera (not available on web)
- ⚠️ Some native animations
- ⚠️ Touch gestures (need mouse event alternatives)
- ⚠️ Mobile-first UI may not look optimal on desktop

---

## Option 2: Next.js + React (Recommended)

For the best web experience, build a dedicated web app.

### Step 1: Create Next.js Project

```bash
# In a new directory (not inside your mobile app)
npx create-next-app@latest seek-web
cd seek-web

# Choose options:
# ✅ TypeScript
# ✅ ESLint
# ✅ Tailwind CSS
# ✅ App Router
# ❌ src/ directory (optional)
```

### Step 2: Install Shared Dependencies

```bash
npm install @supabase/supabase-js zustand
npm install @supabase/auth-helpers-nextjs
```

### Step 3: Copy Shared Code

**Copy these files from mobile app to web app:**

```
Mobile App                    →    Web App
─────────────────────────────────────────────────────────
src/api/supabase.ts           →    lib/supabase.ts
src/api/auth-service.ts       →    lib/auth-service.ts
src/api/user-service.ts       →    lib/user-service.ts
src/api/journal-service.ts    →    lib/journal-service.ts
src/api/devotionals-service.ts →   lib/devotionals-service.ts
src/api/resources-service.ts  →    lib/resources-service.ts
src/api/fast-service.ts       →    lib/fast-service.ts
src/state/appStore.ts         →    lib/store.ts (adapt for web)
src/types/                    →    types/
.env                          →    .env.local
```

### Step 4: Adapt Supabase Client for Next.js

**Create `lib/supabase.ts`:**

```typescript
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';

export const supabase = createClientComponentClient({
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL!,
  supabaseKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
});
```

**For server components, create `lib/supabase-server.ts`:**

```typescript
import { createServerComponentClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

export const createClient = () => {
  return createServerComponentClient({ cookies });
};
```

### Step 5: Rebuild UI Components

You'll need to recreate your screens as Next.js pages/components:

**File Structure:**
```
seek-web/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   │   └── page.tsx
│   │   └── register/
│   │       └── page.tsx
│   ├── (app)/
│   │   ├── layout.tsx (main app layout with nav)
│   │   ├── page.tsx (home/dashboard)
│   │   ├── devotional/
│   │   │   ├── page.tsx
│   │   │   └── [id]/page.tsx
│   │   ├── journal/
│   │   │   └── page.tsx
│   │   ├── resources/
│   │   │   └── page.tsx
│   │   ├── prayer/
│   │   │   └── page.tsx
│   │   └── journey/
│   │       └── page.tsx
│   ├── layout.tsx (root layout)
│   └── page.tsx (landing/redirect)
├── components/
│   ├── DevotionalCard.tsx
│   ├── JournalEntry.tsx
│   ├── ProfileDrawer.tsx (becomes ProfileDropdown or Sidebar)
│   └── ...
├── lib/
│   ├── supabase.ts
│   ├── auth-service.ts
│   └── ...
└── .env.local
```

### Step 6: Adapt State Management for Web

**Option A: Keep Zustand (Recommended)**

Your existing Zustand store will work on web! Just remove React Native specific parts:

```typescript
// lib/store.ts (adapted from appStore.ts)
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

// Instead of AsyncStorage, use localStorage
export const useAppStore = create()(
  persist(
    (set, get) => ({
      // ... same state and actions ...
    }),
    {
      name: "seek-app-storage",
      storage: createJSONStorage(() => localStorage), // Changed from AsyncStorage
    }
  )
);
```

**Option B: Use React Context + Supabase Auth Helpers**

Next.js has built-in helpers for Supabase auth that work great.

### Step 7: Handle OAuth on Web

OAuth is **much easier** on web! No URL scheme issues.

**Update Supabase Redirect URLs:**
```
https://yourdomain.com/auth/callback
http://localhost:3000/auth/callback (for development)
```

**Create auth callback handler (`app/auth/callback/route.ts`):**

```typescript
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get('code');

  if (code) {
    const supabase = createRouteHandlerClient({ cookies });
    await supabase.auth.exchangeCodeForSession(code);
  }

  // Redirect to app after successful login
  return NextResponse.redirect(`${requestUrl.origin}/`);
}
```

### Step 8: Deploy Next.js Web App

**Deploy to Vercel (Easiest for Next.js):**

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel

# For production
vercel --prod
```

**Or deploy to:**
- Netlify
- AWS Amplify
- Railway
- Render
- Your own server with Docker

---

## Option 3: Monorepo (Advanced)

Structure both apps in a monorepo to share code.

### Step 1: Setup Monorepo

```bash
# Create root directory
mkdir seek-monorepo
cd seek-monorepo

# Initialize pnpm workspaces (or npm/yarn)
pnpm init

# Create workspace structure
mkdir packages apps
```

**File Structure:**
```
seek-monorepo/
├── apps/
│   ├── mobile/          (your existing React Native app)
│   └── web/             (Next.js web app)
├── packages/
│   ├── shared/          (shared code)
│   │   ├── api/         (Supabase services)
│   │   ├── types/       (TypeScript types)
│   │   ├── utils/       (utilities)
│   │   └── store/       (state management)
│   └── ui/              (shared UI primitives - optional)
├── package.json
└── pnpm-workspace.yaml
```

**`pnpm-workspace.yaml`:**
```yaml
packages:
  - 'apps/*'
  - 'packages/*'
```

### Step 2: Create Shared Package

```bash
cd packages
mkdir shared
cd shared
pnpm init
```

**Move shared code here:**
- All API services
- Types
- Business logic
- Utilities

### Step 3: Reference Shared Package

**In mobile app (`apps/mobile/package.json`):**
```json
{
  "dependencies": {
    "@seek/shared": "workspace:*"
  }
}
```

**In web app (`apps/web/package.json`):**
```json
{
  "dependencies": {
    "@seek/shared": "workspace:*"
  }
}
```

### Step 4: Use Shared Code

```typescript
// In mobile app
import { fetchUserProfile } from '@seek/shared/api/user-service';

// In web app
import { fetchUserProfile } from '@seek/shared/api/user-service';

// Same code, works in both!
```

---

## Supabase Configuration for Web

### Update Allowed Redirect URLs

In Supabase Dashboard → Authentication → URL Configuration:

```
# Mobile (existing)
seekapp://auth/callback
seekapp://reset-password

# Web (add these)
https://yourdomain.com/auth/callback
https://yourdomain.com/reset-password
http://localhost:3000/auth/callback (for development)
http://localhost:8081/auth/callback (for Expo web)
```

### CORS Configuration

Supabase should handle CORS automatically, but if you have issues:

1. Check Supabase Dashboard → Settings → API
2. Ensure your web domain is allowed
3. Most issues are actually auth redirect issues, not CORS

### Row Level Security (RLS)

Your existing RLS policies will work for both mobile and web! No changes needed.

Both apps use the same authentication, so policies like:
```sql
CREATE POLICY "Users can view own data"
ON users FOR SELECT
USING (auth.uid() = id);
```

Work identically for mobile and web.

---

## Data Synchronization

Good news: **Automatic!** ✨

Since both apps use the same Supabase database:

1. User logs in on mobile → data saved to Supabase
2. User logs in on web with same credentials → sees same data
3. User updates profile on web → changes reflected on mobile
4. User creates journal entry on mobile → visible on web

**No additional sync logic needed!**

### Real-time Updates (Optional)

Add Supabase Realtime to sync data live:

```typescript
// Subscribe to changes
const channel = supabase
  .channel('journal-changes')
  .on(
    'postgres_changes',
    {
      event: '*',
      schema: 'public',
      table: 'journal_entries',
      filter: `user_id=eq.${userId}`,
    },
    (payload) => {
      console.log('Change received!', payload);
      // Update UI with new data
    }
  )
  .subscribe();
```

---

## Feature Parity Checklist

| Feature | Mobile | Web | Notes |
|---------|--------|-----|-------|
| Email/Password Auth | ✅ | ✅ | Works identically |
| Google OAuth | ✅ | ✅ | Easier on web (no URL scheme issues) |
| Apple Sign In | ✅ | ✅ | Works on web too |
| Profile Management | ✅ | ✅ | Same API |
| Profile Image Upload | ✅ | ✅ | Use `<input type="file">` on web |
| Devotionals | ✅ | ✅ | Same data source |
| Journal | ✅ | ✅ | Same API |
| Fast Setup | ✅ | ✅ | Same logic |
| My Journey | ✅ | ✅ | Same data |
| Resources | ✅ | ✅ | Same content |
| Prayer Calls | ✅ | ⚠️ | May need different video player for web |
| Streak Tracking | ✅ | ✅ | Same calculation |
| Notifications | ✅ | ⚠️ | Different implementation (Web Push API) |
| Camera | ✅ | ❌ | Not available on web |
| Offline Mode | ⚠️ | ⚠️ | Requires additional setup (both platforms) |

---

## Recommended Approach

Based on your needs, I recommend:

### Phase 1: Test Expo Web (1 day)
```bash
npx expo start --web
```

See how much works out of the box. Fix obvious issues.

### Phase 2: Decide on Long-term Strategy (1 week)

**If Expo Web works well enough:**
- Deploy it to production
- Iterate on web-specific improvements

**If you need better web experience:**
- Build Next.js app
- Share API code
- Recreate UI for web

### Phase 3: Optimize (ongoing)

- Improve responsive design
- Add web-specific features
- Consider monorepo if maintaining both

---

## Immediate Next Steps

### Option A: Quick Test (30 minutes)

```bash
# 1. Test Expo web locally
npx expo start --web

# 2. Try logging in
# 3. Test basic features
# 4. Note what breaks

# 5. Export for deployment
npx expo export:web

# 6. Deploy to Netlify/Vercel
```

### Option B: Dedicated Web App (1-2 weeks)

```bash
# 1. Create Next.js project
npx create-next-app@latest seek-web

# 2. Copy API services
cp -r mobile-app/src/api seek-web/lib

# 3. Copy types
cp -r mobile-app/src/types seek-web/types

# 4. Copy .env
cp mobile-app/.env seek-web/.env.local

# 5. Rebuild UI components for web
# 6. Deploy to Vercel
```

---

## Cost Considerations

**Mobile + Web on Same Supabase:**
- Same database, same costs
- No additional Supabase plan needed
- Slightly higher bandwidth usage
- Still well within free tier for small-medium apps

**Hosting Costs:**
- Netlify/Vercel: Free tier usually sufficient
- Next.js on Vercel: $0-20/month
- Custom domain: $10-15/year

**Total additional cost: $0-20/month**

---

## Questions to Consider

1. **Who is your primary audience?**
   - Mobile-first users → Expo Web is fine
   - Desktop users → Build dedicated Next.js app

2. **What features are essential on web?**
   - All features → More development time
   - Just viewing/basic editing → Faster deployment

3. **Do you need SEO?**
   - Yes → Next.js with SSR
   - No → Expo Web or Client-side React

4. **Timeline?**
   - Need it fast → Expo Web
   - Can wait 2 weeks → Next.js

---

## My Recommendation

**Start with Expo Web to validate:**

```bash
npx expo start --web
```

Test it thoroughly. If it works well enough, deploy it! You can always build a dedicated Next.js app later.

**Benefits:**
- ✅ Test concept in 1 day
- ✅ Same codebase (easier maintenance)
- ✅ Fast deployment
- ✅ Can always migrate to Next.js later

**Then, if you need better web experience, build Next.js app and share:**
- API services
- Types
- Business logic
- State management

**Best of both worlds!**

---

Would you like me to help you get started with one of these approaches?
