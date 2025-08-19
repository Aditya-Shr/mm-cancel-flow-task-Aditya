-- Migration: 20240818184000_add_cancellation_fields.sql
-- Add additional fields to cancellations table for storing survey data

-- Add new columns to cancellations table
ALTER TABLE cancellations 
ADD COLUMN IF NOT EXISTS job_survey_data JSONB,
ADD COLUMN IF NOT EXISTS usage_survey_data JSONB,
ADD COLUMN IF NOT EXISTS reason_data JSONB,
ADD COLUMN IF NOT EXISTS flow_type TEXT CHECK (flow_type IN ('job-found', 'still-looking'));

-- Update existing records to have a default flow_type
UPDATE cancellations SET flow_type = 'still-looking' WHERE flow_type IS NULL;
