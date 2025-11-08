-- ============================================
-- ADD FAST CONFIGURATION COLUMNS
-- ============================================
-- Run this script in your Supabase SQL Editor to add
-- fast configuration tracking to the fasts table

-- Add new columns to the fasts table
ALTER TABLE public.fasts 
ADD COLUMN IF NOT EXISTS journey_type text CHECK (journey_type IN ('walker', 'trekker', 'hiker', 'custom')),
ADD COLUMN IF NOT EXISTS has_completed_setup boolean NOT NULL DEFAULT false,
ADD COLUMN IF NOT EXISTS has_seen_welcome boolean NOT NULL DEFAULT false,
ADD COLUMN IF NOT EXISTS areas text[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS is_preset boolean NOT NULL DEFAULT false,
ADD COLUMN IF NOT EXISTS updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL;

-- Add is_action column to fasting_items table (for financial action items)
ALTER TABLE public.fasting_items
ADD COLUMN IF NOT EXISTS is_action boolean NOT NULL DEFAULT false;

-- Create an index for faster lookups
CREATE INDEX IF NOT EXISTS idx_fasts_user_id ON public.fasts(user_id);
CREATE INDEX IF NOT EXISTS idx_fasting_items_fast_id ON public.fasting_items(fast_id);

-- ============================================
-- VERIFICATION
-- ============================================

DO $$
DECLARE
  journey_type_exists BOOLEAN;
  has_completed_setup_exists BOOLEAN;
  areas_exists BOOLEAN;
BEGIN
  -- Check if columns exist
  SELECT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'fasts' AND column_name = 'journey_type'
  ) INTO journey_type_exists;
  
  SELECT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'fasts' AND column_name = 'has_completed_setup'
  ) INTO has_completed_setup_exists;
  
  SELECT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'fasts' AND column_name = 'areas'
  ) INTO areas_exists;
  
  RAISE NOTICE '========================================';
  RAISE NOTICE '✅ Fast configuration columns migration complete!';
  RAISE NOTICE '========================================';
  RAISE NOTICE 'journey_type column: %', CASE WHEN journey_type_exists THEN 'EXISTS ✓' ELSE 'MISSING ✗' END;
  RAISE NOTICE 'has_completed_setup column: %', CASE WHEN has_completed_setup_exists THEN 'EXISTS ✓' ELSE 'MISSING ✗' END;
  RAISE NOTICE 'areas column: %', CASE WHEN areas_exists THEN 'EXISTS ✓' ELSE 'MISSING ✗' END;
  RAISE NOTICE '========================================';
END $$;
