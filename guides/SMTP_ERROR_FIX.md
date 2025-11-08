# SMTP Email Configuration Issue - 504 Timeout

## The Problem

You're seeing a **504 Gateway Timeout** error when trying to send password reset emails. This means:
- The email request is timing out (taking too long)
- Your SMTP configuration may not be set up correctly
- Supabase cannot connect to your SMTP server

## ✅ What I Fixed in the Code

### 1. Better Error Handling
- Updated `auth-service.ts` to catch SMTP errors and show user-friendly messages
- Updated `ForgotPasswordScreen.tsx` to handle JSON error responses gracefully
- No more raw JSON displayed to users!

### 2. User-Friendly Error Messages
Now instead of showing raw JSON, users will see:
- "Email service is not responding. Please check your SMTP configuration."
- "Request timed out. Your SMTP service may not be configured correctly."

---

## 🔧 Fix Your SMTP Configuration

### Option 1: Use Supabase Default Email (Recommended for Testing)

1. Go to **Supabase Dashboard** → Your Project
2. Click **Authentication** → **Email Templates**
3. Click **Settings** or **Email Provider**
4. **Disable Custom SMTP** or click "Use Supabase Email"
5. Save changes

**Pros:**
- ✅ Works immediately, no configuration needed
- ✅ Good for development and testing
- ✅ Reliable

**Cons:**
- ⚠️ Limited to 3 emails per hour (free tier)
- ⚠️ Emails from "noreply@mail.app.supabase.io"

---

### Option 2: Fix Your Custom SMTP Settings

If you want to use your own SMTP (like Gmail, SendGrid, etc.), check these settings:

#### Common SMTP Providers:

**Gmail:**
```
Host: smtp.gmail.com
Port: 587
Username: your-email@gmail.com
Password: Your App Password (NOT your Gmail password!)
Security: TLS
```

**SendGrid:**
```
Host: smtp.sendgrid.net
Port: 587
Username: apikey
Password: Your SendGrid API Key
Security: TLS
```

**Mailgun:**
```
Host: smtp.mailgun.org
Port: 587
Username: Your Mailgun SMTP username
Password: Your Mailgun SMTP password
Security: TLS
```

---

### How to Fix Gmail SMTP (Most Common)

If you're using Gmail, you **MUST** use an App Password, not your regular Gmail password:

1. Go to https://myaccount.google.com/apppasswords
2. Sign in to your Google account
3. Create a new App Password:
   - Select app: **Mail**
   - Select device: **Other (Custom name)**
   - Name it: "Supabase SEEK App"
4. Click **Generate**
5. Copy the 16-character password (example: `abcd efgh ijkl mnop`)
6. Go to Supabase → Authentication → Email Provider
7. Update SMTP password with the App Password (remove spaces!)

---

## 🧪 Test Your SMTP Configuration

After fixing your SMTP settings:

1. **Wait 2-3 minutes** for changes to propagate
2. Go back to your app
3. Click "Forgot Password"
4. Enter your email
5. Click "Send Reset Instructions"
6. ✅ Should work now!

---

## 🚨 If SMTP Still Doesn't Work

### Quick Solution: Disable Custom SMTP

For now, switch back to Supabase's default email service:

1. Supabase Dashboard → **Authentication** → **Email Provider**
2. Click **"Use Supabase Email Service"** or disable custom SMTP
3. Save
4. Try forgot password again - should work immediately!

You can always configure custom SMTP later when you have more time to troubleshoot.

---

## 📋 Verification Checklist

After making changes:

- [ ] SMTP host is correct (e.g., smtp.gmail.com)
- [ ] SMTP port is 587 (for TLS) or 465 (for SSL)
- [ ] Username is your full email address
- [ ] Password is an App Password (not your regular password)
- [ ] Security/Encryption is set to TLS or STARTTLS
- [ ] Saved changes in Supabase
- [ ] Waited 2-3 minutes for changes to take effect
- [ ] Tested forgot password in app

---

## 🎯 Recommended: Use Supabase Email for Now

**Best practice for development:**
1. Use Supabase's default email service during development
2. Set up custom SMTP when you're ready to launch

**To switch back:**
1. Supabase → Authentication → Email Provider
2. Select "Use Supabase Email Service"
3. Done! Emails will work immediately.

---

## What Changed in Your App

### Files Modified:
1. ✅ `src/api/auth-service.ts` - Better SMTP error handling
2. ✅ `src/screens/ForgotPasswordScreen.tsx` - Parse JSON errors gracefully

### Now When SMTP Fails:
- **Before**: Raw JSON error displayed ❌
- **After**: "Email service error. Please verify your SMTP settings." ✅

---

## Summary

✅ **Code Fixed**: No more raw JSON errors shown to users  
⚠️ **Action Required**: Fix SMTP configuration in Supabase  
💡 **Recommendation**: Use Supabase default email for now  

The app will now show friendly error messages, but you still need to fix the SMTP configuration in Supabase for emails to actually send.
