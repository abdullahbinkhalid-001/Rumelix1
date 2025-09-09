/*
  # Initial Schema for Rumelix Voice Platform

  1. New Tables
    - `users`
      - `id` (uuid, primary key, references auth.users)
      - `username` (text, unique)
      - `email` (text, unique)
      - `bio` (text)
      - `voice_bio` (text, URL to voice bio file)
      - `avatar_url` (text, URL to avatar image)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `rooms`
      - `id` (uuid, primary key)
      - `name` (text)
      - `description` (text)
      - `created_by` (text, references users.username)
      - `is_private` (boolean)
      - `max_participants` (integer)
      - `is_scheduled` (boolean)
      - `scheduled_for` (timestamp)
      - `is_recording` (boolean)
      - `started_at` (timestamp)
      - `ended_at` (timestamp)
      - `recording_started_at` (timestamp)
      - `participant_count` (integer)
      - `current_speaker` (text)
      - `duration` (integer, in minutes)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `participants`
      - `id` (uuid, primary key)
      - `room_id` (uuid, references rooms)
      - `user_id` (uuid, references users)
      - `role` (text, 'speaker' or 'listener')
      - `is_muted` (boolean)
      - `is_speaking` (boolean)
      - `is_requesting_to_speak` (boolean)
      - `is_moderator` (boolean)
      - `is_host` (boolean)
      - `speaker_requested_at` (timestamp)
      - `joined_at` (timestamp)
      - `created_at` (timestamp)
    
    - `join_requests`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references users)
      - `username` (text)
      - `room_id` (uuid, references rooms)
      - `room_name` (text)
      - `status` (text, 'pending', 'approved', 'denied')
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `speaker_requests`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references users)
      - `username` (text)
      - `room_id` (uuid, references rooms)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users
    - Secure access based on user roles and ownership
*/

-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username text UNIQUE NOT NULL,
  email text UNIQUE NOT NULL,
  bio text DEFAULT '',
  voice_bio text DEFAULT '',
  avatar_url text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create rooms table
CREATE TABLE IF NOT EXISTS rooms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text DEFAULT '',
  created_by text NOT NULL,
  is_private boolean DEFAULT false,
  max_participants integer DEFAULT 50,
  is_scheduled boolean DEFAULT false,
  scheduled_for timestamptz,
  is_recording boolean DEFAULT false,
  started_at timestamptz,
  ended_at timestamptz,
  recording_started_at timestamptz,
  participant_count integer DEFAULT 0,
  current_speaker text,
  duration integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create participants table
CREATE TABLE IF NOT EXISTS participants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id uuid REFERENCES rooms(id) ON DELETE CASCADE,
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('speaker', 'listener')),
  is_muted boolean DEFAULT false,
  is_speaking boolean DEFAULT false,
  is_requesting_to_speak boolean DEFAULT false,
  is_moderator boolean DEFAULT false,
  is_host boolean DEFAULT false,
  speaker_requested_at timestamptz,
  joined_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now(),
  UNIQUE(room_id, user_id)
);

-- Create join_requests table
CREATE TABLE IF NOT EXISTS join_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  username text NOT NULL,
  room_id uuid REFERENCES rooms(id) ON DELETE CASCADE,
  room_name text NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'denied')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create speaker_requests table
CREATE TABLE IF NOT EXISTS speaker_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  username text NOT NULL,
  room_id uuid REFERENCES rooms(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, room_id)
);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE join_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE speaker_requests ENABLE ROW LEVEL SECURITY;

-- Users policies
CREATE POLICY "Users can read own profile"
  ON users
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON users
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON users
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Rooms policies
CREATE POLICY "Anyone can read public rooms"
  ON rooms
  FOR SELECT
  TO authenticated
  USING (NOT is_private OR created_by = (SELECT username FROM users WHERE id = auth.uid()));

CREATE POLICY "Authenticated users can create rooms"
  ON rooms
  FOR INSERT
  TO authenticated
  WITH CHECK (created_by = (SELECT username FROM users WHERE id = auth.uid()));

CREATE POLICY "Room creators can update their rooms"
  ON rooms
  FOR UPDATE
  TO authenticated
  USING (created_by = (SELECT username FROM users WHERE id = auth.uid()));

CREATE POLICY "Room creators can delete their rooms"
  ON rooms
  FOR DELETE
  TO authenticated
  USING (created_by = (SELECT username FROM users WHERE id = auth.uid()));

-- Participants policies
CREATE POLICY "Anyone can read participants"
  ON participants
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can join rooms"
  ON participants
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own participation"
  ON participants
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid() OR is_host = true);

CREATE POLICY "Users can leave rooms"
  ON participants
  FOR DELETE
  TO authenticated
  USING (user_id = auth.uid() OR is_host = true);

-- Join requests policies
CREATE POLICY "Users can read own join requests"
  ON join_requests
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid() OR EXISTS (
    SELECT 1 FROM rooms WHERE id = room_id AND created_by = (SELECT username FROM users WHERE id = auth.uid())
  ));

CREATE POLICY "Users can create join requests"
  ON join_requests
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Room owners can update join requests"
  ON join_requests
  FOR UPDATE
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM rooms WHERE id = room_id AND created_by = (SELECT username FROM users WHERE id = auth.uid())
  ));

-- Speaker requests policies
CREATE POLICY "Anyone can read speaker requests"
  ON speaker_requests
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can create speaker requests"
  ON speaker_requests
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete own speaker requests"
  ON speaker_requests
  FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_rooms_created_by ON rooms(created_by);
CREATE INDEX IF NOT EXISTS idx_rooms_is_private ON rooms(is_private);
CREATE INDEX IF NOT EXISTS idx_rooms_is_scheduled ON rooms(is_scheduled);
CREATE INDEX IF NOT EXISTS idx_rooms_scheduled_for ON rooms(scheduled_for);
CREATE INDEX IF NOT EXISTS idx_participants_room_id ON participants(room_id);
CREATE INDEX IF NOT EXISTS idx_participants_user_id ON participants(user_id);
CREATE INDEX IF NOT EXISTS idx_join_requests_room_id ON join_requests(room_id);
CREATE INDEX IF NOT EXISTS idx_join_requests_user_id ON join_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_speaker_requests_room_id ON speaker_requests(room_id);
CREATE INDEX IF NOT EXISTS idx_speaker_requests_user_id ON speaker_requests(user_id);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_rooms_updated_at BEFORE UPDATE ON rooms FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_join_requests_updated_at BEFORE UPDATE ON join_requests FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();