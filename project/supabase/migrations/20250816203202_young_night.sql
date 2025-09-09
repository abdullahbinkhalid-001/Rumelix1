@@ .. @@
+-- Create recordings bucket for ended room recordings
+INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
+VALUES (
+  'recordings',
+  'recordings',
+  true,
+  104857600, -- 100MB limit
+  ARRAY['audio/webm', 'audio/wav', 'audio/mp3', 'audio/ogg']
+) ON CONFLICT (id) DO NOTHING;
+
 -- Create room-recordings bucket for ongoing recordings