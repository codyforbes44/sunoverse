-- Create suno_tracks table to store fetched/generated tracks
CREATE TABLE public.suno_tracks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id text UNIQUE,
  suno_id text,
  title text NOT NULL,
  audio_url text,
  stream_url text,
  image_url text,
  duration integer DEFAULT 0,
  tags text[],
  prompt text,
  style text,
  lyrics text,
  status text DEFAULT 'pending',
  plays integer DEFAULT 0,
  likes integer DEFAULT 0,
  creator_name text,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.suno_tracks ENABLE ROW LEVEL SECURITY;

-- Everyone can view tracks
CREATE POLICY "Tracks are viewable by everyone"
ON public.suno_tracks
FOR SELECT
USING (true);

-- Enable realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.suno_tracks;

-- Create index for faster lookups
CREATE INDEX idx_suno_tracks_status ON public.suno_tracks(status);
CREATE INDEX idx_suno_tracks_created_at ON public.suno_tracks(created_at DESC);