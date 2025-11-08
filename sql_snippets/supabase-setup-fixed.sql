-- ============================================
-- SEEK APP - SUPABASE DATABASE SETUP (FIXED)
-- ============================================
-- Run this entire script in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- STEP 1: DROP OLD TRIGGER (if exists)
-- ============================================

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();

-- ============================================
-- STEP 2: CREATE ALL TABLES FIRST
-- ============================================

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view their own profile" ON public.users;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.users;
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.users;
DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON public.users;
DROP POLICY IF EXISTS "Enable insert for service role" ON public.users;

-- USERS TABLE
CREATE TABLE IF NOT EXISTS public.users (
  id uuid REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  email text UNIQUE NOT NULL,
  first_name text,
  last_name text,
  profile_image_url text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- More permissive policy for inserts (allows service role and authenticated)
CREATE POLICY "Enable insert for service role"
  ON public.users FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Users can view their own profile"
  ON public.users FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON public.users FOR UPDATE
  USING (auth.uid() = id);

-- STREAKS TABLE
DROP POLICY IF EXISTS "Users can view their own streaks" ON public.streaks;
DROP POLICY IF EXISTS "Users can update their own streaks" ON public.streaks;
DROP POLICY IF EXISTS "Users can insert their own streaks" ON public.streaks;
DROP POLICY IF EXISTS "Enable insert for service role" ON public.streaks;

CREATE TABLE IF NOT EXISTS public.streaks (
  id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id uuid REFERENCES public.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
  current_streak integer NOT NULL DEFAULT 0,
  longest_streak integer NOT NULL DEFAULT 0,
  last_login_date date NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.streaks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Enable insert for service role"
  ON public.streaks FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Users can view their own streaks"
  ON public.streaks FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own streaks"
  ON public.streaks FOR UPDATE
  USING (auth.uid() = user_id);

-- LOGIN DATES TABLE
DROP POLICY IF EXISTS "Users can view their own login dates" ON public.login_dates;
DROP POLICY IF EXISTS "Users can insert their own login dates" ON public.login_dates;

CREATE TABLE IF NOT EXISTS public.login_dates (
  id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id uuid REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  login_date date NOT NULL,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(user_id, login_date)
);

ALTER TABLE public.login_dates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own login dates"
  ON public.login_dates FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own login dates"
  ON public.login_dates FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- FASTS TABLE
DROP POLICY IF EXISTS "Users can view their own fasts" ON public.fasts;
DROP POLICY IF EXISTS "Users can insert their own fasts" ON public.fasts;
DROP POLICY IF EXISTS "Users can update their own fasts" ON public.fasts;

CREATE TABLE IF NOT EXISTS public.fasts (
  id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id uuid REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  start_date date NOT NULL,
  duration integer NOT NULL DEFAULT 30,
  current_week integer NOT NULL DEFAULT 1,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.fasts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own fasts"
  ON public.fasts FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own fasts"
  ON public.fasts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own fasts"
  ON public.fasts FOR UPDATE
  USING (auth.uid() = user_id);

-- FASTING ITEMS TABLE
DROP POLICY IF EXISTS "Users can view their own fasting items" ON public.fasting_items;
DROP POLICY IF EXISTS "Users can insert their own fasting items" ON public.fasting_items;
DROP POLICY IF EXISTS "Users can update their own fasting items" ON public.fasting_items;
DROP POLICY IF EXISTS "Users can delete their own fasting items" ON public.fasting_items;

CREATE TABLE IF NOT EXISTS public.fasting_items (
  id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id uuid REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  fast_id uuid REFERENCES public.fasts(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  category text NOT NULL CHECK (category IN ('Food', 'Finances', 'Focus')),
  week integer NOT NULL,
  icon text NOT NULL,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.fasting_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own fasting items"
  ON public.fasting_items FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own fasting items"
  ON public.fasting_items FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own fasting items"
  ON public.fasting_items FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own fasting items"
  ON public.fasting_items FOR DELETE
  USING (auth.uid() = user_id);

-- JOURNAL ENTRIES TABLE
DROP POLICY IF EXISTS "Users can view their own journal entries" ON public.journal_entries;
DROP POLICY IF EXISTS "Users can insert their own journal entries" ON public.journal_entries;
DROP POLICY IF EXISTS "Users can update their own journal entries" ON public.journal_entries;
DROP POLICY IF EXISTS "Users can delete their own journal entries" ON public.journal_entries;

CREATE TABLE IF NOT EXISTS public.journal_entries (
  id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id uuid REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  devotional_day integer,
  title text,
  content text NOT NULL,
  is_general boolean NOT NULL DEFAULT false,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.journal_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own journal entries"
  ON public.journal_entries FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own journal entries"
  ON public.journal_entries FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own journal entries"
  ON public.journal_entries FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own journal entries"
  ON public.journal_entries FOR DELETE
  USING (auth.uid() = user_id);

-- SAVED RESOURCES TABLE
DROP POLICY IF EXISTS "Users can view their own saved resources" ON public.saved_resources;
DROP POLICY IF EXISTS "Users can insert their own saved resources" ON public.saved_resources;
DROP POLICY IF EXISTS "Users can delete their own saved resources" ON public.saved_resources;

CREATE TABLE IF NOT EXISTS public.saved_resources (
  id text NOT NULL,
  user_id uuid REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  category text NOT NULL CHECK (category IN ('Guide', 'Article', 'Media', 'Recipe')),
  description text NOT NULL,
  image_url text NOT NULL,
  saved_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  PRIMARY KEY (id, user_id)
);

ALTER TABLE public.saved_resources ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own saved resources"
  ON public.saved_resources FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own saved resources"
  ON public.saved_resources FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own saved resources"
  ON public.saved_resources FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================
-- STEP 3: CREATE TRIGGER FUNCTION
-- ============================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER 
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
BEGIN
  -- Insert into users table
  INSERT INTO public.users (id, email, first_name, last_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(
      NEW.raw_user_meta_data->>'first_name',
      NULLIF(SPLIT_PART(COALESCE(NEW.raw_user_meta_data->>'full_name', ''), ' ', 1), ''),
      'Friend'
    ),
    COALESCE(NEW.raw_user_meta_data->>'last_name', '')
  );
  
  -- Insert into streaks table
  INSERT INTO public.streaks (user_id, current_streak, longest_streak, last_login_date)
  VALUES (
    NEW.id,
    0,
    0,
    CURRENT_DATE
  );
  
  RETURN NEW;
EXCEPTION
  WHEN others THEN
    -- Log the error but don't fail the auth
    RAISE WARNING 'Error in handle_new_user: %', SQLERRM;
    RETURN NEW;
END;
$$;

-- ============================================
-- STEP 4: CREATE TRIGGER
-- ============================================

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ============================================
-- STEP 5: BACKFILL EXISTING USERS
-- ============================================

-- Create profiles for any existing auth users that don't have profiles
INSERT INTO public.users (id, email, first_name, last_name)
SELECT 
  au.id,
  au.email,
  COALESCE(
    au.raw_user_meta_data->>'first_name',
    NULLIF(SPLIT_PART(COALESCE(au.raw_user_meta_data->>'full_name', ''), ' ', 1), ''),
    'Friend'
  ),
  COALESCE(au.raw_user_meta_data->>'last_name', '')
FROM auth.users au
LEFT JOIN public.users pu ON au.id = pu.id
WHERE pu.id IS NULL;

-- Create streaks for users who don't have them
INSERT INTO public.streaks (user_id, current_streak, longest_streak, last_login_date)
SELECT 
  pu.id,
  0,
  0,
  CURRENT_DATE
FROM public.users pu
LEFT JOIN public.streaks s ON pu.id = s.user_id
WHERE s.user_id IS NULL;

-- ============================================
-- VERIFICATION
-- ============================================

DO $$
DECLARE
  trigger_count INTEGER;
  user_count INTEGER;
  auth_count INTEGER;
BEGIN
  -- Check trigger exists
  SELECT COUNT(*) INTO trigger_count
  FROM pg_trigger
  WHERE tgname = 'on_auth_user_created';
  
  -- Count users
  SELECT COUNT(*) INTO user_count FROM public.users;
  SELECT COUNT(*) INTO auth_count FROM auth.users;
  
  RAISE NOTICE '========================================';
  RAISE NOTICE '✅ Database setup complete!';
  RAISE NOTICE '========================================';
  RAISE NOTICE 'Trigger installed: %', CASE WHEN trigger_count > 0 THEN 'YES ✓' ELSE 'NO ✗' END;
  RAISE NOTICE 'Auth users: %', auth_count;
  RAISE NOTICE 'Profile users: %', user_count;
  RAISE NOTICE '========================================';
  
  IF user_count < auth_count THEN
    RAISE NOTICE '⚠️  Some users missing profiles. Run backfill again.';
  ELSE
    RAISE NOTICE '✓ All users have profiles!';
  END IF;
END $$;
