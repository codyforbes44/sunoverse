import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Track } from '@/data/mockData';

// Suno track from database
export interface SunoTrack {
  id: string;
  task_id: string | null;
  suno_id: string | null;
  title: string;
  audio_url: string | null;
  stream_url: string | null;
  image_url: string | null;
  duration: number | null;
  tags: string[] | null;
  prompt: string | null;
  style: string | null;
  lyrics: string | null;
  status: string | null;
  plays: number | null;
  likes: number | null;
  creator_name: string | null;
  created_at: string | null;
}

// Transform SunoTrack to player-compatible Track format
export const transformToTrack = (sunoTrack: SunoTrack): Track => ({
  id: sunoTrack.id,
  title: sunoTrack.title,
  artist: sunoTrack.creator_name || 'AI Creator',
  artistId: sunoTrack.id,
  coverUrl: sunoTrack.image_url || '/placeholder.svg',
  audioUrl: sunoTrack.audio_url || sunoTrack.stream_url || '',
  duration: sunoTrack.duration || 0,
  genre: sunoTrack.style || 'AI Generated',
  mood: sunoTrack.tags?.[0] || 'Chill',
  plays: sunoTrack.plays || 0,
  likes: sunoTrack.likes || 0,
  createdAt: sunoTrack.created_at || new Date().toISOString(),
  isAI: true,
});

// Fetch a single track by ID
export function useTrack(id: string | undefined) {
  return useQuery({
    queryKey: ['track', id],
    queryFn: async () => {
      if (!id) return null;
      
      const { data, error } = await supabase
        .from('suno_tracks')
        .select('*')
        .eq('id', id)
        .eq('status', 'complete')
        .single();

      if (error) {
        console.error('Error fetching track:', error);
        return null;
      }

      return data ? transformToTrack(data as SunoTrack) : null;
    },
    enabled: !!id,
  });
}

// Fetch all completed tracks
export function useTracks() {
  return useQuery({
    queryKey: ['tracks'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('suno_tracks')
        .select('*')
        .eq('status', 'complete')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching tracks:', error);
        throw error;
      }

      return (data as SunoTrack[]).map(transformToTrack);
    },
  });
}

// Fetch tracks with pagination
export function useTracksWithPagination(limit: number = 50, offset: number = 0) {
  return useQuery({
    queryKey: ['tracks', 'paginated', limit, offset],
    queryFn: async () => {
      const { data, error, count } = await supabase
        .from('suno_tracks')
        .select('*', { count: 'exact' })
        .eq('status', 'complete')
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);

      if (error) {
        console.error('Error fetching tracks:', error);
        throw error;
      }

      return {
        tracks: (data as SunoTrack[]).map(transformToTrack),
        total: count || 0,
      };
    },
  });
}

// Fetch top tracks by plays
export function useTopTracks(limit: number = 10) {
  return useQuery({
    queryKey: ['tracks', 'top', limit],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('suno_tracks')
        .select('*')
        .eq('status', 'complete')
        .order('plays', { ascending: false })
        .limit(limit);

      if (error) {
        console.error('Error fetching top tracks:', error);
        throw error;
      }

      return (data as SunoTrack[]).map(transformToTrack);
    },
  });
}

// Get aggregated stats
export function useTrackStats() {
  return useQuery({
    queryKey: ['tracks', 'stats'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('suno_tracks')
        .select('plays, likes')
        .eq('status', 'complete');

      if (error) {
        console.error('Error fetching track stats:', error);
        throw error;
      }

      const totalPlays = data.reduce((sum, t) => sum + (t.plays || 0), 0);
      const totalLikes = data.reduce((sum, t) => sum + (t.likes || 0), 0);
      const totalTracks = data.length;

      return { totalPlays, totalLikes, totalTracks };
    },
  });
}

// Extract unique genres from tracks
export function extractGenres(tracks: Track[]): string[] {
  const genreSet = new Set<string>();
  tracks.forEach(track => {
    if (track.genre) {
      track.genre.split(',').forEach(g => {
        const trimmed = g.trim();
        if (trimmed) genreSet.add(trimmed);
      });
    }
  });
  return Array.from(genreSet).sort();
}
