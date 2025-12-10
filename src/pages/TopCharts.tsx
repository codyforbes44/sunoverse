import React, { useState, useMemo } from 'react';
import { TrendingUp, Play, Pause, Heart, Clock, Flame, Trophy, Calendar } from 'lucide-react';
import MainLayout from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { usePlayer } from '@/contexts/PlayerContext';
import { cn } from '@/lib/utils';
import SEOHead from '@/components/seo/SEOHead';
import { BreadcrumbSchema } from '@/components/seo/StructuredData';
import { useSunoTracks, SunoTrack } from '@/hooks/useSunoTracks';
import { Track } from '@/data/mockData';
import TrackImage from '@/components/ui/track-image';

type TimeFilter = 'all' | 'monthly' | 'weekly';
type RankBy = 'plays' | 'likes';

const formatDuration = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const formatPlays = (plays: number): string => {
  if (plays >= 1000000) return `${(plays / 1000000).toFixed(1)}M`;
  if (plays >= 1000) return `${(plays / 1000).toFixed(0)}K`;
  return plays.toString();
};

// Transform SunoTrack to player Track format
const transformToTrack = (sunoTrack: SunoTrack): Track => ({
  id: sunoTrack.id,
  title: sunoTrack.title,
  artist: sunoTrack.creator_name || 'AI Creator',
  artistId: sunoTrack.id,
  coverUrl: sunoTrack.image_url || '/placeholder.svg',
  audioUrl: sunoTrack.audio_url || sunoTrack.stream_url || '',
  duration: sunoTrack.duration || 0,
  genre: sunoTrack.style || 'AI Generated',
  mood: sunoTrack.tags?.[0] || 'Chill',
  plays: sunoTrack.plays || 0,
  likes: sunoTrack.likes || 0,
  createdAt: sunoTrack.created_at,
  isAI: true,
});

const TopCharts: React.FC = () => {
  const { currentTrack, isPlaying, playTrack, setQueue } = usePlayer();
  const { tracks: sunoTracks, isLoading, error } = useSunoTracks();
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('all');
  const [rankBy, setRankBy] = useState<RankBy>('plays');

  // Transform and filter tracks
  const tracks = useMemo(() => {
    let filtered = sunoTracks.map(transformToTrack);

    // Filter by time
    if (timeFilter !== 'all') {
      const now = new Date();
      const cutoff = new Date();
      if (timeFilter === 'weekly') {
        cutoff.setDate(now.getDate() - 7);
      } else if (timeFilter === 'monthly') {
        cutoff.setMonth(now.getMonth() - 1);
      }
      filtered = filtered.filter(track => new Date(track.createdAt) >= cutoff);
    }

    // Sort by ranking criteria
    return filtered.sort((a, b) => {
      if (rankBy === 'plays') {
        return b.plays - a.plays;
      }
      return b.likes - a.likes;
    });
  }, [sunoTracks, timeFilter, rankBy]);

  const top50 = tracks.slice(0, 50);

  const handlePlayAll = () => {
    if (top50.length > 0) {
      setQueue(top50);
      playTrack(top50[0]);
    }
  };

  const getRankBadge = (index: number) => {
    if (index === 0) return <Trophy className="w-5 h-5 text-yellow-500" />;
    if (index === 1) return <Trophy className="w-5 h-5 text-gray-400" />;
    if (index === 2) return <Trophy className="w-5 h-5 text-amber-600" />;
    return <span className="text-muted-foreground font-medium">{index + 1}</span>;
  };

  const getTimeFilterLabel = () => {
    switch (timeFilter) {
      case 'weekly': return 'This Week';
      case 'monthly': return 'This Month';
      default: return 'All Time';
    }
  };

  return (
    <MainLayout>
      <SEOHead
        title="Top Charts | Most Popular AI Music Tracks"
        description="Discover the hottest AI-generated music tracks. Browse the top charts ranked by plays and likes. Updated weekly with the latest trending AI songs."
        image="/og/og-discover.png"
        url="/charts"
      />
      <BreadcrumbSchema items={[
        { name: 'Home', url: '/' },
        { name: 'Top Charts', url: '/charts' },
      ]} />
      
      <div className="container mx-auto px-4 py-8">
        {/* Page Header */}
        <header className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center">
              <Flame className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold">Top Charts</h1>
              <p className="text-muted-foreground">
                {getTimeFilterLabel()} • Ranked by {rankBy === 'plays' ? 'Plays' : 'Likes'}
              </p>
            </div>
          </div>
        </header>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          {/* Time Filter */}
          <Tabs value={timeFilter} onValueChange={(v) => setTimeFilter(v as TimeFilter)} className="w-full sm:w-auto">
            <TabsList className="bg-muted/50 w-full sm:w-auto">
              <TabsTrigger value="all" className="flex-1 sm:flex-none gap-2">
                <TrendingUp className="w-4 h-4" />
                All Time
              </TabsTrigger>
              <TabsTrigger value="monthly" className="flex-1 sm:flex-none gap-2">
                <Calendar className="w-4 h-4" />
                Monthly
              </TabsTrigger>
              <TabsTrigger value="weekly" className="flex-1 sm:flex-none gap-2">
                <Flame className="w-4 h-4" />
                Weekly
              </TabsTrigger>
            </TabsList>
          </Tabs>

          {/* Rank By Filter */}
          <Tabs value={rankBy} onValueChange={(v) => setRankBy(v as RankBy)} className="w-full sm:w-auto">
            <TabsList className="bg-muted/50 w-full sm:w-auto">
              <TabsTrigger value="plays" className="flex-1 sm:flex-none gap-2">
                <Play className="w-4 h-4" />
                Most Played
              </TabsTrigger>
              <TabsTrigger value="likes" className="flex-1 sm:flex-none gap-2">
                <Heart className="w-4 h-4" />
                Most Liked
              </TabsTrigger>
            </TabsList>
          </Tabs>

          {/* Play All Button */}
          <Button 
            onClick={handlePlayAll} 
            className="bg-gradient-primary text-primary-foreground sm:ml-auto"
            disabled={top50.length === 0}
          >
            <Play className="w-4 h-4 mr-2" />
            Play Top 50
          </Button>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            <p className="text-muted-foreground">Loading charts...</p>
          </div>
        )}

        {/* Error State */}
        {error && !isLoading && (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <p className="text-destructive">Failed to load charts</p>
            <p className="text-muted-foreground text-sm">{error}</p>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && top50.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <TrendingUp className="w-12 h-12 text-muted-foreground" />
            <p className="text-muted-foreground">No tracks found for this time period</p>
            <Button variant="outline" onClick={() => setTimeFilter('all')}>
              View All Time Charts
            </Button>
          </div>
        )}

        {/* Charts List */}
        {!isLoading && !error && top50.length > 0 && (
          <main>
            <div className="bg-gradient-card rounded-xl border border-border/30 overflow-hidden">
              {/* Header */}
              <div className="grid grid-cols-[auto_1fr_auto_auto_auto] gap-4 px-4 py-3 border-b border-border/30 text-sm text-muted-foreground">
                <span className="w-10 text-center">#</span>
                <span>Track</span>
                <span className="hidden sm:block w-20 text-right">
                  {rankBy === 'plays' ? 'Plays' : 'Likes'}
                </span>
                <span className="hidden md:block w-16 text-right">
                  {rankBy === 'plays' ? 'Likes' : 'Plays'}
                </span>
                <span className="w-16 text-right">
                  <Clock className="w-4 h-4 inline" aria-hidden="true" />
                </span>
              </div>

              {/* Track Rows */}
              {top50.map((track, index) => {
                const isCurrentTrack = currentTrack?.id === track.id;
                const isTrackPlaying = isCurrentTrack && isPlaying;

                return (
                  <article
                    key={track.id}
                    className={cn(
                      'grid grid-cols-[auto_1fr_auto_auto_auto] gap-4 px-4 py-3 items-center group hover:bg-muted/30 transition-colors cursor-pointer',
                      isCurrentTrack && 'bg-primary/5',
                      index < 3 && 'bg-gradient-to-r from-primary/5 to-transparent'
                    )}
                    onClick={() => playTrack(track)}
                    role="button"
                    tabIndex={0}
                    aria-label={`Play ${track.title} by ${track.artist}`}
                  >
                    {/* Rank */}
                    <div className="w-10 flex items-center justify-center">
                      <span className="group-hover:hidden">{getRankBadge(index)}</span>
                      <span className="hidden group-hover:flex items-center justify-center">
                        {isTrackPlaying ? (
                          <Pause className="w-4 h-4 text-primary" />
                        ) : (
                          <Play className="w-4 h-4 text-primary" />
                        )}
                      </span>
                    </div>

                    {/* Track Info */}
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative">
                        <TrackImage
                          src={track.coverUrl}
                          alt={`${track.title} album cover`}
                          className="w-12 h-12 rounded object-cover flex-shrink-0"
                        />
                        {index < 3 && (
                          <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-gradient-primary flex items-center justify-center text-xs font-bold text-primary-foreground">
                            {index + 1}
                          </div>
                        )}
                      </div>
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

                    {/* Primary Stat */}
                    <div className="hidden sm:flex w-20 items-center justify-end gap-1 text-sm">
                      {rankBy === 'plays' ? (
                        <>
                          <Play className="w-3 h-3 text-muted-foreground" />
                          <span className="text-foreground font-medium">{formatPlays(track.plays)}</span>
                        </>
                      ) : (
                        <>
                          <Heart className="w-3 h-3 text-accent" />
                          <span className="text-foreground font-medium">{formatPlays(track.likes)}</span>
                        </>
                      )}
                    </div>

                    {/* Secondary Stat */}
                    <div className="hidden md:flex w-16 items-center justify-end gap-1 text-sm text-muted-foreground">
                      {rankBy === 'plays' ? (
                        <>
                          <Heart className="w-3 h-3" />
                          <span>{formatPlays(track.likes)}</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3 h-3" />
                          <span>{formatPlays(track.plays)}</span>
                        </>
                      )}
                    </div>

                    {/* Duration */}
                    <div className="w-16 text-right text-sm text-muted-foreground">
                      {formatDuration(track.duration)}
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Stats Summary */}
            <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-gradient-card rounded-lg border border-border/30 p-4 text-center">
                <p className="text-2xl font-bold text-foreground">{top50.length}</p>
                <p className="text-sm text-muted-foreground">Tracks</p>
              </div>
              <div className="bg-gradient-card rounded-lg border border-border/30 p-4 text-center">
                <p className="text-2xl font-bold text-foreground">
                  {formatPlays(top50.reduce((sum, t) => sum + t.plays, 0))}
                </p>
                <p className="text-sm text-muted-foreground">Total Plays</p>
              </div>
              <div className="bg-gradient-card rounded-lg border border-border/30 p-4 text-center">
                <p className="text-2xl font-bold text-foreground">
                  {formatPlays(top50.reduce((sum, t) => sum + t.likes, 0))}
                </p>
                <p className="text-sm text-muted-foreground">Total Likes</p>
              </div>
              <div className="bg-gradient-card rounded-lg border border-border/30 p-4 text-center">
                <p className="text-2xl font-bold text-foreground">
                  {Math.round(top50.reduce((sum, t) => sum + t.duration, 0) / 60)}m
                </p>
                <p className="text-sm text-muted-foreground">Total Duration</p>
              </div>
            </div>
          </main>
        )}
      </div>
    </MainLayout>
  );
};

export default TopCharts;
