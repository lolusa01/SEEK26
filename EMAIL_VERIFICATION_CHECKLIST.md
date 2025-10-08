# Email Verification Not Working - Supabase Built-In Email

## You're Using Supabase Built-In Email But Still Not Receiving Emails?

Here's what to check:

---

## ✅ Critical Checklist

### 1. Check Email Confirmation Settings in Supabase

**Location:** Supabase Dashboard → Authentication → Settings

**What to check:**
- [ ] **"Enable email confirmations"** is turned **ON**
- [ ] **"Confirm email"** is checked
- [ ] **"Email confirmation required"** is enabled

**How to fix:**
1. Go to https://supabase.com/dashboard
2. Select your SEEK project
3. Click **Authentication** in left sidebar
4. Click **Settings** or **Providers** tab
5. Scroll to **Email Auth** section
6. Make sure these are **enabled**:
   - ☑️ Enable email confirmations
   - ☑️ Confirm email
   - ☑️ Secure email change
7. Click **Save**

---

### 2. Verify Email Template is Active

**Location:** Supabase Dashboard → Authentication → Email Templates

**What to check:**
- [ ] **"Confirm signup"** template exists
- [ ] Template is not disabled
- [ ] Contains `{{ .ConfirmationURL }}` variable

**How to fix:**
1. Go to **Authentication** → **Email Templates**
2. Click **"Confirm signup"** template
3. Make sure it's not disabled
4. Verify it contains:
   ```
   <a href="{{ .ConfirmationURL }}">Confirm your email</a>
   ```
5. Click **Save**

---

### 3. Check URL Configuration

**Location:** Supabase Dashboard → Authentication → URL Configuration

**What to check:**
- [ ] **Site URL** is set
- [ ] **Redirect URLs** includes your app scheme

**How to fix:**
1. Go to **Authentication** → **URL Configuration**
2. Set **Site URL** to: `https://yourdomain.com` or `http://localhost:3000`
3. Add **Redirect URLs**:
   ```
   seekapp://auth/callback
   seekapp://*
   http://localhost:3000/*
   ```
4. Click **Save**

---

### 4. Check Rate Limits

Supabase has email rate limits to prevent abuse:

**Free Tier Limits:**
- Max 3-4 emails per hour per email address
- If you've been testing, you might have hit the limit

**How to fix:**
1. Wait 1-2 hours before testing again
2. Use a different email address for testing
3. Check Supabase logs for rate limit errors

---

### 5. Verify Email Provider Status

**Location:** Supabase Dashboard → Project Settings → Auth

**What to check:**
- [ ] Email provider shows as **"Active"** or **"Enabled"**
- [ ] No error messages
- [ ] SMTP is **NOT** configured (you're using built-in)

**How to verify:**
1. Go to **Project Settings** → **Auth**
2. Scroll to **SMTP Settings**
3. Make sure **"Enable Custom SMTP"** is **OFF**
4. Status should show: "Using Supabase Email Service"

---

### 6. Check Your Email

Sometimes the issue is on the receiving end:

- [ ] **Check spam/junk folder** (most common!)
- [ ] **Check promotions tab** (Gmail)
- [ ] **Check blocked senders** (email client settings)
- [ ] **Wait 5-10 minutes** (emails can be delayed)
- [ ] **Try a different email provider** (Gmail, Outlook, Yahoo)

---

### 7. Test with Supabase Dashboard

You can manually trigger a verification email:

1. Go to **Authentication** → **Users**
2. Find your unverified user
3. Click the **⋮** menu (three dots)
4. Click **"Send verification email"** or **"Resend confirmation"**
5. Check if email arrives

---

### 8. Check Supabase Logs

**Location:** Supabase Dashboard → Logs → Auth Logs

**What to look for:**
```
- "Email sent successfully"
- "Confirmation email sent to: your-email@example.com"
- OR errors like:
  - "Rate limit exceeded"
  - "Email delivery failed"
  - "Invalid email address"
```

**How to check:**
1. Go to **Logs** in left sidebar
2. Select **Auth Logs**
3. Filter by your email or "signup" events
4. Look for email-related messages
5. Check for any errors

---

## 🔧 Fix Applied in Code

I've just updated the signup function to include the proper redirect URL:

**File:** `src/api/auth-service.ts`

**Change:**
```typescript
// BEFORE (missing emailRedirectTo)
const { data, error } = await supabase.auth.signUp({
  email,
  password,
  options: {
    data: { first_name: firstName, last_name: lastName },
  },
});

// AFTER (with emailRedirectTo)
const { data, error } = await supabase.auth.signUp({
  email,
  password,
  options: {
    data: { first_name: firstName, last_name: lastName },
    emailRedirectTo: "seekapp://auth/callback",
  },
});
```

This ensures the verification link redirects back to your app.

---

## 🧪 How to Test

### Method 1: Create New Account

1. Use a **fresh email address** you haven't used before
2. Register a new account in the app
3. Wait 2-5 minutes
4. Check your inbox (and spam!)
5. Look for email from: `noreply@supabase.io` or your project name

### Method 2: Check Dashboard

1. Supabase Dashboard → **Authentication** → **Users**
2. Find your user
3. Look at **"Email Confirmed"** column
4. If it says `false`, email wasn't received or clicked
5. Try manual verification (see below)

---

## 🆘 Still Not Working? Manual Workarounds

### Option 1: Manually Verify User

1. Supabase Dashboard → **Authentication** → **Users**
2. Click on your user
3. Find **"Email Confirmed"** or **"Email Verified"** field
4. Change from `false` to `true`
5. Click **Save**
6. User can now log in without email verification!

### Option 2: Disable Email Confirmation (Dev Only)

**⚠️ Only for development/testing!**

1. Supabase Dashboard → **Authentication** → **Settings**
2. Find **"Enable email confirmations"**
3. Turn it **OFF**
4. Click **Save**
5. New signups won't require email verification

**Remember:** Turn this back ON before production!

### Option 3: Use Magic Link Instead

Magic links don't require password and send email immediately:

1. Supabase Dashboard → **Authentication** → **Providers**
2. Enable **"Email (Magic Link)"**
3. In your app, add a "Login with Magic Link" option
4. User enters email → receives link → clicks → logged in

---

## 📊 Common Scenarios & Solutions

| Scenario | Most Likely Cause | Solution |
|----------|------------------|----------|
| No email at all | Email confirmations disabled | Enable in Auth → Settings |
| Email in spam | Supabase sender not trusted | Check spam, whitelist `noreply@supabase.io` |
| Email after 10+ min | Rate limiting or queuing | Normal, wait longer or try different email |
| "User already exists" | Email taken, not verified | Manually verify in dashboard |
| Link doesn't work | Wrong redirect URL | Check URL configuration |
| Link opens browser | Deep linking not working | Check `app.json` scheme config |

---

## 🎯 Expected Email Format

You should receive an email that looks like:

**Subject:** "Confirm Your Email - [Your App Name]"

**From:** `noreply@supabase.io` or your custom domain

**Body:**
```
Hi there,

Please confirm your email address by clicking the link below:

[Confirm Email Button]

Or copy this link:
https://[your-project].supabase.co/auth/v1/verify?token=...&type=signup&redirect_to=seekapp://auth/callback

This link expires in 24 hours.
```

---

## 🔍 Debug Checklist

Go through this in order:

1. ✅ Updated code with `emailRedirectTo` (just done)
2. ✅ Email confirmations enabled in Supabase
3. ✅ Email template is active
4. ✅ Redirect URLs configured
5. ✅ Using different email (not rate limited)
6. ✅ Checked spam folder
7. ✅ Waited 5+ minutes
8. ✅ Checked Supabase auth logs for errors
9. ✅ Tried manual verification as workaround

---

## 💡 Pro Tips

### For Development:
- **Disable email confirmation** temporarily to speed up testing
- Use **+aliases** for testing: `youremail+test1@gmail.com`, `youremail+test2@gmail.com`
- Manually verify users in dashboard

### For Production:
- **Keep email confirmation ON** for security
- Set up **custom domain** for professional emails
- Monitor **auth logs** regularly
- Consider **magic links** as alternative

---

## 📞 Next Steps

**If you've checked everything above and still no email:**

1. **Check Supabase Status Page**
   - Go to https://status.supabase.com
   - Look for email service issues

2. **Check Supabase Auth Logs**
   - Look for specific error messages
   - Share the error logs if you need help

3. **Contact Supabase Support**
   - Dashboard → Help/Support
   - Mention: "Built-in email service not sending signup confirmations"
   - Provide: Project ID, test email, timestamp

4. **Temporary Workaround**
   - Manually verify users in dashboard
   - Or disable email confirmation for now
   - Or use OAuth (Google login) which doesn't need email verification

---

## ✅ Success Indicators

You'll know it's working when:

✅ Email arrives within 1-5 minutes  
✅ Email is from `noreply@supabase.io`  
✅ Click link redirects to your app  
✅ User is automatically verified  
✅ User can log in immediately  
✅ Dashboard shows "Email Confirmed: true"  

---

## 🚀 Quick Test Script

Try this sequence:

1. Create account with email: `test+1@yourdomain.com`
2. Wait exactly 5 minutes
3. Check all email folders (inbox, spam, promotions)
4. Check Supabase Dashboard → Users → Email Confirmed status
5. Check Supabase → Logs → Auth Logs for email send confirmation
6. If still nothing, manually verify and move forward

Your authentication flow will work - email verification is just one option!
