/*
  # Add recording_url field to rooms table

  1. Changes
    - Add `recording_url` field to store the uploaded recording file path
    - Add `status` field to track room state (active, ended)
    - Update existing rooms to have 'active' status by default

  2. Security
    - No changes to existing RLS policies needed
*/

-- Add recording_url and status fields to rooms table
ALTER TABLE rooms 
ADD COLUMN IF NOT EXISTS recording_url text,
ADD COLUMN IF NOT EXISTS status text DEFAULT 'active';

-- Update existing rooms to have active status
UPDATE rooms SET status = 'active' WHERE status IS NULL;

-- Add check constraint for status values
ALTER TABLE rooms 
ADD CONSTRAINT rooms_status_check 
CHECK (status IN ('active', 'ended'));