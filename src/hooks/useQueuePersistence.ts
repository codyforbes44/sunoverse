import { useEffect, useCallback } from 'react';
import { Track } from '@/data/mockData';

const STORAGE_KEY = 'sunoverse_player_state';

interface PlayerState {
  currentTrackId: string | null;
  queue: string[];
  volume: number;
  progress: number;
}

interface QueuePersistenceOptions {
  currentTrack: Track | null;
  queue: Track[];
  volume: number;
  progress: number;
  onRestore: (state: PlayerState) => void;
}

export const useQueuePersistence = ({
  currentTrack,
  queue,
  volume,
  progress,
  onRestore,
}: QueuePersistenceOptions) => {
  // Save state to localStorage
  const saveState = useCallback(() => {
    const state: PlayerState = {
      currentTrackId: currentTrack?.id || null,
      queue: queue.map(t => t.id),
      volume,
      progress,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('Failed to save player state:', e);
    }
  }, [currentTrack, queue, volume, progress]);

  // Save on state changes (debounced via effect dependencies)
  useEffect(() => {
    saveState();
  }, [saveState]);

  // Restore state on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const state: PlayerState = JSON.parse(saved);
        onRestore(state);
      }
    } catch (e) {
      console.warn('Failed to restore player state:', e);
    }
  }, []); // Only run once on mount

  return { saveState };
};

export const getPersistedState = (): PlayerState | null => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (e) {
    console.warn('Failed to get persisted state:', e);
  }
  return null;
};
