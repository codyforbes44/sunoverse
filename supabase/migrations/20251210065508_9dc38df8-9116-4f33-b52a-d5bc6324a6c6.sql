-- Create storage bucket for track covers
INSERT INTO storage.buckets (id, name, public)
VALUES ('track-covers', 'track-covers', true);

-- Allow public read access to track covers
CREATE POLICY "Track covers are publicly accessible"
ON storage.objects
FOR SELECT
USING (bucket_id = 'track-covers');

-- Allow service role to insert/update track covers
CREATE POLICY "Service role can manage track covers"
ON storage.objects
FOR ALL
USING (bucket_id = 'track-covers')
WITH CHECK (bucket_id = 'track-covers');