import React from 'react';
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
  ChevronDown,
  Heart,
  Share2,
  ListMusic,
  MoreHorizontal,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { cn } from '@/lib/utils';
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
} from '@/components/ui/drawer';
import TrackImage from '@/components/ui/track-image';

interface ExpandedPlayerProps {
  open: boolean;
  onClose: () => void;
}

const formatTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const ExpandedPlayer: React.FC<ExpandedPlayerProps> = ({ open, onClose }) => {
  const {
    currentTrack,
    isPlaying,
    progress,
    duration,
    volume,
    isShuffle,
    repeatMode,
    togglePlay,
    nextTrack,
    previousTrack,
    seekTo,
    setVolume,
    toggleShuffle,
    toggleRepeat,
  } = usePlayer();

  if (!currentTrack) return null;

  const RepeatIcon = repeatMode === 'one' ? Repeat1 : Repeat;

  return (
    <Drawer open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DrawerContent className="h-[100dvh] bg-background border-none rounded-none">
        {/* Background blur with album art */}
        <div 
          className="absolute inset-0 opacity-30 blur-3xl scale-110"
          style={{
            backgroundImage: `url(${currentTrack.coverUrl})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
        
        <div className="relative flex flex-col h-full px-6 pb-safe">
          {/* Header */}
          <DrawerHeader className="flex items-center justify-between px-0 py-4">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={onClose}
              className="w-10 h-10 rounded-full"
            >
              <ChevronDown className="w-6 h-6" />
            </Button>
            <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
              Now Playing
            </span>
            <Button variant="ghost" size="icon" className="w-10 h-10 rounded-full">
              <MoreHorizontal className="w-5 h-5" />
            </Button>
          </DrawerHeader>

          {/* Album Art */}
          <div className="flex-1 flex items-center justify-center py-6">
            <div className="relative w-full max-w-[320px] aspect-square">
              <TrackImage
                src={currentTrack.coverUrl}
                alt={currentTrack.title}
                className="w-full h-full object-cover rounded-2xl shadow-2xl"
              />
              {isPlaying && (
                <div className="absolute inset-0 rounded-2xl ring-2 ring-primary/50 animate-pulse" />
              )}
            </div>
          </div>

          {/* Track Info */}
          <div className="flex items-center justify-between mb-6">
            <div className="min-w-0 flex-1">
              <h2 className="text-xl font-bold truncate">{currentTrack.title}</h2>
              <p className="text-muted-foreground truncate">{currentTrack.artist}</p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" className="w-12 h-12">
                <Heart className="w-6 h-6" />
              </Button>
              <Button variant="ghost" size="icon" className="w-12 h-12">
                <Share2 className="w-5 h-5" />
              </Button>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mb-6">
            <Slider
              value={[progress]}
              max={duration || 100}
              step={1}
              onValueChange={([value]) => seekTo(value)}
              className="w-full touch-none"
            />
            <div className="flex justify-between mt-2">
              <span className="text-xs text-muted-foreground">{formatTime(progress)}</span>
              <span className="text-xs text-muted-foreground">{formatTime(duration)}</span>
            </div>
          </div>

          {/* Main Controls */}
          <div className="flex items-center justify-center gap-4 mb-8">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleShuffle}
              className={cn(
                'w-12 h-12',
                isShuffle ? 'text-primary' : 'text-muted-foreground'
              )}
            >
              <Shuffle className="w-5 h-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={previousTrack}
              className="w-14 h-14"
            >
              <SkipBack className="w-7 h-7" />
            </Button>
            <Button
              size="icon"
              onClick={togglePlay}
              className="w-18 h-18 rounded-full bg-foreground text-background hover:bg-foreground/90 active:scale-95 transition-transform"
              style={{ width: '72px', height: '72px' }}
            >
              {isPlaying ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8 ml-1" />}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={nextTrack}
              className="w-14 h-14"
            >
              <SkipForward className="w-7 h-7" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleRepeat}
              className={cn(
                'w-12 h-12',
                repeatMode !== 'off' ? 'text-primary' : 'text-muted-foreground'
              )}
            >
              <RepeatIcon className="w-5 h-5" />
            </Button>
          </div>

          {/* Volume & Extra Controls */}
          <div className="flex items-center justify-between pb-4">
            <div className="flex items-center gap-3 flex-1">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setVolume(volume === 0 ? 0.7 : 0)}
                className="w-10 h-10"
              >
                {volume === 0 ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
              </Button>
              <Slider
                value={[volume * 100]}
                max={100}
                step={1}
                onValueChange={([value]) => setVolume(value / 100)}
                className="flex-1 max-w-[140px]"
              />
            </div>
            <Button variant="ghost" size="icon" className="w-10 h-10">
              <ListMusic className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  );
};

export default ExpandedPlayer;
