-- Add last_name column to users table if it doesn't exist
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS last_name text;

-- This migration is safe to run multiple times
-- It will only add the column if it doesn't already exist
