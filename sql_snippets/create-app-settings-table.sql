-- ============================================
-- APP SETTINGS TABLE
-- ============================================
-- This table stores app-wide configuration like welcome video URL
-- that can be updated without deploying new code

-- Drop existing table if it exists
DROP TABLE IF EXISTS public.app_settings;

-- Create app_settings table
CREATE TABLE public.app_settings (
  id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
  setting_key text UNIQUE NOT NULL,
  setting_value text NOT NULL,
  description text,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS (only admins can modify, everyone can read)
ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;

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

-- Insert default welcome video URL
-- You can update this URL anytime by running:
-- UPDATE app_settings SET setting_value = 'your-new-video-url' WHERE setting_key = 'welcome_video_url';
INSERT INTO public.app_settings (setting_key, setting_value, description)
VALUES (
  'welcome_video_url',
  'https://www.youtube.com/embed/dQw4w9WgXcQ',
  'URL for the welcome video shown to first-time users after registration'
)
ON CONFLICT (setting_key) DO UPDATE
SET setting_value = EXCLUDED.setting_value,
    updated_at = timezone('utc'::text, now());

-- Example: To update the video URL later, run:
-- UPDATE public.app_settings
-- SET setting_value = 'https://vimeo.com/your-video-id',
--     updated_at = NOW()
-- WHERE setting_key = 'welcome_video_url';
