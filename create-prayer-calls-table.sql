-- Create prayer calls table for storing call information and archives
-- Run this in Supabase SQL Editor

-- Create prayer_calls table
CREATE TABLE IF NOT EXISTS public.prayer_calls (
  id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
  title text NOT NULL,
  description text,
  call_date date NOT NULL,
  call_time time,
  
  -- Live call information
  zoom_url text,
  phone_number text,
  meeting_id text,
  passcode text,
  
  -- Archive information  
  is_archived boolean NOT NULL DEFAULT false,
  recording_url text, -- URL to recorded prayer call
  audio_url text, -- Audio-only version
  transcript_url text, -- Link to transcript if available
  notes text, -- Summary or notes from the call
  
  -- Metadata
  duration text, -- e.g., "45:30"
  participant_count integer,
  topics text[], -- Array of topics discussed
  
  -- Display control
  published boolean NOT NULL DEFAULT true,
  featured boolean NOT NULL DEFAULT false,
  
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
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
CREATE INDEX IF NOT EXISTS idx_prayer_calls_archived ON public.prayer_calls(is_archived);
CREATE INDEX IF NOT EXISTS idx_prayer_calls_featured ON public.prayer_calls(featured);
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

-- Insert current prayer call information
INSERT INTO public.prayer_calls (
  title, 
  description, 
  call_date, 
  call_time,
  zoom_url, 
  phone_number, 
  meeting_id,
  is_archived,
  published,
  featured
) VALUES (
  'Daily Prayer Call',
  'Join us for our daily community prayer call. A time to gather, share prayer requests, and seek God together.',
  CURRENT_DATE,
  '07:00:00', -- 7 AM (adjust to your timezone)
  'https://us02web.zoom.us/j/85159127697',
  '+13017158592',
  '85159127697',
  false,
  true,
  true
);

-- Example: Insert an archived prayer call
INSERT INTO public.prayer_calls (
  title,
  description,
  call_date,
  zoom_url,
  is_archived,
  recording_url,
  audio_url,
  duration,
  participant_count,
  topics,
  notes,
  published
) VALUES (
  'Week 1 Community Prayer',
  'Our first week gathering - powerful testimonies and prayer for breakthrough.',
  CURRENT_DATE - INTERVAL '7 days',
  'https://us02web.zoom.us/j/85159127697',
  true,
  'https://example.com/recordings/week1.mp4', -- Replace with actual URL
  'https://example.com/recordings/week1.mp3', -- Replace with actual URL
  '52:15',
  45,
  ARRAY['Healing', 'Breakthrough', 'Guidance', 'Gratitude'],
  'This week we focused on prayers for healing and breakthrough. Many shared powerful testimonies of God''s faithfulness during their fasting journey. Prayer highlights included intercession for healing, clarity in decision-making, and thanksgiving for God''s provision.',
  true
);

COMMENT ON TABLE public.prayer_calls IS 'Prayer call schedules and archived recordings for SEEK community';
COMMENT ON COLUMN public.prayer_calls.topics IS 'Array of prayer topics or themes covered in the call';
COMMENT ON COLUMN public.prayer_calls.is_archived IS 'True if this is a past call with recording available';
