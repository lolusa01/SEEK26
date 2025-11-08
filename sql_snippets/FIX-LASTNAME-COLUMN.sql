-- ============================================
-- FIX: Add last_name and profile_image_url columns to users table
-- ============================================
-- This script is safe to run multiple times
-- Run this in your Supabase SQL Editor

-- Add last_name column if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'users' 
    AND column_name = 'last_name'
  ) THEN
    ALTER TABLE public.users ADD COLUMN last_name text;
    RAISE NOTICE 'Added last_name column to users table';
  ELSE
    RAISE NOTICE 'last_name column already exists';
  END IF;
END $$;

-- Add profile_image_url column if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'users' 
    AND column_name = 'profile_image_url'
  ) THEN
    ALTER TABLE public.users ADD COLUMN profile_image_url text;
    RAISE NOTICE 'Added profile_image_url column to users table';
  ELSE
    RAISE NOTICE 'profile_image_url column already exists';
  END IF;
END $$;

-- Verify the columns exist
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_schema = 'public' 
  AND table_name = 'users'
ORDER BY ordinal_position;
