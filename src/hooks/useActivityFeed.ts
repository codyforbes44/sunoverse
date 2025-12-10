import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { tracks as mockTracks } from '@/data/mockData';

export interface ActivityItem {
  id: string;
  user_id: string;
  track_id: string;
  played_at: string;
  profile?: {
    display_name: string | null;
    avatar_url: string | null;
  };
  track?: {
    title: string;
    artist: string;
    coverUrl: string;
  };
}

export const useActivityFeed = () => {
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchActivities = async () => {
    // Fetch recent listening history from all users (public activity)
    const { data, error } = await supabase
      .from('listening_history')
      .select('*')
      .order('played_at', { ascending: false })
      .limit(20);

    if (error || !data) {
      setLoading(false);
      return;
    }

    // Fetch profiles for these users
    const userIds = [...new Set(data.map(a => a.user_id))];
    const { data: profiles } = await supabase
      .from('profiles')
      .select('user_id, display_name, avatar_url')
      .in('user_id', userIds);

    const profileMap = new Map(profiles?.map(p => [p.user_id, p]) || []);

    // Map track data from mock data
    const enrichedActivities = data.map(activity => {
      const track = mockTracks.find(t => t.id === activity.track_id);
      return {
        ...activity,
        profile: profileMap.get(activity.user_id) || { display_name: null, avatar_url: null },
        track: track ? {
          title: track.title,
          artist: track.artist,
          coverUrl: track.coverUrl
        } : undefined
      };
    }).filter(a => a.track); // Only show activities with valid tracks

    setActivities(enrichedActivities);
    setLoading(false);
  };

  useEffect(() => {
    fetchActivities();

    // Subscribe to realtime updates
    const channel = supabase
      .channel('activity-feed')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'listening_history'
        },
        () => {
          fetchActivities();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return { activities, loading, refresh: fetchActivities };
};
