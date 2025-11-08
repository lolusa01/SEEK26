# Step-by-Step: Fix SMTP Configuration

## ⚡ FASTEST SOLUTION (Recommended)

### Switch to Supabase's Built-in Email (1 minute)

This is the easiest and fastest way to get emails working:

1. **Open Supabase Dashboard**
   - Go to https://supabase.com/dashboard
   - Click on your SEEK project

2. **Navigate to Email Settings**
   - Click **"Authentication"** in the left sidebar
   - Scroll down and click **"Email Templates"**
   - At the top, click **"Settings"** or look for **"Email Provider"**

3. **Disable Custom SMTP**
   - Find the toggle or button that says **"Use Custom SMTP"** or **"Enable Custom SMTP"**
   - Turn it **OFF** or click **"Use Supabase Email Service"**
   - Click **"Save"**

4. **Test It**
   - Go back to your app
   - Click "Forgot Password"
   - Enter your email
   - Click "Send Reset Instructions"
   - ✅ Check your email - should arrive in 1-2 minutes!

**Done!** Emails will work immediately using Supabase's service.

---

## 🔧 ALTERNATIVE: Set Up Custom SMTP (More Advanced)

Only do this if you want to use your own email service (Gmail, SendGrid, etc.)

### Option 1: Gmail SMTP Setup

**Step 1: Create Gmail App Password**

1. Go to https://myaccount.google.com/apppasswords
2. Sign in with your Gmail account
3. You might see "App passwords" - if not, search for it
4. Click **"Select app"** → Choose **"Mail"**
5. Click **"Select device"** → Choose **"Other"**
6. Type: **"Supabase SEEK App"**
7. Click **"Generate"**
8. You'll see a 16-character password like: `abcd efgh ijkl mnop`
9. **COPY THIS PASSWORD** (you can't see it again!)

**Step 2: Configure in Supabase**

1. Go to Supabase Dashboard → Your Project
2. Click **"Authentication"** → **"Email Templates"**
3. Look for **"SMTP Settings"** or **"Custom SMTP"**
4. Enable Custom SMTP
5. Enter these settings:

```
SMTP Host: smtp.gmail.com
SMTP Port: 587
SMTP Username: your-email@gmail.com
SMTP Password: [paste the 16-character app password - NO SPACES!]
Sender Email: your-email@gmail.com
Sender Name: SEEK App
Encryption: TLS or STARTTLS
```

6. Click **"Save"**
7. **Wait 2-3 minutes** for changes to take effect
8. Test forgot password in your app

---

### Option 2: SendGrid SMTP (Recommended for Production)

SendGrid is a professional email service that's reliable and has a generous free tier.

**Step 1: Create SendGrid Account**

1. Go to https://sendgrid.com
2. Sign up for a free account
3. Verify your email address
4. Complete the onboarding

**Step 2: Create API Key**

1. In SendGrid dashboard, go to **Settings** → **API Keys**
2. Click **"Create API Key"**
3. Give it a name: "Supabase SEEK"
4. Choose **"Full Access"** or **"Mail Send"** permissions
5. Click **"Create & View"**
6. **COPY THE API KEY** (starts with `SG.`)

**Step 3: Verify Sender Email (Required)**

1. Go to **Settings** → **Sender Authentication**
2. Click **"Verify a Single Sender"**
3. Fill in your details:
   - From Name: SEEK App
   - From Email Address: noreply@yourdomain.com (or your email)
4. Check your email and click the verification link
5. Wait for verification to complete

**Step 4: Configure in Supabase**

1. Supabase Dashboard → **Authentication** → **Email Templates**
2. Enable **Custom SMTP**
3. Enter these settings:

```
SMTP Host: smtp.sendgrid.net
SMTP Port: 587
SMTP Username: apikey
SMTP Password: [paste your SendGrid API key]
Sender Email: [the email you verified in SendGrid]
Sender Name: SEEK App
Encryption: TLS
```

4. Click **"Save"**
5. Wait 2-3 minutes
6. Test forgot password

---

### Option 3: Other SMTP Providers

**Mailgun:**
```
Host: smtp.mailgun.org
Port: 587
Username: [from Mailgun dashboard]
Password: [from Mailgun dashboard]
```

**AWS SES:**
```
Host: email-smtp.[region].amazonaws.com
Port: 587
Username: [IAM SMTP credentials]
Password: [IAM SMTP credentials]
```

**Resend.com (Modern Alternative):**
```
Host: smtp.resend.com
Port: 587
Username: resend
Password: [your Resend API key]
```

---

## 🧪 How to Test Your Configuration

After configuring SMTP:

1. **Wait 2-3 Minutes**
   - SMTP changes need time to propagate
   - Don't test immediately

2. **Test in App**
   - Open your SEEK app
   - Tap "Forgot Password"
   - Enter a valid email address
   - Tap "Send Reset Instructions"

3. **Check Your Email**
   - Check inbox (and spam/junk folder!)
   - Email should arrive within 1-2 minutes
   - Subject: "Reset Your Password" (or similar)

4. **Click the Link**
   - Should open your app
   - Should show password reset screen

---

## ❌ Common Mistakes

### 1. Using Regular Gmail Password
❌ **Wrong**: Using your Gmail login password  
✅ **Right**: Using a Gmail App Password (16 characters)

### 2. Wrong Port Number
❌ **Wrong**: Port 25, 465  
✅ **Right**: Port 587 (for TLS)

### 3. Including Spaces in Password
❌ **Wrong**: `abcd efgh ijkl mnop` (with spaces)  
✅ **Right**: `abcdefghijklmnop` (no spaces)

### 4. Not Verifying Sender Email
- SendGrid, Mailgun, and SES require sender verification
- Check your email for verification links

### 5. Testing Too Soon
- Wait 2-3 minutes after saving SMTP settings
- Changes need time to propagate

---

## 🎯 My Recommendation

**For Development/Testing:**
→ Use Supabase's built-in email (fastest, easiest)

**For Production/Launch:**
→ Use SendGrid or Resend (reliable, professional, free tier)

**Avoid for Production:**
→ Gmail (has daily sending limits, not designed for apps)

---

## 📸 Visual Guide

### Where to Find SMTP Settings in Supabase:

1. **Supabase Dashboard**
   ```
   [Your Project] 
   → Authentication (left sidebar)
   → Email Templates
   → Look for "Settings" or "SMTP Configuration" tab
   ```

2. **Look for these fields:**
   - "Enable Custom SMTP" toggle
   - SMTP Host
   - SMTP Port  
   - SMTP Username
   - SMTP Password
   - Sender Email
   - Sender Name

3. **Alternative Location:**
   ```
   Project Settings 
   → Auth
   → SMTP Settings
   ```

---

## 🆘 Still Not Working?

### Quick Diagnostics:

**Error: "Connection timeout" or 504**
- Wrong SMTP host or port
- Firewall blocking connection
→ Try disabling custom SMTP and using Supabase email

**Error: "Authentication failed"**
- Wrong username or password
- For Gmail: using regular password instead of App Password
→ Double-check credentials

**Error: "Sender not verified"**
- SendGrid/Mailgun require sender verification
→ Check your email for verification link

**No error, but email doesn't arrive:**
- Check spam/junk folder
- Wait 5 minutes (sometimes delayed)
- Verify sender email is verified in your SMTP provider

---

## ✅ Success Checklist

After configuration, verify:

- [ ] Forgot password sends email within 2 minutes
- [ ] Email arrives in inbox (not spam)
- [ ] Email link opens your app
- [ ] Can reset password successfully
- [ ] Email has correct sender name ("SEEK App")
- [ ] Email has correct sender address

---

## 🚀 Quick Start (TL;DR)

**Do this RIGHT NOW:**

1. Open Supabase Dashboard
2. Go to Authentication → Email Templates
3. Find "Custom SMTP" and **turn it OFF**
4. Click Save
5. Test forgot password
6. Done! ✅

Takes 60 seconds and emails will work immediately.

You can always set up custom SMTP later!
