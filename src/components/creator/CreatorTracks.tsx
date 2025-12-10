import { Track } from '@/data/mockData';
import { usePlayer } from '@/contexts/PlayerContext';
import { Button } from '@/components/ui/button';
import { Play, Pause, Heart, Clock, TrendingUp } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CreatorTracksProps {
  tracks: Track[];
}

const formatDuration = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const formatPlays = (num: number): string => {
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(0)}K`;
  return num.toString();
};

export const CreatorTracks = ({ tracks }: CreatorTracksProps) => {
  const { currentTrack, isPlaying, playTrack, togglePlay, setQueue } = usePlayer();

  const handlePlayAll = () => {
    if (tracks.length > 0) {
      setQueue(tracks);
      playTrack(tracks[0]);
    }
  };

  const handlePlayTrack = (track: Track, index: number) => {
    if (currentTrack?.id === track.id) {
      togglePlay();
    } else {
      setQueue(tracks.slice(index));
      playTrack(track);
    }
  };

  return (
    <div className="py-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-display font-bold text-foreground">Tracks</h2>
        <Button
          onClick={handlePlayAll}
          className="bg-gradient-to-r from-neon-cyan to-neon-purple hover:opacity-90"
        >
          <Play className="w-4 h-4 mr-2" />
          Play All
        </Button>
      </div>

      {/* Track List */}
      <div className="space-y-2">
        {tracks.map((track, index) => {
          const isCurrentTrack = currentTrack?.id === track.id;
          
          return (
            <div
              key={track.id}
              className={cn(
                "group flex items-center gap-4 p-3 rounded-lg transition-all duration-200 hover:bg-card/50",
                isCurrentTrack && "bg-card/70 border border-neon-cyan/30"
              )}
            >
              {/* Index / Play Button */}
              <div className="w-10 flex justify-center">
                <button
                  onClick={() => handlePlayTrack(track, index)}
                  className="relative"
                >
                  <span className={cn(
                    "text-muted-foreground group-hover:hidden",
                    isCurrentTrack && "text-neon-cyan"
                  )}>
                    {isCurrentTrack && isPlaying ? (
                      <div className="flex items-center gap-0.5">
                        <span className="w-1 h-3 bg-neon-cyan rounded-full animate-pulse" />
                        <span className="w-1 h-4 bg-neon-cyan rounded-full animate-pulse delay-75" />
                        <span className="w-1 h-2 bg-neon-cyan rounded-full animate-pulse delay-150" />
                      </div>
                    ) : (
                      String(index + 1).padStart(2, '0')
                    )}
                  </span>
                  <span className="hidden group-hover:block text-neon-cyan">
                    {isCurrentTrack && isPlaying ? (
                      <Pause className="w-5 h-5" />
                    ) : (
                      <Play className="w-5 h-5" />
                    )}
                  </span>
                </button>
              </div>

              {/* Cover */}
              <img
                src={track.coverUrl}
                alt={track.title}
                className="w-12 h-12 rounded object-cover"
              />

              {/* Track Info */}
              <div className="flex-1 min-w-0">
                <h3 className={cn(
                  "font-medium truncate",
                  isCurrentTrack ? "text-neon-cyan" : "text-foreground"
                )}>
                  {track.title}
                </h3>
                <p className="text-sm text-muted-foreground truncate">
                  {track.genre} • {track.mood}
                </p>
              </div>

              {/* Stats */}
              <div className="hidden md:flex items-center gap-6 text-sm text-muted-foreground">
                <div className="flex items-center gap-1.5 w-20">
                  <TrendingUp className="w-4 h-4" />
                  <span>{formatPlays(track.plays)}</span>
                </div>
                <div className="flex items-center gap-1.5 w-16">
                  <Heart className="w-4 h-4" />
                  <span>{formatPlays(track.likes)}</span>
                </div>
              </div>

              {/* Duration */}
              <div className="flex items-center gap-1.5 text-sm text-muted-foreground w-12">
                <Clock className="w-4 h-4" />
                <span>{formatDuration(track.duration)}</span>
              </div>

              {/* Like Button */}
              <Button
                variant="ghost"
                size="icon"
                className="opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Heart className="w-4 h-4" />
              </Button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
