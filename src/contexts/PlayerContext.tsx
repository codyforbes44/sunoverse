import React, { createContext, useContext, useState, useRef, useEffect, useCallback } from 'react';
import { Track, tracks as allTracks } from '@/data/mockData';
import { useMediaSession } from '@/hooks/useMediaSession';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { getPersistedState } from '@/hooks/useQueuePersistence';
import { toast } from '@/hooks/use-toast';

interface PlayerContextType {
  currentTrack: Track | null;
  isPlaying: boolean;
  progress: number;
  duration: number;
  volume: number;
  isShuffle: boolean;
  repeatMode: 'off' | 'all' | 'one';
  queue: Track[];
  playTrack: (track: Track) => void;
  togglePlay: () => void;
  nextTrack: () => void;
  previousTrack: () => void;
  seekTo: (time: number) => void;
  setVolume: (volume: number) => void;
  toggleShuffle: () => void;
  toggleRepeat: () => void;
  addToQueue: (track: Track) => void;
  removeFromQueue: (trackId: string) => void;
  clearQueue: () => void;
  setQueue: (tracks: Track[]) => void;
}

const PlayerContext = createContext<PlayerContextType | undefined>(undefined);

export const usePlayer = () => {
  const context = useContext(PlayerContext);
  if (!context) {
    throw new Error('usePlayer must be used within a PlayerProvider');
  }
  return context;
};

const STORAGE_KEY = 'sunoverse_player_state';

export const PlayerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.7);
  const [isShuffle, setIsShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState<'off' | 'all' | 'one'>('off');
  const [queue, setQueue] = useState<Track[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);

  // Restore persisted state on mount
  useEffect(() => {
    const persistedState = getPersistedState();
    if (persistedState) {
      // Restore volume
      setVolumeState(persistedState.volume);
      
      // Restore current track
      if (persistedState.currentTrackId) {
        const track = allTracks.find(t => t.id === persistedState.currentTrackId);
        if (track) {
          setCurrentTrack(track);
          setProgress(persistedState.progress);
        }
      }
      
      // Restore queue
      if (persistedState.queue.length > 0) {
        const restoredQueue = persistedState.queue
          .map(id => allTracks.find(t => t.id === id))
          .filter((t): t is Track => t !== undefined);
        setQueue(restoredQueue);
      }
    }
    setIsInitialized(true);
  }, []);

  // Persist state to localStorage
  useEffect(() => {
    if (!isInitialized) return;
    
    const state = {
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
  }, [currentTrack, queue, volume, progress, isInitialized]);

  useEffect(() => {
    audioRef.current = new Audio();
    audioRef.current.volume = volume;

    const audio = audioRef.current;

    const handleTimeUpdate = () => {
      setProgress(audio.currentTime);
    };

    const handleLoadedMetadata = () => {
      setDuration(audio.duration);
    };

    const handleEnded = () => {
      if (repeatMode === 'one') {
        audio.currentTime = 0;
        audio.play();
      } else {
        nextTrack();
      }
    };

    const handleError = () => {
      console.error('Audio failed to load:', audio.src);
      setIsPlaying(false);
      toast({
        title: "Playback Error",
        description: "Failed to load track. Skipping to next.",
        variant: "destructive",
      });
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
      audio.pause();
    };
  }, [repeatMode]);

  const playTrack = useCallback((track: Track) => {
    if (audioRef.current) {
      // If same track, toggle play/pause
      if (currentTrack?.id === track.id) {
        if (isPlaying) {
          audioRef.current.pause();
        } else {
          audioRef.current.play();
        }
        setIsPlaying(!isPlaying);
        return;
      }
      
      // Explicitly pause and reset before playing new track
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      
      audioRef.current.src = track.audioUrl;
      audioRef.current.play().catch(err => {
        console.error('Failed to play audio:', err);
        setIsPlaying(false);
        toast({
          title: "Playback Error",
          description: `Failed to play "${track.title}". Please try again.`,
          variant: "destructive",
        });
      });
      setCurrentTrack(track);
      setIsPlaying(true);
      setProgress(0);
    }
  }, [currentTrack, isPlaying]);

  const togglePlay = useCallback(() => {
    if (audioRef.current && currentTrack) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  }, [isPlaying, currentTrack]);

  const nextTrack = useCallback(() => {
    if (queue.length > 0) {
      const nextFromQueue = queue[0];
      setQueue(prev => prev.slice(1));
      playTrack(nextFromQueue);
      return;
    }

    const currentIndex = allTracks.findIndex(t => t.id === currentTrack?.id);
    let nextIndex: number;

    if (isShuffle) {
      nextIndex = Math.floor(Math.random() * allTracks.length);
    } else {
      nextIndex = (currentIndex + 1) % allTracks.length;
    }

    if (nextIndex === 0 && repeatMode === 'off' && !isShuffle) {
      setIsPlaying(false);
      return;
    }

    playTrack(allTracks[nextIndex]);
  }, [currentTrack, queue, isShuffle, repeatMode, playTrack]);

  const previousTrack = useCallback(() => {
    if (audioRef.current && progress > 3) {
      audioRef.current.currentTime = 0;
      return;
    }

    const currentIndex = allTracks.findIndex(t => t.id === currentTrack?.id);
    const prevIndex = currentIndex <= 0 ? allTracks.length - 1 : currentIndex - 1;
    playTrack(allTracks[prevIndex]);
  }, [currentTrack, progress, playTrack]);

  const seekTo = useCallback((time: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setProgress(time);
    }
  }, []);

  const seekForward = useCallback(() => {
    if (audioRef.current) {
      const newTime = Math.min(audioRef.current.currentTime + 10, duration);
      audioRef.current.currentTime = newTime;
      setProgress(newTime);
    }
  }, [duration]);

  const seekBackward = useCallback(() => {
    if (audioRef.current) {
      const newTime = Math.max(audioRef.current.currentTime - 10, 0);
      audioRef.current.currentTime = newTime;
      setProgress(newTime);
    }
  }, []);

  const setVolume = useCallback((newVolume: number) => {
    if (audioRef.current) {
      audioRef.current.volume = newVolume;
      setVolumeState(newVolume);
    }
  }, []);

  const volumeUp = useCallback(() => {
    const newVolume = Math.min(volume + 0.1, 1);
    setVolume(newVolume);
  }, [volume, setVolume]);

  const volumeDown = useCallback(() => {
    const newVolume = Math.max(volume - 0.1, 0);
    setVolume(newVolume);
  }, [volume, setVolume]);

  const toggleShuffle = useCallback(() => {
    setIsShuffle(prev => !prev);
  }, []);

  const toggleRepeat = useCallback(() => {
    setRepeatMode(prev => {
      if (prev === 'off') return 'all';
      if (prev === 'all') return 'one';
      return 'off';
    });
  }, []);

  const addToQueue = useCallback((track: Track) => {
    setQueue(prev => [...prev, track]);
    toast({
      title: "Added to Queue",
      description: `"${track.title}" added to queue`,
    });
  }, []);

  const removeFromQueue = useCallback((trackId: string) => {
    setQueue(prev => prev.filter(t => t.id !== trackId));
  }, []);

  const clearQueue = useCallback(() => {
    setQueue([]);
  }, []);

  const setQueueTracks = useCallback((tracks: Track[]) => {
    setQueue(tracks);
  }, []);

  // Media Session API for lock screen controls
  useMediaSession({
    currentTrack,
    isPlaying,
    onPlay: togglePlay,
    onPause: togglePlay,
    onNextTrack: nextTrack,
    onPreviousTrack: previousTrack,
    onSeekForward: seekForward,
    onSeekBackward: seekBackward,
  });

  // Keyboard shortcuts
  useKeyboardShortcuts({
    onTogglePlay: togglePlay,
    onSeekForward: seekForward,
    onSeekBackward: seekBackward,
    onVolumeUp: volumeUp,
    onVolumeDown: volumeDown,
    enabled: true,
  });

  return (
    <PlayerContext.Provider
      value={{
        currentTrack,
        isPlaying,
        progress,
        duration,
        volume,
        isShuffle,
        repeatMode,
        queue,
        playTrack,
        togglePlay,
        nextTrack,
        previousTrack,
        seekTo,
        setVolume,
        toggleShuffle,
        toggleRepeat,
        addToQueue,
        removeFromQueue,
        clearQueue,
        setQueue: setQueueTracks,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
};
