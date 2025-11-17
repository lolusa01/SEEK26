-- Migration: Add demographic information fields to users table
-- Date: November 17, 2025
-- Description: Add fields for mobile number, SMS consent, country, state/province, gender, and age group

-- Add new columns to users table
ALTER TABLE users
ADD COLUMN IF NOT EXISTS mobile_number VARCHAR(20),
ADD COLUMN IF NOT EXISTS sms_consent BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS country VARCHAR(10),
ADD COLUMN IF NOT EXISTS state_province VARCHAR(10),
ADD COLUMN IF NOT EXISTS gender VARCHAR(50),
ADD COLUMN IF NOT EXISTS age_group VARCHAR(20);

-- Add comments to document the columns
COMMENT ON COLUMN users.mobile_number IS 'User mobile/phone number for SMS notifications';
COMMENT ON COLUMN users.sms_consent IS 'User consent to receive SMS updates about ASBC SEEK events';
COMMENT ON COLUMN users.country IS 'Country code (e.g., US, CA, GB, AU, NZ, IE, ZA)';
COMMENT ON COLUMN users.state_province IS 'State or province code based on country';
COMMENT ON COLUMN users.gender IS 'User gender (Female, Male, Non-Binary, Prefer Not to Say)';
COMMENT ON COLUMN users.age_group IS 'User age group (18-35, 35-50, 51+)';

-- Create indexes for commonly queried fields
CREATE INDEX IF NOT EXISTS idx_users_country ON users(country);
CREATE INDEX IF NOT EXISTS idx_users_state_province ON users(state_province);
CREATE INDEX IF NOT EXISTS idx_users_gender ON users(gender);
CREATE INDEX IF NOT EXISTS idx_users_age_group ON users(age_group);
CREATE INDEX IF NOT EXISTS idx_users_sms_consent ON users(sms_consent) WHERE sms_consent = true;
