import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

export const useFavorites = () => {
  const [favorites, setFavorites] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();

  const fetchFavorites = useCallback(async () => {
    if (!user) {
      setFavorites([]);
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from('favorites')
      .select('track_id')
      .eq('user_id', user.id);

    if (error) {
      console.error('Error fetching favorites:', error);
    } else {
      setFavorites(data?.map(f => f.track_id) || []);
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchFavorites();
  }, [fetchFavorites]);

  const isFavorite = useCallback((trackId: string) => {
    return favorites.includes(trackId);
  }, [favorites]);

  const toggleFavorite = async (trackId: string) => {
    if (!user) {
      toast({ 
        title: 'Please sign in', 
        description: 'You need to sign in to save favorites.',
        variant: 'destructive' 
      });
      return false;
    }

    const isCurrentlyFavorite = isFavorite(trackId);

    if (isCurrentlyFavorite) {
      const { error } = await supabase
        .from('favorites')
        .delete()
        .eq('user_id', user.id)
        .eq('track_id', trackId);

      if (error) {
        toast({ title: 'Error', description: 'Failed to remove from favorites.', variant: 'destructive' });
        return false;
      }

      setFavorites(prev => prev.filter(id => id !== trackId));
      toast({ title: 'Removed from favorites' });
    } else {
      const { error } = await supabase
        .from('favorites')
        .insert({
          user_id: user.id,
          track_id: trackId,
        });

      if (error) {
        toast({ title: 'Error', description: 'Failed to add to favorites.', variant: 'destructive' });
        return false;
      }

      setFavorites(prev => [...prev, trackId]);
      toast({ title: 'Added to favorites' });
    }

    return true;
  };

  return {
    favorites,
    loading,
    isFavorite,
    toggleFavorite,
    refetch: fetchFavorites,
  };
};
