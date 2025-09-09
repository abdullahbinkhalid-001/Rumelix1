@@ .. @@
+-- Recordings bucket policies (for ended room recordings)
+CREATE POLICY "Users can upload recordings"
+ON storage.objects FOR INSERT
+TO authenticated
+WITH CHECK (bucket_id = 'recordings');
+
+CREATE POLICY "Users can view recordings"
+ON storage.objects FOR SELECT
+TO authenticated
+USING (bucket_id = 'recordings');
+
+CREATE POLICY "Users can update own recordings"
+ON storage.objects FOR UPDATE
+TO authenticated
+USING (bucket_id = 'recordings' AND auth.uid()::text = (storage.foldername(name))[1]);
+
+CREATE POLICY "Users can delete own recordings"
+ON storage.objects FOR DELETE
+TO authenticated
+USING (bucket_id = 'recordings' AND auth.uid()::text = (storage.foldername(name))[1]);
+
 -- Room-recordings bucket policies (for ongoing recordings)