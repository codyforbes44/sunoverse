import React, { useState } from 'react';
import { usePlayer } from '@/contexts/PlayerContext';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Repeat1,
  Volume2,
  VolumeX,
  ListMusic,
  Heart,
  ChevronUp,
  Keyboard,
  Waves,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import ExpandedPlayer from './ExpandedPlayer';
import TrackImage from '@/components/ui/track-image';

const KeyboardShortcutsTooltip: React.FC = () => (
  <TooltipProvider>
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="w-8 h-8 text-muted-foreground hover:text-foreground"
        >
          <Keyboard className="w-4 h-4" />
        </Button>
      </TooltipTrigger>
      <TooltipContent side="top" className="p-3 max-w-xs">
        <p className="font-semibold mb-2 text-sm">Keyboard Shortcuts</p>
        <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
          <span className="text-muted-foreground">Space</span>
          <span>Play / Pause</span>
          <span className="text-muted-foreground">←</span>
          <span>Seek -10s</span>
          <span className="text-muted-foreground">→</span>
          <span>Seek +10s</span>
          <span className="text-muted-foreground">↑</span>
          <span>Volume Up</span>
          <span className="text-muted-foreground">↓</span>
          <span>Volume Down</span>
        </div>
      </TooltipContent>
    </Tooltip>
  </TooltipProvider>
);

const formatTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const MusicPlayer: React.FC = () => {
  const [isExpanded, setIsExpanded] = useState(false);
  const {
    currentTrack,
    isPlaying,
    progress,
    duration,
    volume,
    isShuffle,
    repeatMode,
    crossfadeEnabled,
    togglePlay,
    nextTrack,
    previousTrack,
    seekTo,
    setVolume,
    toggleShuffle,
    toggleRepeat,
    toggleCrossfade,
  } = usePlayer();

  if (!currentTrack) {
    return null;
  }

  const RepeatIcon = repeatMode === 'one' ? Repeat1 : Repeat;

  return (
    <>
      {/* Mini Player */}
      <div 
        className={cn(
          "fixed left-0 right-0 z-50",
          "bg-card/95 backdrop-blur-xl border-t border-border/50",
          // Position above bottom nav on mobile, at bottom on desktop
          "bottom-[calc(64px+env(safe-area-inset-bottom))] md:bottom-0"
        )}
      >
        <div className="container mx-auto px-3 md:px-4">
          {/* Mobile Layout */}
          <div className="flex md:hidden items-center h-16 gap-3">
            {/* Album Art - Tap to expand */}
            <button
              onClick={() => setIsExpanded(true)}
              className="relative group flex-shrink-0 active:scale-95 transition-transform"
            >
              <TrackImage
                src={currentTrack.coverUrl}
                alt={currentTrack.title}
                className="w-12 h-12 rounded-lg object-cover shadow-lg"
              />
              <div className="absolute inset-0 bg-background/60 opacity-0 group-active:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                <ChevronUp className="w-5 h-5" />
              </div>
            </button>

            {/* Track Info */}
            <div className="min-w-0 flex-1" onClick={() => setIsExpanded(true)}>
              <h4 className="font-medium text-sm truncate">{currentTrack.title}</h4>
              <p className="text-xs text-muted-foreground truncate">{currentTrack.artist}</p>
            </div>

            {/* Mobile Controls */}
            <div className="flex items-center gap-1">
              <Button 
                variant="ghost" 
                size="icon" 
                className="w-10 h-10 text-muted-foreground"
              >
                <Heart className="w-5 h-5" />
              </Button>
              <Button
                size="icon"
                onClick={togglePlay}
                className="w-11 h-11 rounded-full bg-foreground text-background active:scale-95"
              >
                {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
              </Button>
            </div>
          </div>

          {/* Desktop Layout */}
          <div className="hidden md:flex items-center h-20 gap-4">
            {/* Track Info */}
            <div className="flex items-center gap-3 min-w-0 w-[30%]">
              <div className="relative group flex-shrink-0">
                <TrackImage
                  src={currentTrack.coverUrl}
                  alt={currentTrack.title}
                  className="w-14 h-14 rounded-lg object-cover shadow-lg"
                />
              </div>
              <div className="min-w-0">
                <h4 className="font-medium text-sm truncate text-foreground">{currentTrack.title}</h4>
                <p className="text-xs text-muted-foreground truncate">{currentTrack.artist}</p>
              </div>
              <Button variant="ghost" size="icon" className="flex-shrink-0 text-muted-foreground hover:text-accent">
                <Heart className="w-4 h-4" />
              </Button>
            </div>

            {/* Player Controls */}
            <div className="flex flex-col items-center gap-2 flex-1 max-w-2xl">
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={toggleShuffle}
                  className={cn(
                    'w-8 h-8',
                    isShuffle ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  <Shuffle className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={previousTrack}
                  className="w-8 h-8 text-muted-foreground hover:text-foreground"
                >
                  <SkipBack className="w-5 h-5" />
                </Button>
                <Button
                  size="icon"
                  onClick={togglePlay}
                  className="w-10 h-10 rounded-full bg-foreground text-background hover:bg-foreground/90 hover:scale-105 transition-transform"
                >
                  {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={nextTrack}
                  className="w-8 h-8 text-muted-foreground hover:text-foreground"
                >
                  <SkipForward className="w-5 h-5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={toggleRepeat}
                  className={cn(
                    'w-8 h-8',
                    repeatMode !== 'off' ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  <RepeatIcon className="w-4 h-4" />
                </Button>
              </div>

              {/* Progress Bar */}
              <div className="flex items-center gap-2 w-full">
                <span className="text-xs text-muted-foreground w-10 text-right">
                  {formatTime(progress)}
                </span>
                <Slider
                  value={[progress]}
                  max={duration || 100}
                  step={1}
                  onValueChange={([value]) => seekTo(value)}
                  className="flex-1"
                />
                <span className="text-xs text-muted-foreground w-10">
                  {formatTime(duration)}
                </span>
              </div>
            </div>

            {/* Volume & Additional Controls */}
            <div className="flex items-center gap-2 w-[30%] justify-end">
              <Button variant="ghost" size="icon" className="w-8 h-8 text-muted-foreground hover:text-foreground">
                <ListMusic className="w-4 h-4" />
              </Button>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={toggleCrossfade}
                      className={cn(
                        'w-8 h-8',
                        crossfadeEnabled ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
                      )}
                    >
                      <Waves className="w-4 h-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="top">
                    <p>Crossfade {crossfadeEnabled ? 'On' : 'Off'}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
              <KeyboardShortcutsTooltip />
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setVolume(volume === 0 ? 0.7 : 0)}
                  className="w-8 h-8 text-muted-foreground hover:text-foreground"
                >
                  {volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </Button>
                <Slider
                  value={[volume * 100]}
                  max={100}
                  step={1}
                  onValueChange={([value]) => setVolume(value / 100)}
                  className="w-24"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Progress Bar (Mobile) */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-muted md:hidden">
          <div
            className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-100"
            style={{ width: `${(progress / duration) * 100}%` }}
          />
        </div>

        {/* Progress Indicator (Desktop) */}
        <div className="absolute top-0 left-0 right-0 h-0.5 bg-muted overflow-hidden hidden md:block">
          <div
            className="h-full bg-gradient-primary transition-all duration-100"
            style={{ width: `${(progress / duration) * 100}%` }}
          />
        </div>
      </div>

      {/* Expanded Player Modal */}
      <ExpandedPlayer open={isExpanded} onClose={() => setIsExpanded(false)} />
    </>
  );
};

export default MusicPlayer;
