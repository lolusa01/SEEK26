-- Simplified prayer calls table with only fields used by the Prayer screen
-- This is a minimal version - only includes fields actually displayed on screen
-- Run this in Supabase SQL Editor

-- Create simplified prayer_calls table
CREATE TABLE IF NOT EXISTS public.prayer_calls (
  id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
  title text NOT NULL,
  description text, -- Optional, for future use
  call_date date NOT NULL,

  -- Section assignment
  section text NOT NULL DEFAULT 'archive', -- 'archive' or 'dedicated'

  -- Archive information
  is_archived boolean NOT NULL DEFAULT false,
  audio_url text, -- URL to audio recording (REQUIRED for playback)
  video_url text, -- Optional video recording URL

  -- Metadata
  duration text, -- e.g., "45:30" (displayed on screen)
  topics text[], -- Array of topics (optional, for future use)

  -- Display control
  published boolean NOT NULL DEFAULT true,

  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,

  -- Ensure section is either 'archive' or 'dedicated'
  CONSTRAINT valid_section CHECK (section IN ('archive', 'dedicated'))
);

-- Enable RLS
ALTER TABLE public.prayer_calls ENABLE ROW LEVEL SECURITY;

-- Anyone can view published prayer calls
CREATE POLICY "Anyone can view published prayer calls"
ON public.prayer_calls FOR SELECT
TO public
USING (published = true);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_prayer_calls_date ON public.prayer_calls(call_date DESC);
CREATE INDEX IF NOT EXISTS idx_prayer_calls_section ON public.prayer_calls(section);
CREATE INDEX IF NOT EXISTS idx_prayer_calls_published ON public.prayer_calls(published);

-- Create a function to automatically set updated_at
CREATE OR REPLACE FUNCTION update_prayer_calls_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = timezone('utc'::text, now());
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_prayer_calls_updated_at
BEFORE UPDATE ON public.prayer_calls
FOR EACH ROW
EXECUTE FUNCTION update_prayer_calls_updated_at();

-- Example: Insert archived prayer calls (these appear in the grid)
INSERT INTO public.prayer_calls (
  title,
  call_date,
  section,
  is_archived,
  audio_url,
  video_url,
  duration,
  published
) VALUES
  (
    'Strength in Community',
    CURRENT_DATE - INTERVAL '0 days',
    'archive', -- Shows in Prayer Call Archive grid
    true,
    'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    'https://example.com/videos/day6.mp4', -- Optional video
    '15:32',
    true
  ),
  (
    'Living in Purpose',
    CURRENT_DATE - INTERVAL '1 day',
    'archive',
    true,
    'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    NULL, -- No video for this one
    '18:45',
    true
  ),
  (
    'Surrendering Control',
    CURRENT_DATE - INTERVAL '2 days',
    'archive',
    true,
    'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    NULL,
    '16:20',
    true
  ),
  (
    'Embracing Gratitude',
    CURRENT_DATE - INTERVAL '3 days',
    'archive',
    true,
    'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
    NULL,
    '20:15',
    true
  ),
  (
    'The Power of Stillness',
    CURRENT_DATE - INTERVAL '4 days',
    'archive',
    true,
    'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
    NULL,
    '14:50',
    true
  ),
  (
    'Begin with Faith',
    CURRENT_DATE - INTERVAL '5 days',
    'archive',
    true,
    'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3',
    NULL,
    '17:30',
    true
  );

-- Example: Insert dedicated prayers (these appear in the "Dedicated Prayers" section)
INSERT INTO public.prayer_calls (
  title,
  call_date,
  section,
  is_archived,
  audio_url,
  video_url,
  duration,
  published
) VALUES
  (
    'Prayer for Healing',
    CURRENT_DATE,
    'dedicated', -- Shows in Dedicated Prayers section
    true,
    'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3',
    'https://example.com/videos/healing.mp4', -- Optional video
    '8:45',
    true
  ),
  (
    'Prayer for Peace',
    CURRENT_DATE,
    'dedicated',
    true,
    'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3',
    NULL,
    '10:20',
    true
  ),
  (
    'Prayer for Reconciliation',
    CURRENT_DATE,
    'dedicated',
    true,
    'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3',
    'https://example.com/videos/reconciliation.mp4',
    '12:15',
    true
  );

COMMENT ON TABLE public.prayer_calls IS 'Prayer call recordings for SEEK community';
COMMENT ON COLUMN public.prayer_calls.section IS 'Section to display prayer: "archive" for Prayer Call Archive grid, "dedicated" for Dedicated Prayers section';
COMMENT ON COLUMN public.prayer_calls.is_archived IS 'True for past calls with recordings available';
COMMENT ON COLUMN public.prayer_calls.audio_url IS 'URL to audio recording - REQUIRED for playback';
COMMENT ON COLUMN public.prayer_calls.video_url IS 'Optional URL to video recording';
COMMENT ON COLUMN public.prayer_calls.duration IS 'Display format like "15:32" - shown on cards';
