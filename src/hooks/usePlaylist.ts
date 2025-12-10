import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

export interface Playlist {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  cover_url: string | null;
  is_public: boolean;
  is_collaborative: boolean;
  created_at: string;
  updated_at: string;
}

export interface PlaylistTrack {
  id: string;
  playlist_id: string;
  track_id: string;
  position: number;
  added_at: string;
}

export const usePlaylist = () => {
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();

  const fetchPlaylists = async () => {
    if (!user) {
      setPlaylists([]);
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from('playlists')
      .select('*')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false });

    if (error) {
      console.error('Error fetching playlists:', error);
    } else {
      setPlaylists(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchPlaylists();
  }, [user]);

  const createPlaylist = async (name: string, description?: string, isPublic = true) => {
    if (!user) {
      toast({ title: 'Please sign in', description: 'You need to sign in to create playlists.', variant: 'destructive' });
      return null;
    }

    const { data, error } = await supabase
      .from('playlists')
      .insert({
        user_id: user.id,
        name,
        description,
        is_public: isPublic,
      })
      .select()
      .single();

    if (error) {
      toast({ title: 'Error', description: 'Failed to create playlist.', variant: 'destructive' });
      return null;
    }

    setPlaylists(prev => [data, ...prev]);
    toast({ title: 'Playlist created', description: `"${name}" has been created.` });
    return data;
  };

  const updatePlaylist = async (id: string, updates: Partial<Playlist>) => {
    const { error } = await supabase
      .from('playlists')
      .update(updates)
      .eq('id', id);

    if (error) {
      toast({ title: 'Error', description: 'Failed to update playlist.', variant: 'destructive' });
      return false;
    }

    setPlaylists(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
    return true;
  };

  const deletePlaylist = async (id: string) => {
    const { error } = await supabase
      .from('playlists')
      .delete()
      .eq('id', id);

    if (error) {
      toast({ title: 'Error', description: 'Failed to delete playlist.', variant: 'destructive' });
      return false;
    }

    setPlaylists(prev => prev.filter(p => p.id !== id));
    toast({ title: 'Playlist deleted' });
    return true;
  };

  const addTrackToPlaylist = async (playlistId: string, trackId: string) => {
    if (!user) {
      toast({ title: 'Please sign in', variant: 'destructive' });
      return false;
    }

    // Get current max position
    const { data: tracks } = await supabase
      .from('playlist_tracks')
      .select('position')
      .eq('playlist_id', playlistId)
      .order('position', { ascending: false })
      .limit(1);

    const nextPosition = (tracks?.[0]?.position ?? -1) + 1;

    const { error } = await supabase
      .from('playlist_tracks')
      .insert({
        playlist_id: playlistId,
        track_id: trackId,
        position: nextPosition,
        added_by: user.id,
      });

    if (error) {
      if (error.code === '23505') {
        toast({ title: 'Already added', description: 'This track is already in the playlist.' });
      } else {
        toast({ title: 'Error', description: 'Failed to add track.', variant: 'destructive' });
      }
      return false;
    }

    toast({ title: 'Track added to playlist' });
    return true;
  };

  const removeTrackFromPlaylist = async (playlistId: string, trackId: string) => {
    const { error } = await supabase
      .from('playlist_tracks')
      .delete()
      .eq('playlist_id', playlistId)
      .eq('track_id', trackId);

    if (error) {
      toast({ title: 'Error', description: 'Failed to remove track.', variant: 'destructive' });
      return false;
    }

    toast({ title: 'Track removed from playlist' });
    return true;
  };

  const getPlaylistTracks = async (playlistId: string): Promise<PlaylistTrack[]> => {
    const { data, error } = await supabase
      .from('playlist_tracks')
      .select('*')
      .eq('playlist_id', playlistId)
      .order('position', { ascending: true });

    if (error) {
      console.error('Error fetching playlist tracks:', error);
      return [];
    }

    return data || [];
  };

  return {
    playlists,
    loading,
    createPlaylist,
    updatePlaylist,
    deletePlaylist,
    addTrackToPlaylist,
    removeTrackFromPlaylist,
    getPlaylistTracks,
    refetch: fetchPlaylists,
  };
};
