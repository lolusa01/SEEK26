-- ============================================
-- ADD WELCOME VIDEO SUPPORT
-- ============================================
-- This migration adds support for welcome video functionality
-- Run this script in your Supabase SQL Editor

-- Step 1: Add has_seen_welcome_video column to fasts table
ALTER TABLE public.fasts
ADD COLUMN IF NOT EXISTS has_seen_welcome_video boolean DEFAULT false;

-- Step 2: Create index for better query performance
CREATE INDEX IF NOT EXISTS idx_fasts_has_seen_welcome_video
ON public.fasts(user_id, has_seen_welcome_video);

-- Step 3: Create app_settings table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.app_settings (
  id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
  setting_key text UNIQUE NOT NULL,
  setting_value text NOT NULL,
  description text,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Step 4: Enable RLS on app_settings
ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;

-- Step 5: Drop existing policies if they exist
DROP POLICY IF EXISTS "Anyone can view app settings" ON public.app_settings;
DROP POLICY IF EXISTS "Only service role can modify settings" ON public.app_settings;

-- Step 6: Create RLS policies
-- Allow all authenticated users to read settings
CREATE POLICY "Anyone can view app settings"
  ON public.app_settings FOR SELECT
  TO authenticated
  USING (true);

-- Only service role can insert/update settings (admin only)
CREATE POLICY "Only service role can modify settings"
  ON public.app_settings FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Step 7: Insert or update the welcome video URL setting
INSERT INTO public.app_settings (setting_key, setting_value, description)
VALUES (
  'welcome_video_url',
  'https://www.youtube.com/embed/dQw4w9WgXcQ',
  'URL for the welcome video shown to first-time users after registration. Update this value to change the video.'
)
ON CONFLICT (setting_key) DO UPDATE
SET setting_value = EXCLUDED.setting_value,
    description = EXCLUDED.description,
    updated_at = timezone('utc'::text, now());

-- ============================================
-- VERIFICATION
-- ============================================
-- Check if the column was added successfully
SELECT column_name, data_type, column_default
FROM information_schema.columns
WHERE table_name = 'fasts' AND column_name = 'has_seen_welcome_video';

-- Check if app_settings table exists
SELECT table_name FROM information_schema.tables
WHERE table_name = 'app_settings';

-- View the welcome video URL setting
SELECT * FROM public.app_settings WHERE setting_key = 'welcome_video_url';

-- ============================================
-- HOW TO UPDATE THE VIDEO URL LATER
-- ============================================
-- To change the welcome video URL in the future, run:
--
-- UPDATE public.app_settings
-- SET setting_value = 'https://your-new-video-url.com',
--     updated_at = NOW()
-- WHERE setting_key = 'welcome_video_url';
--
-- Supported video platforms:
-- - YouTube: https://www.youtube.com/embed/VIDEO_ID
-- - Vimeo: https://player.vimeo.com/video/VIDEO_ID
-- - Any embeddable video URL
