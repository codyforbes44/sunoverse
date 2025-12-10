import { useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import { CommentSection } from '@/components/social/CommentSection';
import { ShareButton } from '@/components/social/ShareButton';
import { tracks, creators } from '@/data/mockData';
import { usePlayer } from '@/contexts/PlayerContext';
import { useFavorites } from '@/hooks/useFavorites';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Play, Pause, Heart, ArrowLeft, Clock, TrendingUp, Calendar } from 'lucide-react';
import { format } from 'date-fns';

const formatDuration = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const formatNumber = (num: number): string => {
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(0)}K`;
  return num.toString();
};

const TrackDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentTrack, isPlaying, playTrack, togglePlay } = usePlayer();
  const { favorites, toggleFavorite } = useFavorites();

  const track = useMemo(() => tracks.find(t => t.id === id), [id]);
  const creator = useMemo(() => 
    track ? creators.find(c => c.id === track.artistId) : null,
    [track]
  );

  const isFavorite = track ? favorites.includes(track.id) : false;
  const isCurrentTrack = currentTrack?.id === track?.id;

  useEffect(() => {
    if (track) {
      document.title = `${track.title} by ${track.artist} - SunoVerse`;
    }
  }, [track]);

  if (!track) {
    return (
      <MainLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
          <h1 className="text-4xl font-display font-bold mb-4">Track Not Found</h1>
          <p className="text-muted-foreground mb-6">
            The track you're looking for doesn't exist.
          </p>
          <Button onClick={() => navigate('/')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </div>
      </MainLayout>
    );
  }

  const handlePlay = () => {
    if (isCurrentTrack) {
      togglePlay();
    } else {
      playTrack(track);
    }
  };

  return (
    <MainLayout>
      <div className="min-h-screen pb-32">
        {/* Hero Section */}
        <div className="relative">
          <div className="absolute inset-0 h-96 overflow-hidden">
            <img
              src={track.coverUrl}
              alt={track.title}
              className="w-full h-full object-cover blur-3xl opacity-30"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/80 to-background" />
          </div>

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24">
            {/* Back Button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate(-1)}
              className="mb-6"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>

            <div className="flex flex-col md:flex-row gap-8">
              {/* Album Art */}
              <div className="flex-shrink-0">
                <img
                  src={track.coverUrl}
                  alt={track.title}
                  className="w-64 h-64 md:w-80 md:h-80 rounded-2xl object-cover shadow-2xl shadow-neon-cyan/20"
                />
              </div>

              {/* Track Info */}
              <div className="flex-1">
                <Badge className="mb-4 bg-neon-purple/20 text-neon-purple border-neon-purple/30">
                  AI Generated
                </Badge>
                
                <h1 className="text-4xl md:text-5xl font-display font-bold mb-2">
                  {track.title}
                </h1>
                
                <button
                  onClick={() => navigate(`/creator/${track.artistId}`)}
                  className="text-xl text-muted-foreground hover:text-neon-cyan transition-colors mb-6"
                >
                  {track.artist}
                </button>

                {/* Stats */}
                <div className="flex flex-wrap gap-6 mb-6 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <TrendingUp className="w-4 h-4" />
                    <span className="font-semibold text-foreground">{formatNumber(track.plays)}</span>
                    plays
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Heart className="w-4 h-4" />
                    <span className="font-semibold text-foreground">{formatNumber(track.likes)}</span>
                    likes
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Clock className="w-4 h-4" />
                    {formatDuration(track.duration)}
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Calendar className="w-4 h-4" />
                    {format(new Date(track.createdAt), 'MMM d, yyyy')}
                  </div>
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-2 mb-8">
                  <Badge variant="outline" className="border-neon-cyan/30 text-neon-cyan">
                    {track.genre}
                  </Badge>
                  <Badge variant="outline" className="border-neon-magenta/30 text-neon-magenta">
                    {track.mood}
                  </Badge>
                </div>

                {/* Actions */}
                <div className="flex gap-3">
                  <Button
                    onClick={handlePlay}
                    size="lg"
                    className="bg-gradient-to-r from-neon-cyan to-neon-purple hover:opacity-90"
                  >
                    {isCurrentTrack && isPlaying ? (
                      <><Pause className="w-5 h-5 mr-2" /> Pause</>
                    ) : (
                      <><Play className="w-5 h-5 mr-2" /> Play</>
                    )}
                  </Button>
                  
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={() => toggleFavorite(track.id)}
                    className={isFavorite ? 'text-neon-magenta border-neon-magenta/50' : ''}
                  >
                    <Heart className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} />
                  </Button>
                  
                  <ShareButton track={track} variant="outline" size="lg" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Comments Section */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
          <div className="max-w-3xl">
            <CommentSection trackId={track.id} />
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default TrackDetail;
