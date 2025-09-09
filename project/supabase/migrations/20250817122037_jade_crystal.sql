-- Create recordings bucket for ended room recordings
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'recordings',
  'recordings',
  true,
  104857600, -- 100MB limit
  ARRAY['audio/webm', 'audio/wav', 'audio/mp3', 'audio/ogg']
) ON CONFLICT (id) DO NOTHING;

-- Create room-recordings bucket for ongoing recordings
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'room-recordings',
  'room-recordings',
  true,
  104857600, -- 100MB limit
  ARRAY['audio/webm', 'audio/wav', 'audio/mp3', 'audio/ogg']
) ON CONFLICT (id) DO NOTHING;

-- Storage policies for recordings bucket
CREATE POLICY "Room creators can upload recordings"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'recordings' AND
  EXISTS (
    SELECT 1 FROM rooms
    WHERE rooms.id::text = (storage.foldername(name))[1]
    AND rooms.created_by = (
      SELECT username FROM users WHERE id = auth.uid()
    )
  )
);

CREATE POLICY "Room creators can view their recordings"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'recordings' AND
  EXISTS (
    SELECT 1 FROM rooms
    WHERE rooms.id::text = (storage.foldername(name))[1]
    AND rooms.created_by = (
      SELECT username FROM users WHERE id = auth.uid()
    )
  )
);

CREATE POLICY "Room creators can delete their recordings"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'recordings' AND
  EXISTS (
    SELECT 1 FROM rooms
    WHERE rooms.id::text = (storage.foldername(name))[1]
    AND rooms.created_by = (
      SELECT username FROM users WHERE id = auth.uid()
    )
  )
);

-- Storage policies for room-recordings bucket
CREATE POLICY "Room creators can upload room recordings"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'room-recordings' AND
  EXISTS (
    SELECT 1 FROM rooms
    WHERE rooms.id::text = (storage.foldername(name))[1]
    AND rooms.created_by = (
      SELECT username FROM users WHERE id = auth.uid()
    )
  )
);

CREATE POLICY "Room creators can view their room recordings"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'room-recordings' AND
  EXISTS (
    SELECT 1 FROM rooms
    WHERE rooms.id::text = (storage.foldername(name))[1]
    AND rooms.created_by = (
      SELECT username FROM users WHERE id = auth.uid()
    )
  )
);

CREATE POLICY "Room creators can delete their room recordings"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'room-recordings' AND
  EXISTS (
    SELECT 1 FROM rooms
    WHERE rooms.id::text = (storage.foldername(name))[1]
    AND rooms.created_by = (
      SELECT username FROM users WHERE id = auth.uid()
    )
  )
);