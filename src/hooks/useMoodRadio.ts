import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { usePlayer } from '@/contexts/PlayerContext';
import { Track } from '@/data/mockData';
import { toast } from 'sonner';

export interface MoodConfig {
  id: string;
  name: string;
  emoji: string;
  color: string;
  description: string;
  tags: string[];
}

export const moodConfigs: MoodConfig[] = [
  {
    id: 'chill',
    name: 'Chill',
    emoji: '🌙',
    color: 'from-neon-purple/40 to-neon-blue/40',
    description: 'Relaxing vibes for unwinding',
    tags: ['lo-fi', 'chill', 'ambient', 'relaxing', 'mellow', 'dreamy', 'soft'],
  },
  {
    id: 'energetic',
    name: 'Energetic',
    emoji: '⚡',
    color: 'from-neon-cyan/40 to-neon-magenta/40',
    description: 'High-energy beats to get you moving',
    tags: ['electronic', 'edm', 'dance', 'upbeat', 'energetic', 'pop', 'synth'],
  },
  {
    id: 'focus',
    name: 'Focus',
    emoji: '🎯',
    color: 'from-neon-blue/40 to-emerald-500/40',
    description: 'Concentration-boosting soundscapes',
    tags: ['ambient', 'instrumental', 'lo-fi', 'minimal', 'focus', 'study'],
  },
  {
    id: 'happy',
    name: 'Happy',
    emoji: '☀️',
    color: 'from-amber-500/40 to-neon-magenta/40',
    description: 'Feel-good tracks to brighten your day',
    tags: ['pop', 'happy', 'uplifting', 'joyful', 'cheerful', 'funk'],
  },
  {
    id: 'dark',
    name: 'Dark',
    emoji: '🖤',
    color: 'from-slate-800/60 to-neon-purple/40',
    description: 'Moody and atmospheric sounds',
    tags: ['dark', 'atmospheric', 'cinematic', 'intense', 'industrial'],
  },
  {
    id: 'romantic',
    name: 'Romantic',
    emoji: '💜',
    color: 'from-neon-magenta/40 to-rose-500/40',
    description: 'Love songs and tender melodies',
    tags: ['romantic', 'love', 'soul', 'r&b', 'ballad', 'soulful'],
  },
];

export const useMoodRadio = () => {
  const [activeMood, setActiveMood] = useState<MoodConfig | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [radioTracks, setRadioTracks] = useState<Track[]>([]);
  const { playTrack, setQueue, clearQueue } = usePlayer();

  const fetchTracksForMood = useCallback(async (mood: MoodConfig): Promise<Track[]> => {
    // Build a query to find tracks matching mood tags
    const { data, error } = await supabase
      .from('suno_tracks')
      .select('*')
      .eq('status', 'complete')
      .not('audio_url', 'is', null);

    if (error) {
      console.error('Error fetching tracks:', error);
      return [];
    }

    if (!data || data.length === 0) return [];

    // Filter and score tracks based on mood tags
    const scoredTracks = data.map(track => {
      let score = 0;
      const trackTags = track.tags || [];
      const trackStyle = (track.style || '').toLowerCase();
      const trackTitle = (track.title || '').toLowerCase();

      // Check tags match
      mood.tags.forEach(moodTag => {
        if (trackTags.some((t: string) => t.toLowerCase().includes(moodTag))) {
          score += 3;
        }
        if (trackStyle.includes(moodTag)) {
          score += 2;
        }
        if (trackTitle.includes(moodTag)) {
          score += 1;
        }
      });

      return { track, score };
    });

    // Sort by score, then randomize within same score
    const filtered = scoredTracks
      .filter(item => item.score > 0)
      .sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        return Math.random() - 0.5;
      });

    // If not enough matches, add random tracks
    let result = filtered.map(item => item.track);
    
    if (result.length < 20) {
      const remaining = data
        .filter(t => !result.some(r => r.id === t.id))
        .sort(() => Math.random() - 0.5)
        .slice(0, 20 - result.length);
      result = [...result, ...remaining];
    }

    // Convert to Track format
    return result.slice(0, 50).map(t => ({
      id: t.id,
      title: t.title,
      artist: t.creator_name || 'Suno AI',
      artistId: t.creator_name || 'suno',
      coverUrl: t.image_url || 'https://images.unsplash.com/photo-1614854262318-831574f15f1f?w=400',
      audioUrl: t.audio_url || t.stream_url || '',
      duration: t.duration || 180,
      plays: t.plays || 0,
      likes: t.likes || 0,
      genre: t.style || 'AI Generated',
      mood: mood.name,
      createdAt: t.created_at || new Date().toISOString(),
      isAI: true,
    }));
  }, []);

  const startRadio = useCallback(async (mood: MoodConfig) => {
    setIsLoading(true);
    setActiveMood(mood);
    
    try {
      const tracks = await fetchTracksForMood(mood);
      
      if (tracks.length === 0) {
        toast.error('No tracks found for this mood');
        setActiveMood(null);
        return;
      }

      // Shuffle tracks for variety
      const shuffled = [...tracks].sort(() => Math.random() - 0.5);
      setRadioTracks(shuffled);

      // Clear current queue and set new radio queue
      clearQueue();
      
      // Play first track and queue the rest
      const [firstTrack, ...restTracks] = shuffled;
      playTrack(firstTrack);
      setQueue(restTracks);

      toast.success(`${mood.emoji} ${mood.name} Radio started!`);
    } catch (error) {
      console.error('Error starting radio:', error);
      toast.error('Failed to start radio');
      setActiveMood(null);
    } finally {
      setIsLoading(false);
    }
  }, [fetchTracksForMood, playTrack, setQueue, clearQueue]);

  const stopRadio = useCallback(() => {
    setActiveMood(null);
    setRadioTracks([]);
    clearQueue();
    toast.info('Radio stopped');
  }, [clearQueue]);

  const refreshRadio = useCallback(async () => {
    if (!activeMood) return;
    await startRadio(activeMood);
  }, [activeMood, startRadio]);

  return {
    activeMood,
    isLoading,
    radioTracks,
    moodConfigs,
    startRadio,
    stopRadio,
    refreshRadio,
  };
};
