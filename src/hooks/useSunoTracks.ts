import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface SunoTrack {
  id: string;
  task_id: string | null;
  suno_id: string | null;
  title: string;
  audio_url: string | null;
  stream_url: string | null;
  image_url: string | null;
  duration: number;
  tags: string[] | null;
  prompt: string | null;
  style: string | null;
  lyrics: string | null;
  status: string;
  plays: number;
  likes: number;
  creator_name: string | null;
  created_at: string;
}

export function useSunoTracks() {
  const [tracks, setTracks] = useState<SunoTrack[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTracks = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Fetch from database directly for completed tracks
      const { data, error: fetchError } = await supabase
        .from('suno_tracks')
        .select('*')
        .eq('status', 'complete')
        .order('created_at', { ascending: false })
        .limit(50);

      if (fetchError) {
        throw fetchError;
      }

      setTracks((data as SunoTrack[]) || []);
    } catch (err) {
      console.error('Error fetching tracks:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch tracks');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Subscribe to realtime updates
  useEffect(() => {
    fetchTracks();

    const channel = supabase
      .channel('suno-tracks-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'suno_tracks',
        },
        (payload) => {
          console.log('Track update:', payload);
          if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
            const newTrack = payload.new as SunoTrack;
            if (newTrack.status === 'complete') {
              setTracks((prev) => {
                const exists = prev.find((t) => t.id === newTrack.id);
                if (exists) {
                  return prev.map((t) => (t.id === newTrack.id ? newTrack : t));
                }
                return [newTrack, ...prev];
              });
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchTracks]);

  return {
    tracks,
    isLoading,
    error,
    refetch: fetchTracks,
  };
}
