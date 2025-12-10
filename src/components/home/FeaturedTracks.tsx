import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, Pause, Heart, MoreHorizontal, Music } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { tracks as mockTracks } from '@/data/mockData';
import { useSunoTracks, SunoTrack } from '@/hooks/useSunoTracks';
import { usePlayer } from '@/contexts/PlayerContext';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';

const formatPlays = (plays: number): string => {
  if (plays >= 1000000) {
    return `${(plays / 1000000).toFixed(1)}M`;
  }
  if (plays >= 1000) {
    return `${(plays / 1000).toFixed(0)}K`;
  }
  return plays.toString();
};

// Convert SunoTrack to player-compatible format
const sunoToPlayerTrack = (track: SunoTrack) => ({
  id: track.id,
  title: track.title,
  artist: track.creator_name || 'Suno AI',
  artistId: 'suno-ai',
  coverUrl: track.image_url || '/placeholder.svg',
  audioUrl: track.audio_url || track.stream_url || '',
  duration: track.duration || 180,
  genre: track.tags?.[0] || 'AI Generated',
  mood: track.style || 'Creative',
  plays: track.plays,
  likes: track.likes,
  isAI: true,
  createdAt: track.created_at,
});

const FeaturedTracks: React.FC = () => {
  const navigate = useNavigate();
  const { currentTrack, isPlaying, playTrack } = usePlayer();
  const { tracks: sunoTracks, isLoading } = useSunoTracks();

  // Combine Suno tracks with mock tracks (Suno first)
  const displayTracks = [
    ...sunoTracks.map(sunoToPlayerTrack),
    ...mockTracks.slice(0, Math.max(0, 8 - sunoTracks.length)),
  ].slice(0, 8);

  if (isLoading) {
    return (
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold">Trending Now</h2>
              <p className="text-muted-foreground mt-1">The hottest AI-generated tracks this week</p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-gradient-card rounded-xl p-4 border border-border/30">
                <Skeleton className="aspect-square rounded-lg mb-4" />
                <Skeleton className="h-5 w-3/4 mb-2" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold">Trending Now</h2>
            <p className="text-muted-foreground mt-1">The hottest AI-generated tracks this week</p>
          </div>
          <Button variant="ghost" className="text-primary hover:text-primary/80">
            View All
          </Button>
        </div>

        {/* Tracks Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {displayTracks.map((track, index) => {
            const isCurrentTrack = currentTrack?.id === track.id;
            const isTrackPlaying = isCurrentTrack && isPlaying;

            return (
              <div
                key={track.id}
                className={cn(
                  'group relative bg-gradient-card rounded-xl p-4 border border-border/30 card-hover cursor-pointer',
                  isCurrentTrack && 'border-primary/50'
                )}
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                {/* Cover Art */}
                <div className="relative aspect-square rounded-lg overflow-hidden mb-4">
                  {track.coverUrl ? (
                    <img
                      src={track.coverUrl}
                      alt={track.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                      <Music className="w-12 h-12 text-primary/50" />
                    </div>
                  )}
                  
                  {/* Play Button Overlay */}
                  <div className={cn(
                    'absolute inset-0 bg-background/60 flex items-center justify-center transition-opacity duration-300',
                    isTrackPlaying ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                  )}>
                    <Button
                      size="icon"
                      className="w-12 h-12 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 hover:scale-110 transition-transform shadow-lg"
                      onClick={(e) => {
                        e.stopPropagation();
                        playTrack(track);
                      }}
                    >
                      {isTrackPlaying ? (
                        <Pause className="w-5 h-5" />
                      ) : (
                        <Play className="w-5 h-5 ml-0.5" />
                      )}
                    </Button>
                  </div>

                  {/* AI Badge */}
                  {track.isAI && (
                    <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-primary/90 text-primary-foreground text-xs font-medium">
                      AI
                    </div>
                  )}

                  {/* Playing Indicator */}
                  {isTrackPlaying && (
                    <div className="absolute bottom-2 left-2 flex items-center gap-0.5">
                      {[1, 2, 3].map((i) => (
                        <div
                          key={i}
                          className="w-1 bg-primary rounded-full animate-audio-wave"
                          style={{
                            height: '12px',
                            animationDelay: `${i * 0.15}s`,
                          }}
                        />
                      ))}
                    </div>
                  )}
                </div>

                {/* Track Info */}
                <div className="space-y-1" onClick={() => navigate(`/track/${track.id}`)}>
                  <h3 className="font-semibold truncate text-foreground group-hover:text-primary transition-colors">
                    {track.title}
                  </h3>
                  <p className="text-sm text-muted-foreground truncate">{track.artist}</p>
                  <div className="flex items-center justify-between pt-2">
                    <span className="text-xs text-muted-foreground">
                      {formatPlays(track.plays)} plays
                    </span>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="ghost" size="icon" className="w-7 h-7 text-muted-foreground hover:text-accent">
                        <Heart className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="w-7 h-7 text-muted-foreground hover:text-foreground">
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FeaturedTracks;
