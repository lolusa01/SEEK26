# Authentication Setup Guide for SEEK App

## ✅ What's Been Implemented

I've successfully created a comprehensive authentication system for your SEEK app with the following features:

### 1. **Authentication Screens**
- **LoginScreen** (`src/screens/LoginScreen.tsx`) - Email/password login with social auth options
- **RegisterScreen** (`src/screens/RegisterScreen.tsx`) - Email signup with social auth options
- **ForgotPasswordScreen** (`src/screens/ForgotPasswordScreen.tsx`) - Password reset functionality

### 2. **Authentication Service** (`src/api/auth-service.ts`)
Handles all authentication methods:
- ✅ Email & Password sign up/sign in
- ✅ Google OAuth
- ✅ Apple Sign In
- ✅ Facebook OAuth
- ✅ Password reset via email
- ✅ Automatic user profile creation
- ✅ Streak data initialization

### 3. **Supabase Data Service** (`src/api/supabase-service.ts`)
Complete CRUD operations for:
- User profiles
- Streak tracking
- Login dates
- Journal entries
- Saved resources
- Fast tracking
- Local data sync to cloud

### 4. **Updated Navigation** (`src/navigation/AppNavigator.tsx`)
- Authentication state management
- Automatic routing based on auth status
- Auth flow (Login → Register → Forgot Password)
- Protected app screens

---

## 🔧 Required Configuration

To make authentication work, you need to configure OAuth providers in your Supabase dashboard:

### **Step 1: Configure Google OAuth**

1. Go to your Supabase Dashboard
2. Navigate to **Authentication** → **Providers**
3. Enable **Google**
4. You'll need to create a Google Cloud Project:
   - Go to [Google Cloud Console](https://console.cloud.google.com)
   - Create a new project or select existing
   - Enable Google+ API
   - Go to **Credentials** → **Create Credentials** → **OAuth 2.0 Client ID**
   - Application type: **Web application**
   - Add authorized redirect URI: `https://YOUR_PROJECT.supabase.co/auth/v1/callback`
   - Copy the **Client ID** and **Client Secret**
5. Paste them into Supabase Google provider settings

### **Step 2: Configure Apple Sign In**

1. In Supabase Dashboard → **Authentication** → **Providers**
2. Enable **Apple**
3. You'll need an Apple Developer account:
   - Go to [Apple Developer Portal](https://developer.apple.com)
   - Create a new **Services ID**
   - Enable **Sign in with Apple**
   - Configure domains and redirect URLs
   - Add redirect URI: `https://YOUR_PROJECT.supabase.co/auth/v1/callback`
   - Create a **Key** for Sign in with Apple
   - Download the key and note the Key ID
4. Enter the Service ID, Team ID, and Key ID in Supabase

### **Step 3: Configure Facebook OAuth**

1. In Supabase Dashboard → **Authentication** → **Providers**
2. Enable **Facebook**
3. You'll need a Facebook Developer account:
   - Go to [Facebook for Developers](https://developers.facebook.com)
   - Create a new app or use existing
   - Add **Facebook Login** product
   - Go to **Settings** → **Basic**
   - Copy **App ID** and **App Secret**
   - In **Facebook Login** settings, add OAuth redirect URI:
     `https://YOUR_PROJECT.supabase.co/auth/v1/callback`
4. Paste App ID and Secret into Supabase

### **Step 4: Configure Email Settings**

1. In Supabase Dashboard → **Authentication** → **Email Templates**
2. Customize email templates for:
   - Confirmation email (for new signups)
   - Password reset email
   - Magic link email (optional)
3. Configure SMTP settings if using custom domain

### **Step 5: Update app.json for iOS**

For Apple Sign In to work on iOS, add to your `app.json`:

```json
{
  "expo": {
    "ios": {
      "usesAppleSignIn": true,
      "bundleIdentifier": "com.yourcompany.seek"
    }
  }
}
```

### **Step 6: Configure Deep Linking**

Add to your `app.json`:

```json
{
  "expo": {
    "scheme": "seek",
    "android": {
      "intentFilters": [
        {
          "action": "VIEW",
          "data": [
            {
              "scheme": "seek"
            }
          ],
          "category": ["BROWSABLE", "DEFAULT"]
        }
      ]
    }
  }
}
```

---

## 📱 How the Auth Flow Works

### **New User Registration:**
1. User opens app → sees LoginScreen
2. Clicks "Sign Up" → goes to RegisterScreen
3. Enters details and creates account OR uses social auth
4. On success:
   - User profile created in `users` table
   - Streak data initialized in `streaks` table
   - User automatically logged in
   - Redirected to app

### **Existing User Login:**
1. User opens app → sees LoginScreen
2. Enters email/password OR uses social auth
3. On success:
   - Session created
   - User data loaded from Supabase
   - Redirected to app

### **Password Reset:**
1. User clicks "Forgot Password"
2. Enters email address
3. Receives reset email from Supabase
4. Clicks link in email
5. Redirected to app with reset token
6. Sets new password

### **Persistent Authentication:**
- Sessions are automatically persisted in AsyncStorage
- App checks auth status on launch
- Shows loading screen while checking
- Auto-refreshes expired tokens
- Listens for auth state changes

---

## 🔐 Security Features

✅ **Row Level Security (RLS)** - Already configured in database schema
✅ **Secure token storage** - Using AsyncStorage with encryption
✅ **Auto token refresh** - Handled by Supabase client
✅ **Password validation** - Minimum 6 characters
✅ **Email validation** - Regex check before submission
✅ **Protected routes** - Auth required for app screens

---

## 🧪 Testing Authentication

### **Test Email/Password:**
```typescript
Email: test@example.com
Password: test123
```

### **Test Social Auth:**
1. Make sure OAuth providers are configured
2. Click social login buttons
3. Browser/WebView will open
4. Complete OAuth flow
5. Automatically return to app

---

## 🚀 What Happens on First Login

When a user signs in for the first time:

1. **Profile Created:**
   - `users` table entry with email and first name
   - Default profile image (optional)

2. **Streak Initialized:**
   - `streaks` table entry
   - Current streak: 0
   - Longest streak: 0
   - Last login: today

3. **Local Data Sync:**
   - If user had local data before signing in
   - Migration utility prompts to sync to cloud
   - Journal entries uploaded
   - Saved resources uploaded
   - Streak data preserved

---

## 📝 Next Steps

1. **Configure OAuth providers** in Supabase dashboard
2. **Test each auth method** to ensure working
3. **Customize email templates** in Supabase
4. **Add app icon and splash screen** to app.json
5. **Test password reset flow**
6. **Add user profile editing** (optional enhancement)
7. **Add logout button** in settings screen

---

## 🆘 Troubleshooting

### "Invalid OAuth configuration"
- Check that redirect URIs match exactly in provider settings
- Ensure OAuth provider is enabled in Supabase

### "Email not confirmed"
- Check Supabase → Authentication → Settings
- Disable "Confirm Email" if you want to skip confirmation
- Or check spam folder for confirmation email

### "Session expired"
- Should auto-refresh, but if not:
- Check network connection
- Try logging out and back in

### Apple Sign In not working
- Ensure `usesAppleSignIn: true` in app.json
- Rebuild app after adding this flag
- Check Apple Developer Portal configuration

---

## 📚 Files Modified/Created

**New Files:**
- `src/api/auth-service.ts` - Authentication methods
- `src/api/supabase-service.ts` - Database operations
- `src/screens/LoginScreen.tsx` - Login UI
- `src/screens/RegisterScreen.tsx` - Signup UI
- `src/screens/ForgotPasswordScreen.tsx` - Password reset UI

**Modified Files:**
- `src/navigation/AppNavigator.tsx` - Auth flow integration

**Already Existing:**
- `src/api/supabase.ts` - Supabase client (already configured)
- `src/utils/supabase-migration.ts` - Local to cloud sync helper

---

## ✨ Features to Add Later (Optional)

- [ ] Email verification required
- [ ] Two-factor authentication
- [ ] Biometric authentication (Face ID/Touch ID)
- [ ] Session management (logout all devices)
- [ ] Account deletion
- [ ] Profile photo upload
- [ ] Username in addition to email
- [ ] OAuth account linking

---

**Your authentication system is now fully implemented and ready to use!** 🎉

Just configure the OAuth providers in Supabase and you're good to go!
