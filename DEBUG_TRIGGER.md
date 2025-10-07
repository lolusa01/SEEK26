# Debug: Users Not Appearing in public.users Table

## Issue
Users are appearing in auth.users but NOT in public.users, which means the trigger isn't firing.

## Check if Trigger Exists

Run this in Supabase SQL Editor:

```sql
-- Check if trigger exists
SELECT * FROM pg_trigger WHERE tgname = 'on_auth_user_created';

-- Check if function exists
SELECT proname, prosrc FROM pg_proc WHERE proname = 'handle_new_user';

-- Check if there are any users in public.users
SELECT * FROM public.users;

-- Check auth.users to see what metadata is stored
SELECT id, email, raw_user_meta_data FROM auth.users LIMIT 5;
```

## Most Likely Issue

The trigger might not have been created because the `streaks` table needs to be created BEFORE the trigger function.

## Fixed SQL Order

Run this updated script that ensures proper order:
