import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Creator } from '@/data/mockData';
import { SunoTrack, transformToTrack } from './trackService';

// Profile from database
interface Profile {
  id: string;
  user_id: string;
  username: string | null;
  display_name: string | null;
  bio: string | null;
  avatar_url: string | null;
  is_creator: boolean | null;
  created_at: string;
}

// Transform profile to Creator format
export const transformToCreator = (profile: Profile, trackCount: number = 0, followerCount: number = 0): Creator => ({
  id: profile.user_id,
  name: profile.display_name || profile.username || 'Anonymous Creator',
  avatarUrl: profile.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200',
  coverUrl: 'https://images.unsplash.com/photo-1614854262318-831574f15f1f?w=800',
  bio: profile.bio || 'AI music creator on SunoVerse',
  followers: followerCount,
  tracks: trackCount,
  verified: false,
  genres: [],
});

// Fetch a single creator by ID
export function useCreator(id: string | undefined) {
  return useQuery({
    queryKey: ['creator', id],
    queryFn: async () => {
      if (!id) return null;

      // Fetch profile
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', id)
        .single();

      if (profileError || !profile) {
        console.error('Error fetching creator:', profileError);
        return null;
      }

      // Fetch follower count
      const { count: followerCount } = await supabase
        .from('followers')
        .select('*', { count: 'exact', head: true })
        .eq('following_id', id);

      return transformToCreator(profile, 0, followerCount || 0);
    },
    enabled: !!id,
  });
}

// Fetch all creators (profiles marked as creators)
export function useCreators() {
  return useQuery({
    queryKey: ['creators'],
    queryFn: async () => {
      const { data: profiles, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('is_creator', true)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching creators:', error);
        throw error;
      }

      return (profiles || []).map(p => transformToCreator(p));
    },
  });
}

// Fetch tracks by creator
export function useCreatorTracks(creatorId: string | undefined) {
  return useQuery({
    queryKey: ['creator', creatorId, 'tracks'],
    queryFn: async () => {
      if (!creatorId) return [];

      // For now, return all tracks since we don't have creator_id on tracks
      // This would need to be updated once tracks have proper creator associations
      const { data, error } = await supabase
        .from('suno_tracks')
        .select('*')
        .eq('status', 'complete')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching creator tracks:', error);
        throw error;
      }

      return (data as SunoTrack[]).map(transformToTrack);
    },
    enabled: !!creatorId,
  });
}

// Get total followers count from database
export function useTotalFollowers() {
  return useQuery({
    queryKey: ['followers', 'total'],
    queryFn: async () => {
      const { count, error } = await supabase
        .from('followers')
        .select('*', { count: 'exact', head: true });

      if (error) {
        console.error('Error fetching follower count:', error);
        return 0;
      }

      return count || 0;
    },
  });
}

// Get total creators count
export function useCreatorCount() {
  return useQuery({
    queryKey: ['creators', 'count'],
    queryFn: async () => {
      const { count, error } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .eq('is_creator', true);

      if (error) {
        console.error('Error fetching creator count:', error);
        return 0;
      }

      return count || 0;
    },
  });
}
