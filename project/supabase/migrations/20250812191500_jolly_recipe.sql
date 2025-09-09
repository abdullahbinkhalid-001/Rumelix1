/*
  # Add Room Recordings Table

  1. New Tables
    - `room_recordings`
      - `id` (uuid, primary key)
      - `room_id` (uuid, foreign key to rooms)
      - `room_name` (text)
      - `file_name` (text)
      - `file_url` (text)
      - `duration_seconds` (integer)
      - `file_size_bytes` (bigint)
      - `recorded_at` (timestamp)
      - `created_at` (timestamp)

  2. Storage
    - Create `room-recordings` bucket for audio files

  3. Security
    - Enable RLS on `room_recordings` table
    - Add policies for room creators to manage recordings
*/

-- Create room_recordings table
CREATE TABLE IF NOT EXISTS room_recordings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id uuid REFERENCES rooms(id) ON DELETE CASCADE,
  room_name text NOT NULL,
  file_name text NOT NULL,
  file_url text NOT NULL,
  duration_seconds integer DEFAULT 0,
  file_size_bytes bigint DEFAULT 0,
  recorded_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE room_recordings ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Room creators can view their recordings"
  ON room_recordings
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM rooms 
      WHERE rooms.id = room_recordings.room_id 
      AND rooms.created_by = (
        SELECT username FROM users WHERE id = auth.uid()
      )
    )
  );

CREATE POLICY "Room creators can insert recordings"
  ON room_recordings
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM rooms 
      WHERE rooms.id = room_recordings.room_id 
      AND rooms.created_by = (
        SELECT username FROM users WHERE id = auth.uid()
      )
    )
  );

CREATE POLICY "Room creators can delete their recordings"
  ON room_recordings
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM rooms 
      WHERE rooms.id = room_recordings.room_id 
      AND rooms.created_by = (
        SELECT username FROM users WHERE id = auth.uid()
      )
    )
  );

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_room_recordings_room_id ON room_recordings(room_id);
CREATE INDEX IF NOT EXISTS idx_room_recordings_recorded_at ON room_recordings(recorded_at DESC);

-- Create storage bucket for room recordings (run this in Supabase dashboard)
-- INSERT INTO storage.buckets (id, name, public) VALUES ('room-recordings', 'room-recordings', true);