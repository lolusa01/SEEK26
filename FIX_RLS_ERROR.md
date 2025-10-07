# Fix for RLS Error (42501)

## Problem
You're seeing this error when trying to register:
```
Error creating user profile: {"code":"42501","details":null,"hint":null,"message":"new row violates row-level security policy for table \"users\""}
```

## Solution

The issue is that your database needs to be updated with a **database trigger** that automatically creates user profiles when someone signs up. This is the recommended Supabase approach.

### Steps to Fix:

1. **Go to your Supabase Dashboard**
   - Open https://supabase.com/dashboard
   - Select your project

2. **Open the SQL Editor**
   - Click on "SQL Editor" in the left sidebar
   - Click "New Query"

3. **Run the Updated Setup Script**
   - Copy the ENTIRE contents of `supabase-setup.sql`
   - Paste it into the SQL Editor
   - Click "Run" or press Cmd/Ctrl + Enter

4. **Verify the Fix**
   - Look for the success message: "✅ Database setup complete!"
   - You should see that the trigger `on_auth_user_created` was created

5. **Test Registration**
   - Close and restart your app
   - Try registering a new user
   - It should work now!

## What Changed?

### Before:
- Your app tried to manually create user profiles after signup
- RLS policies were blocking this because of timing issues

### After:
- A database trigger (`handle_new_user()`) automatically creates the profile
- This happens at the database level, so RLS timing issues are avoided
- The trigger also automatically creates the streak data

### Key Changes in Files:

1. **supabase-setup.sql** - Added automatic trigger
2. **auth-service.ts** - Removed manual profile creation (trigger handles it)

## Troubleshooting

If you still see errors after running the script:

1. **Make sure the trigger exists:**
   Run this query in SQL Editor:
   ```sql
   SELECT * FROM pg_trigger WHERE tgname = 'on_auth_user_created';
   ```

2. **Check RLS policies:**
   ```sql
   SELECT * FROM pg_policies WHERE schemaname = 'public';
   ```

3. **Test the trigger manually:**
   Try registering a new user and then check:
   ```sql
   SELECT * FROM public.users ORDER BY created_at DESC LIMIT 5;
   ```

## Need More Help?

The error should be completely resolved after running the updated SQL script. The app now relies on database triggers instead of client-side inserts, which is more reliable and secure.
