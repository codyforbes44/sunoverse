import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Heart, Play, Pause, Clock, Loader2 } from 'lucide-react';
import MainLayout from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useFavorites } from '@/hooks/useFavorites';
import { usePlayer } from '@/contexts/PlayerContext';
import { useTracks } from '@/services/trackService';
import { cn } from '@/lib/utils';
import SEOHead from '@/components/seo/SEOHead';
import TrackImage from '@/components/ui/track-image';

const formatDuration = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const Favorites: React.FC = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { favorites, loading: favoritesLoading, toggleFavorite } = useFavorites();
  const { data: allTracks = [], isLoading: tracksLoading } = useTracks();
  const { currentTrack, isPlaying, playTrack } = usePlayer();

  const isLoading = authLoading || favoritesLoading || tracksLoading;

  // Filter tracks to only show favorites
  const favoriteTracks = allTracks.filter(track => favorites.includes(track.id));

  if (!authLoading && !user) {
    navigate('/auth');
    return null;
  }

  return (
    <MainLayout>
      <SEOHead
        title="Liked Songs | Your Favorites"
        description="Your collection of liked songs on SunoVerse."
        url="/library/favorites"
        noindex={true}
      />
      <div className="container mx-auto px-4 py-8 pb-32">
        {/* Header */}
        <header className="mb-8">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/library')}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Library
          </Button>

          <div className="flex items-center gap-4">
            <div className="w-24 h-24 rounded-xl bg-gradient-to-br from-accent to-secondary flex items-center justify-center">
              <Heart className="w-12 h-12 text-primary-foreground fill-current" />
            </div>
            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold">Liked Songs</h1>
              <p className="text-muted-foreground mt-1">
                {favoriteTracks.length} {favoriteTracks.length === 1 ? 'song' : 'songs'}
              </p>
            </div>
          </div>
        </header>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : favoriteTracks.length === 0 ? (
          <div className="text-center py-20">
            <Heart className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-xl font-semibold mb-2">No liked songs yet</h2>
            <p className="text-muted-foreground mb-6">
              Start exploring and like songs to save them here
            </p>
            <Button onClick={() => navigate('/discover')}>
              Discover Music
            </Button>
          </div>
        ) : (
          <div className="bg-gradient-card rounded-xl border border-border/30 overflow-hidden">
            {/* Header */}
            <div className="grid grid-cols-[auto_1fr_auto_auto] gap-4 px-4 py-3 border-b border-border/30 text-sm text-muted-foreground">
              <span className="w-10">#</span>
              <span>Title</span>
              <span className="hidden md:block w-20 text-right">Duration</span>
              <span className="w-10"></span>
            </div>

            {/* Track Rows */}
            {favoriteTracks.map((track, index) => {
              const isCurrentTrack = currentTrack?.id === track.id;
              const isTrackPlaying = isCurrentTrack && isPlaying;

              return (
                <article
                  key={track.id}
                  className={cn(
                    'grid grid-cols-[auto_1fr_auto_auto] gap-4 px-4 py-3 items-center group hover:bg-muted/30 transition-colors cursor-pointer',
                    isCurrentTrack && 'bg-primary/5'
                  )}
                  onClick={() => playTrack(track)}
                >
                  <span className="w-10 text-muted-foreground group-hover:hidden">
                    {index + 1}
                  </span>
                  <span className="w-10 hidden group-hover:flex items-center justify-center">
                    {isTrackPlaying ? (
                      <Pause className="w-4 h-4 text-primary" />
                    ) : (
                      <Play className="w-4 h-4 text-primary" />
                    )}
                  </span>

                  <div className="flex items-center gap-3 min-w-0">
                    <TrackImage
                      src={track.coverUrl}
                      alt={`${track.title} album cover`}
                      className="w-10 h-10 rounded object-cover flex-shrink-0"
                    />
                    <div className="min-w-0">
                      <p className={cn(
                        'font-medium truncate',
                        isCurrentTrack ? 'text-primary' : 'text-foreground'
                      )}>
                        {track.title}
                      </p>
                      <p className="text-sm text-muted-foreground truncate">{track.artist}</p>
                    </div>
                  </div>

                  <span className="hidden md:block w-20 text-right text-sm text-muted-foreground">
                    {formatDuration(track.duration)}
                  </span>

                  <Button
                    variant="ghost"
                    size="icon"
                    className="w-10 h-10"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite(track.id);
                    }}
                  >
                    <Heart className="w-4 h-4 text-accent fill-current" />
                  </Button>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default Favorites;
