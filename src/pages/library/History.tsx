import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock, Play, Pause, Loader2 } from 'lucide-react';
import MainLayout from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useListeningHistory } from '@/hooks/useListeningHistory';
import { usePlayer } from '@/contexts/PlayerContext';
import { useTracks } from '@/services/trackService';
import { cn } from '@/lib/utils';
import SEOHead from '@/components/seo/SEOHead';
import TrackImage from '@/components/ui/track-image';
import { formatDistanceToNow } from 'date-fns';

const formatDuration = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const History: React.FC = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { history, loading: historyLoading } = useListeningHistory();
  const { data: allTracks = [], isLoading: tracksLoading } = useTracks();
  const { currentTrack, isPlaying, playTrack } = usePlayer();

  const isLoading = authLoading || historyLoading || tracksLoading;

  // Create a map of tracks for quick lookup
  const trackMap = new Map(allTracks.map(t => [t.id, t]));

  // Get history with track details, sorted by most recent
  const historyWithTracks = history
    .map(h => ({
      ...h,
      track: trackMap.get(h.track_id),
    }))
    .filter(h => h.track)
    .sort((a, b) => new Date(b.played_at).getTime() - new Date(a.played_at).getTime());

  if (!authLoading && !user) {
    navigate('/auth');
    return null;
  }

  return (
    <MainLayout>
      <SEOHead
        title="Recently Played | Listening History"
        description="Your recent listening history on SunoVerse."
        url="/library/history"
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
            <div className="w-24 h-24 rounded-xl bg-gradient-to-br from-neon-cyan to-neon-blue flex items-center justify-center">
              <Clock className="w-12 h-12 text-primary-foreground" />
            </div>
            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold">Recently Played</h1>
              <p className="text-muted-foreground mt-1">
                {historyWithTracks.length} {historyWithTracks.length === 1 ? 'song' : 'songs'}
              </p>
            </div>
          </div>
        </header>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : historyWithTracks.length === 0 ? (
          <div className="text-center py-20">
            <Clock className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-xl font-semibold mb-2">No listening history yet</h2>
            <p className="text-muted-foreground mb-6">
              Start playing songs to see them here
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
              <span className="hidden sm:block w-32">Played</span>
              <span className="hidden md:block w-16 text-right">Duration</span>
            </div>

            {/* Track Rows */}
            {historyWithTracks.map((item, index) => {
              const track = item.track!;
              const isCurrentTrack = currentTrack?.id === track.id;
              const isTrackPlaying = isCurrentTrack && isPlaying;

              return (
                <article
                  key={`${item.id}-${index}`}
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

                  <span className="hidden sm:block w-32 text-sm text-muted-foreground">
                    {formatDistanceToNow(new Date(item.played_at), { addSuffix: true })}
                  </span>

                  <span className="hidden md:block w-16 text-right text-sm text-muted-foreground">
                    {formatDuration(track.duration)}
                  </span>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default History;
