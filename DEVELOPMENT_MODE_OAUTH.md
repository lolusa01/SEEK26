# Development Mode OAuth (Experimental)

## The Problem with Vibecode/Expo Go

Google OAuth **cannot work** in Vibecode or Expo Go because:
- These container apps have their own bundle identifiers
- They cannot register your custom `seekapp://` URL scheme
- The OS can't redirect OAuth callbacks to your app
- This is a security feature by Apple/Google

## ⚠️ Experimental Workaround (Development Only)

There IS one potential workaround using Expo's AuthSession proxy, but it has limitations:

### How It Works

Instead of redirecting to `seekapp://`, you redirect to an Expo-managed HTTPS URL:
- Development: `https://auth.expo.io/@your-username/seek-app`
- This URL is controlled by Expo and CAN open in the Vibecode app
- Expo's proxy passes the OAuth tokens back to your app

### Limitations

1. **Requires Expo Account** - You need an Expo account
2. **Only for Development** - Cannot be used in production
3. **Network Dependent** - Requires Expo's proxy service to be online
4. **Slower** - Extra network hop through Expo's servers
5. **Security Consideration** - Tokens briefly pass through Expo's infrastructure
6. **Supabase Configuration** - Need to add Expo proxy URL to allowed redirects

## Implementation (If You Want to Try)

### Step 1: Install AuthSession Package

Already installed in your project:
```json
"expo-auth-session": "^6.0.3"
```

### Step 2: Modify auth-service.ts

```typescript
import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { supabase } from "./supabase";

// Complete auth session
WebBrowser.maybeCompleteAuthSession();

export const signInWithGoogle = async (): Promise<AuthResult> => {
  try {
    // Check if we're in development (Expo Go / Vibecode)
    const isDevelopment = __DEV__;
    
    let redirectUrl: string;
    
    if (isDevelopment) {
      // Use Expo's auth proxy for development
      redirectUrl = AuthSession.makeRedirectUri({
        scheme: 'seekapp',
        path: 'auth/callback',
        useProxy: true, // This enables Expo's proxy
      });
      console.log("🔧 Development mode - using Expo proxy:", redirectUrl);
      // Will output something like: https://auth.expo.io/@yourname/seek-app/auth/callback
    } else {
      // Use direct scheme for production
      redirectUrl = "seekapp://auth/callback";
      console.log("🚀 Production mode - using direct scheme:", redirectUrl);
    }
    
    console.log("Starting Google OAuth flow...");

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: redirectUrl,
        skipBrowserRedirect: false,
      },
    });

    if (error) {
      console.error("OAuth initialization error:", error);
      return { error: { message: error.message } };
    }

    if (data.url) {
      console.log("Opening OAuth URL in browser...");
      
      try {
        const result = await WebBrowser.openAuthSessionAsync(
          data.url,
          redirectUrl
        );

        console.log("WebBrowser result type:", result.type);

        if (result.type === "success" && result.url) {
          console.log("OAuth success, parsing URL...");
          
          const url = result.url;
          
          // Parse tokens from URL (works same way for both proxy and direct)
          const hashParams = url.includes("#") 
            ? new URLSearchParams(url.split("#")[1]) 
            : null;
          const queryParams = url.includes("?") 
            ? new URLSearchParams(url.split("?")[1]) 
            : null;

          const accessToken = 
            hashParams?.get("access_token") || 
            queryParams?.get("access_token");
          const refreshToken = 
            hashParams?.get("refresh_token") || 
            queryParams?.get("refresh_token");

          console.log("OAuth result:", { 
            hasAccessToken: !!accessToken, 
            hasRefreshToken: !!refreshToken 
          });

          if (accessToken && refreshToken) {
            console.log("Setting session with tokens...");
            const { data: sessionData, error: sessionError } =
              await supabase.auth.setSession({
                access_token: accessToken,
                refresh_token: refreshToken,
              });

            if (sessionError) {
              console.error("Session error:", sessionError);
              return { error: { message: sessionError.message } };
            }

            console.log("Google OAuth login successful!");
            return { data: sessionData };
          }
          
          return { error: { message: "Could not extract authentication tokens" } };
        }

        if (result.type === "cancel" || result.type === "dismiss") {
          console.log("User cancelled OAuth");
          return { error: { message: "Authentication was cancelled" } };
        }

        return { error: { message: "Authentication failed or was cancelled" } };
      } catch (browserError: any) {
        console.error("WebBrowser error:", browserError);
        return { error: { 
          message: `Browser error: ${browserError.message || "Failed to open browser"}` 
        } };
      }
    }

    return { error: { message: "Failed to get OAuth URL from Supabase" } };
  } catch (error: any) {
    console.error("Google OAuth error:", error);
    return { error: { message: error.message || "Unexpected error" } };
  }
};
```

### Step 3: Configure Supabase

Add the Expo proxy URL to your Supabase allowed redirect URLs:

1. Go to Supabase Dashboard
2. Navigate to **Authentication → URL Configuration**
3. Add to **Redirect URLs**:
   ```
   https://auth.expo.io/@YOUR_EXPO_USERNAME/seek-app/auth/callback
   ```
   
   To find your Expo username:
   ```bash
   npx expo whoami
   ```
   
   Or check your app.json `owner` field if you have one.

4. Also add the production URL for when you build:
   ```
   seekapp://auth/callback
   ```

### Step 4: Test in Vibecode

1. Make the code changes above
2. Restart your app in Vibecode
3. Try Google OAuth
4. If configured correctly, it should work!

## Why This Might Still Fail

Even with this workaround, you might encounter issues:

1. **Expo Account Required** - You need to be logged into Expo CLI
2. **Project Must Be Published** - Sometimes needs `npx expo publish` first
3. **Proxy Service Issues** - Expo's proxy might be down or rate-limited
4. **Vibecode Compatibility** - Vibecode might block the proxy URL
5. **Certificate Issues** - HTTPS certificates on Expo's proxy

## Verdict: Is It Worth It?

### 👍 Pros
- Can test OAuth in development
- No need to create a build
- Immediate testing

### 👎 Cons
- Complex setup
- May not work with Vibecode specifically
- Only for development
- Requires Supabase reconfiguration
- Extra security consideration
- Still need to build for production anyway

## 💡 Recommendation

**Just create a development build instead:**

```bash
# One-time setup (5 minutes)
npm install -g eas-cli
eas login
eas build:configure

# Create development build (15-30 minutes)
eas build --profile development --platform ios

# Install on your device and test OAuth properly
```

**Benefits of development build:**
- OAuth works exactly like production
- No proxy workarounds needed
- Tests the real user experience
- Still has hot reload and debugging
- Works with your actual bundle ID
- No Expo account required
- More reliable
- Better for testing deep links

## Bottom Line

**The Expo proxy workaround MIGHT work in Vibecode**, but:
- It's complex to set up
- It might not work with Vibecode's architecture
- You'll need a production build eventually anyway
- Development builds are more reliable

**Best approach:** Skip OAuth testing in Vibecode and create a development build when you're ready to test OAuth properly.

Your code is correct. Just test it in the proper environment (development or production build).
