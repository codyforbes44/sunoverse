import { useState, useCallback } from 'react';

interface OfflineTrack {
  id: string;
  title: string;
  audioUrl: string;
  imageUrl?: string;
  cachedAt: number;
}

const OFFLINE_CACHE_NAME = 'sunoverse-offline-audio';
const OFFLINE_TRACKS_KEY = 'sunoverse-offline-tracks';

export const useOfflineAudio = () => {
  const [downloadProgress, setDownloadProgress] = useState<Record<string, number>>({});
  const [offlineTracks, setOfflineTracks] = useState<OfflineTrack[]>(() => {
    try {
      const stored = localStorage.getItem(OFFLINE_TRACKS_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const saveTrackOffline = useCallback(async (track: {
    id: string;
    title: string;
    audioUrl: string;
    imageUrl?: string;
  }) => {
    if (!('caches' in window)) {
      console.warn('Cache API not supported');
      return false;
    }

    try {
      setDownloadProgress(prev => ({ ...prev, [track.id]: 0 }));

      const cache = await caches.open(OFFLINE_CACHE_NAME);
      
      // Download and cache the audio file
      const response = await fetch(track.audioUrl);
      if (!response.ok) throw new Error('Failed to fetch audio');
      
      const reader = response.body?.getReader();
      const contentLength = Number(response.headers.get('Content-Length')) || 0;
      
      if (reader && contentLength > 0) {
        let receivedLength = 0;
        const chunks: Uint8Array[] = [];
        
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          
          chunks.push(value);
          receivedLength += value.length;
          setDownloadProgress(prev => ({
            ...prev,
            [track.id]: Math.round((receivedLength / contentLength) * 100),
          }));
        }
        
        const blob = new Blob(chunks as BlobPart[], { type: 'audio/mpeg' });
        const audioResponse = new Response(blob, {
          headers: { 'Content-Type': 'audio/mpeg' },
        });
        
        await cache.put(track.audioUrl, audioResponse);
      } else {
        // Fallback for when content-length is not available
        await cache.add(track.audioUrl);
        setDownloadProgress(prev => ({ ...prev, [track.id]: 100 }));
      }

      // Cache the image if available
      if (track.imageUrl) {
        try {
          await cache.add(track.imageUrl);
        } catch {
          // Image caching is optional
        }
      }

      // Store track metadata
      const offlineTrack: OfflineTrack = {
        ...track,
        cachedAt: Date.now(),
      };

      setOfflineTracks(prev => {
        const updated = [...prev.filter(t => t.id !== track.id), offlineTrack];
        localStorage.setItem(OFFLINE_TRACKS_KEY, JSON.stringify(updated));
        return updated;
      });

      setDownloadProgress(prev => {
        const { [track.id]: _, ...rest } = prev;
        return rest;
      });

      return true;
    } catch (error) {
      console.error('Error saving track offline:', error);
      setDownloadProgress(prev => {
        const { [track.id]: _, ...rest } = prev;
        return rest;
      });
      return false;
    }
  }, []);

  const removeOfflineTrack = useCallback(async (trackId: string) => {
    const track = offlineTracks.find(t => t.id === trackId);
    if (!track) return;

    try {
      const cache = await caches.open(OFFLINE_CACHE_NAME);
      await cache.delete(track.audioUrl);
      if (track.imageUrl) {
        await cache.delete(track.imageUrl);
      }
    } catch (error) {
      console.error('Error removing from cache:', error);
    }

    setOfflineTracks(prev => {
      const updated = prev.filter(t => t.id !== trackId);
      localStorage.setItem(OFFLINE_TRACKS_KEY, JSON.stringify(updated));
      return updated;
    });
  }, [offlineTracks]);

  const isTrackOffline = useCallback((trackId: string) => {
    return offlineTracks.some(t => t.id === trackId);
  }, [offlineTracks]);

  const getOfflineTrack = useCallback((trackId: string) => {
    return offlineTracks.find(t => t.id === trackId);
  }, [offlineTracks]);

  return {
    offlineTracks,
    downloadProgress,
    saveTrackOffline,
    removeOfflineTrack,
    isTrackOffline,
    getOfflineTrack,
  };
};
