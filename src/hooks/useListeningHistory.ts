import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface HistoryEntry {
  id: string;
  track_id: string;
  played_at: string;
}

export const useListeningHistory = () => {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchHistory = useCallback(async () => {
    if (!user) {
      setHistory([]);
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from('listening_history')
      .select('*')
      .eq('user_id', user.id)
      .order('played_at', { ascending: false })
      .limit(50);

    if (error) {
      console.error('Error fetching history:', error);
    } else {
      setHistory(data || []);
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const addToHistory = async (trackId: string) => {
    if (!user) return;

    const { error } = await supabase
      .from('listening_history')
      .insert({
        user_id: user.id,
        track_id: trackId,
      });

    if (error) {
      console.error('Error adding to history:', error);
    } else {
      // Refetch to get the updated list
      fetchHistory();
    }
  };

  const getRecentTrackIds = useCallback(() => {
    // Get unique track IDs from recent history
    const seen = new Set<string>();
    return history
      .filter(h => {
        if (seen.has(h.track_id)) return false;
        seen.add(h.track_id);
        return true;
      })
      .map(h => h.track_id);
  }, [history]);

  return {
    history,
    loading,
    addToHistory,
    getRecentTrackIds,
    refetch: fetchHistory,
  };
};
