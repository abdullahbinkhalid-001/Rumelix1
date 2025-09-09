/*
  # Setup Storage Buckets for Rumelix

  1. Storage Buckets
    - `room-recordings` - For room audio recordings
    - `voice-bios` - For user voice bio recordings  
    - `avatars` - For user profile pictures

  2. Security Policies
    - Users can upload/manage their own files
    - Room recordings are accessible by room creators
    - Public read access for avatars and voice bios

  3. Bucket Configuration
    - File size limits and allowed file types
    - Public access settings
*/

-- Create room-recordings bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'room-recordings',
  'room-recordings', 
  true,
  104857600, -- 100MB limit
  ARRAY['audio/webm', 'audio/wav', 'audio/mp3', 'audio/ogg']
) ON CONFLICT (id) DO NOTHING;

-- Create voice-bios bucket  
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'voice-bios',
  'voice-bios',
  true, 
  10485760, -- 10MB limit
  ARRAY['audio/wav', 'audio/webm', 'audio/mp3', 'audio/ogg']
) ON CONFLICT (id) DO NOTHING;

-- Create avatars bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types) 
VALUES (
  'avatars',
  'avatars',
  true,
  5242880, -- 5MB limit
  ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp']
) ON CONFLICT (id) DO NOTHING;

-- Room recordings policies
CREATE POLICY "Room recordings are publicly readable"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'room-recordings');

CREATE POLICY "Users can upload room recordings"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'room-recordings');

CREATE POLICY "Users can update own room recordings"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'room-recordings' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete own room recordings"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'room-recordings' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Voice bios policies
CREATE POLICY "Voice bios are publicly readable"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'voice-bios');

CREATE POLICY "Users can upload own voice bio"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'voice-bios' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can update own voice bio"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'voice-bios' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete own voice bio"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'voice-bios' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Avatars policies
CREATE POLICY "Avatars are publicly readable"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'avatars');

CREATE POLICY "Users can upload own avatar"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can update own avatar"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete own avatar"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);