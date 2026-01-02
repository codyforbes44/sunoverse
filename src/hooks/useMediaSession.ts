import { useEffect } from 'react';
import { Track } from '@/data/mockData';

interface MediaSessionOptions {
  currentTrack: Track | null;
  isPlaying: boolean;
  onPlay: () => void;
  onPause: () => void;
  onNextTrack: () => void;
  onPreviousTrack: () => void;
  onSeekForward: () => void;
  onSeekBackward: () => void;
}

export const useMediaSession = ({
  currentTrack,
  isPlaying,
  onPlay,
  onPause,
  onNextTrack,
  onPreviousTrack,
  onSeekForward,
  onSeekBackward,
}: MediaSessionOptions) => {
  useEffect(() => {
    if (!('mediaSession' in navigator)) return;

    // Set metadata when track changes
    if (currentTrack) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: currentTrack.title,
        artist: currentTrack.artist,
        album: currentTrack.genre || 'SunoVerse',
        artwork: [
          { src: currentTrack.coverUrl, sizes: '512x512', type: 'image/jpeg' },
        ],
      });
    }

    // Update playback state
    navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
  }, [currentTrack, isPlaying]);

  useEffect(() => {
    if (!('mediaSession' in navigator)) return;

    // Set action handlers
    navigator.mediaSession.setActionHandler('play', onPlay);
    navigator.mediaSession.setActionHandler('pause', onPause);
    navigator.mediaSession.setActionHandler('nexttrack', onNextTrack);
    navigator.mediaSession.setActionHandler('previoustrack', onPreviousTrack);
    navigator.mediaSession.setActionHandler('seekforward', onSeekForward);
    navigator.mediaSession.setActionHandler('seekbackward', onSeekBackward);

    return () => {
      // Clean up handlers
      navigator.mediaSession.setActionHandler('play', null);
      navigator.mediaSession.setActionHandler('pause', null);
      navigator.mediaSession.setActionHandler('nexttrack', null);
      navigator.mediaSession.setActionHandler('previoustrack', null);
      navigator.mediaSession.setActionHandler('seekforward', null);
      navigator.mediaSession.setActionHandler('seekbackward', null);
    };
  }, [onPlay, onPause, onNextTrack, onPreviousTrack, onSeekForward, onSeekBackward]);
};
