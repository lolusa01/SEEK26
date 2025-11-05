-- Update resources table to support Downloads category and file storage
-- Run this in Supabase SQL Editor

-- 1. Add download_url column to resources table
ALTER TABLE public.resources
ADD COLUMN IF NOT EXISTS download_url text;

-- 2. Update the category check constraint to include 'Downloads'
ALTER TABLE public.resources
DROP CONSTRAINT IF EXISTS resources_category_check;

ALTER TABLE public.resources
ADD CONSTRAINT resources_category_check
CHECK (category IN ('Guide', 'Article', 'Media', 'Recipe', 'Downloads'));

-- 3. Add file_type column for Downloads (optional but recommended)
ALTER TABLE public.resources
ADD COLUMN IF NOT EXISTS file_type text;

-- 4. Add file_size column for Downloads (optional but recommended)
ALTER TABLE public.resources
ADD COLUMN IF NOT EXISTS file_size bigint;

-- 5. Create index for download_url
CREATE INDEX IF NOT EXISTS idx_resources_download_url
ON public.resources(download_url)
WHERE download_url IS NOT NULL;

-- 6. Add comment
COMMENT ON COLUMN public.resources.download_url IS 'URL to downloadable file (can be Supabase Storage URL or external URL)';
COMMENT ON COLUMN public.resources.file_type IS 'MIME type of downloadable file (e.g., image/jpeg, application/pdf)';
COMMENT ON COLUMN public.resources.file_size IS 'File size in bytes';

-- Example: Insert a sample downloadable resource
-- Uncomment and modify after setting up Supabase Storage

/*
INSERT INTO public.resources (
  resource_id,
  title,
  category,
  description,
  image_url,
  content,
  download_url,
  file_type,
  file_size,
  featured,
  display_order
) VALUES (
  '10',
  'Daily Prayer Wallpaper',
  'Downloads',
  'Beautiful wallpaper for your phone with daily prayer reminders.',
  'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=400&h=300&fit=crop',
  'Download this beautiful wallpaper to keep your daily prayers top of mind.\n\nThis high-resolution image features an inspiring landscape with scripture text overlay, perfect for your phone''s lock screen or home screen.\n\nTo use: Tap the download button below, save the image to your device, then set it as your wallpaper in your phone settings.',
  'https://your-project.supabase.co/storage/v1/object/public/downloads/prayer-wallpaper.jpg',
  'image/jpeg',
  1024000,
  true,
  10
);
*/
