# Email Verification Not Working - Quick Fix

## The Problem

You created a new user account but didn't receive the verification email. This happens because Supabase needs SMTP configured to send emails.

---

## ⚡ FASTEST SOLUTION (60 seconds)

### Use Supabase's Built-In Email Service

1. **Open Supabase Dashboard**
   - Go to https://supabase.com/dashboard
   - Select your SEEK project

2. **Go to Auth Settings**
   - Click **"Authentication"** in left sidebar
   - Click **"Providers"** tab
   - OR go to **"Project Settings"** → **"Auth"**

3. **Check Email Provider Settings**
   - Look for **"Email Provider"** or **"SMTP Settings"**
   - If "Custom SMTP" is enabled, **DISABLE IT**
   - Switch to **"Use Supabase Email"** or **"Default Email Service"**
   - Click **"Save"**

4. **Enable Email Confirmations (if not already enabled)**
   - Still in Authentication settings
   - Look for **"Email Auth"** or **"Email Confirmations"**
   - Make sure **"Enable email confirmations"** is checked
   - Click **"Save"**

5. **Test It**
   - Go back to your app
   - Register a new user with a different email
   - Check your inbox (and spam folder!)
   - Email should arrive within 1-2 minutes

---

## 🔧 What If You Want Custom SMTP?

If you need to use your own email service (Gmail, SendGrid, etc.), follow the detailed guide in `SMTP_SETUP_GUIDE.md`.

**Quick SMTP Options:**

### Option 1: Gmail (Quick Test)
```
Host: smtp.gmail.com
Port: 587
Username: your-email@gmail.com
Password: [Gmail App Password - NOT your regular password]
Sender: your-email@gmail.com
```

### Option 2: SendGrid (Production Ready)
```
Host: smtp.sendgrid.net
Port: 587
Username: apikey
Password: [Your SendGrid API Key]
Sender: [Verified email in SendGrid]
```

---

## 🎯 For Your Current Unverified Account

You have three options:

### Option 1: Resend Verification Email (Recommended)

Once SMTP is configured, you can resend the verification email:

1. Go to Supabase Dashboard → **Authentication** → **Users**
2. Find your user account
3. Look for an action menu (⋮) or **"Send verification email"** option
4. Click it to resend the email
5. Check your inbox

### Option 2: Manually Verify User (Quick Fix)

1. Go to Supabase Dashboard → **Authentication** → **Users**
2. Find your user account
3. Click on the user
4. Look for **"Email Confirmed"** field
5. Change it from `false` to `true` or check the **"Email Verified"** checkbox
6. Click **"Save"**
7. Your account is now verified - you can log in!

### Option 3: Create New Account

After fixing SMTP:
1. Create a brand new account with a different email
2. You'll receive the verification email this time
3. Click the link to verify
4. Delete the old unverified account if needed

---

## 📧 Email Template Configuration

Supabase sends these emails during authentication:

1. **Confirmation Email** - When user signs up
2. **Magic Link** - For passwordless login  
3. **Password Reset** - When user forgets password
4. **Email Change** - When user updates email

You can customize these templates:

1. Go to **Authentication** → **Email Templates**
2. Click on each template to customize
3. Variables you can use:
   - `{{ .ConfirmationURL }}` - Verification link
   - `{{ .SiteURL }}` - Your app URL
   - `{{ .Token }}` - Verification token

---

## 🚨 Common Issues & Solutions

### Issue: "Email not arriving"

**Check:**
- [ ] SMTP is configured correctly
- [ ] Spam/junk folder
- [ ] Email confirmations are enabled in Supabase
- [ ] Sender email is verified (for SendGrid/Mailgun)
- [ ] Wait 5 minutes (sometimes delayed)

**Solution:** Disable custom SMTP and use Supabase's built-in email

### Issue: "Invalid redirect URL"

**Check:**
- [ ] URL Configuration in Supabase
- [ ] Go to **Authentication** → **URL Configuration**
- [ ] Add your redirect URLs:
  - `seekapp://auth/callback`
  - `https://yourdomain.com/auth/callback` (if you have a website)

### Issue: "SMTP timeout" or 504 error

**Problem:** Custom SMTP not configured correctly

**Solution:** 
1. Disable custom SMTP
2. Use Supabase built-in email
3. Or verify SMTP credentials are correct

---

## ✅ Verification Checklist

After fixing SMTP, test:

- [ ] Register new user → verification email arrives
- [ ] Click verification link → account is confirmed
- [ ] Login with verified account → works
- [ ] Forgot password → reset email arrives
- [ ] All emails arrive within 2 minutes
- [ ] Emails not in spam folder

---

## 🎬 Step-by-Step Video Guide

### Finding SMTP Settings in Supabase:

**Path 1:**
```
Supabase Dashboard
→ Your Project
→ Authentication (left sidebar)
→ Providers tab
→ Email section
→ SMTP Settings
```

**Path 2:**
```
Supabase Dashboard
→ Your Project  
→ Project Settings (bottom left)
→ Auth tab
→ SMTP Settings
```

### What You'll See:

- **"Enable Custom SMTP"** toggle
- SMTP Host field
- SMTP Port field
- SMTP Username field
- SMTP Password field
- Sender Email field
- Sender Name field

**To use Supabase email:** Turn OFF "Enable Custom SMTP"
**To use your email:** Turn ON and fill in details

---

## 🆘 Still Not Working?

### Debug Steps:

1. **Check Supabase Logs**
   - Go to **Logs** → **Auth Logs** in Supabase
   - Look for email-related errors
   - Check for SMTP connection failures

2. **Test with Different Email**
   - Try with Gmail, Outlook, Yahoo
   - Sometimes corporate emails block automated emails

3. **Verify Account Manually**
   - Supabase Dashboard → Users
   - Click user → Set "Email Confirmed" to true
   - Quick workaround while fixing SMTP

4. **Check Authentication Settings**
   - **Authentication** → **Settings**
   - Ensure "Enable email confirmations" is ON
   - Check "Confirm email" setting

---

## 💡 Production Recommendations

**For Development:**
- Use Supabase built-in email (free, instant)

**For Production:**
- Use SendGrid (reliable, 100 emails/day free)
- Or Resend.com (modern, developer-friendly)
- Or AWS SES (cheap, scalable)

**Avoid:**
- Gmail for production (daily limits)
- Free SMTP services (unreliable)

---

## 📝 Quick Reference

### Supabase Built-In Email Limits:
- **Free Tier:** Plenty for development
- **Production:** Consider custom SMTP

### Common SMTP Ports:
- **587:** TLS/STARTTLS (Recommended)
- **465:** SSL (Legacy)
- **25:** Unencrypted (Don't use)

### Email Confirmation Flow:
```
User Signs Up 
→ Supabase sends verification email
→ User clicks link in email
→ Link redirects to: seekapp://auth/callback
→ User is verified
→ User can log in
```

---

## 🎯 Action Items

**Do This NOW:**

1. ✅ Go to Supabase Dashboard
2. ✅ Navigate to Authentication → Providers
3. ✅ Disable Custom SMTP (use Supabase email)
4. ✅ Enable Email Confirmations
5. ✅ Save settings
6. ✅ Test with new registration

**Takes 60 seconds. Emails will work immediately!**

---

## 📚 Related Guides

- `SMTP_SETUP_GUIDE.md` - Detailed SMTP configuration
- `SMTP_ERROR_FIX.md` - Troubleshooting SMTP errors
- `SUPABASE_SETUP.md` - Full Supabase setup guide

---

## ✨ Success!

Once configured, you'll see:

✅ Verification email arrives within 1-2 minutes  
✅ Email has your app name  
✅ Click link opens your app  
✅ User is verified automatically  
✅ User can log in immediately  

Your authentication flow is now complete!
