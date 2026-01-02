import { useRef, useCallback } from 'react';

const CROSSFADE_DURATION = 1000; // 1 second crossfade
const FADE_STEPS = 20;

interface CrossfadeOptions {
  volume: number;
  onFadeOutComplete?: () => void;
}

export const useCrossfade = () => {
  const fadeIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const clearFadeInterval = useCallback(() => {
    if (fadeIntervalRef.current) {
      clearInterval(fadeIntervalRef.current);
      fadeIntervalRef.current = null;
    }
  }, []);

  const fadeOut = useCallback((
    audio: HTMLAudioElement,
    options: CrossfadeOptions
  ): Promise<void> => {
    return new Promise((resolve) => {
      clearFadeInterval();
      
      const stepDuration = CROSSFADE_DURATION / FADE_STEPS;
      const volumeStep = audio.volume / FADE_STEPS;
      let currentStep = 0;

      fadeIntervalRef.current = setInterval(() => {
        currentStep++;
        const newVolume = Math.max(0, audio.volume - volumeStep);
        audio.volume = newVolume;

        if (currentStep >= FADE_STEPS || audio.volume <= 0) {
          clearFadeInterval();
          audio.pause();
          audio.volume = options.volume; // Reset to original volume
          options.onFadeOutComplete?.();
          resolve();
        }
      }, stepDuration);
    });
  }, [clearFadeInterval]);

  const fadeIn = useCallback((
    audio: HTMLAudioElement,
    targetVolume: number
  ): Promise<void> => {
    return new Promise((resolve) => {
      audio.volume = 0;
      
      const stepDuration = CROSSFADE_DURATION / FADE_STEPS;
      const volumeStep = targetVolume / FADE_STEPS;
      let currentStep = 0;

      const interval = setInterval(() => {
        currentStep++;
        const newVolume = Math.min(targetVolume, audio.volume + volumeStep);
        audio.volume = newVolume;

        if (currentStep >= FADE_STEPS || audio.volume >= targetVolume) {
          clearInterval(interval);
          audio.volume = targetVolume;
          resolve();
        }
      }, stepDuration);
    });
  }, []);

  const crossfade = useCallback(async (
    currentAudio: HTMLAudioElement | null,
    newAudio: HTMLAudioElement,
    targetVolume: number
  ): Promise<void> => {
    // Start fade in on new audio immediately
    const fadeInPromise = fadeIn(newAudio, targetVolume);
    
    // If there's a current audio playing, fade it out
    if (currentAudio && !currentAudio.paused) {
      fadeOut(currentAudio, { volume: targetVolume });
    }
    
    await fadeInPromise;
  }, [fadeIn, fadeOut]);

  return {
    fadeIn,
    fadeOut,
    crossfade,
    clearFadeInterval,
  };
};
