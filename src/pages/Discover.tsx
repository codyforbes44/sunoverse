import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { Search, Filter, Grid, List, Loader2 } from 'lucide-react';
import MainLayout from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { usePlayer } from '@/contexts/PlayerContext';
import { Play, Pause, Heart, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import SEOHead from '@/components/seo/SEOHead';
import { BreadcrumbSchema, ItemListSchema } from '@/components/seo/StructuredData';
import { KEYWORDS } from '@/lib/seo';
import { useSunoTracks, SunoTrack } from '@/hooks/useSunoTracks';
import { Track } from '@/data/mockData';

const TRACKS_PER_PAGE = 20;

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

// Extract unique genres from tracks
const extractGenres = (tracks: SunoTrack[]): string[] => {
  const genreSet = new Set<string>();
  tracks.forEach(track => {
    if (track.style) {
      // Handle comma-separated styles
      track.style.split(',').forEach(style => {
        const trimmed = style.trim();
        if (trimmed) genreSet.add(trimmed);
      });
    }
  });
  return Array.from(genreSet).sort();
};

const Discover: React.FC = () => {
  const { currentTrack, isPlaying, playTrack } = usePlayer();
  const { tracks: sunoTracks, isLoading, error } = useSunoTracks();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(TRACKS_PER_PAGE);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const loadMoreRef = useRef<HTMLDivElement>(null);

  // Transform all tracks
  const tracks = useMemo(() => sunoTracks.map(transformToTrack), [sunoTracks]);

  // Extract genres from database tracks
  const genres = useMemo(() => extractGenres(sunoTracks), [sunoTracks]);

  const filteredTracks = useMemo(() => {
    return tracks.filter((track) => {
      const matchesGenre = !selectedGenre || track.genre.toLowerCase().includes(selectedGenre.toLowerCase());
      const matchesSearch = !searchQuery || 
        track.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        track.artist.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesGenre && matchesSearch;
    });
  }, [tracks, selectedGenre, searchQuery]);

  // Reset visible count when filters change
  useEffect(() => {
    setVisibleCount(TRACKS_PER_PAGE);
  }, [selectedGenre, searchQuery]);

  // Visible tracks based on infinite scroll
  const visibleTracks = useMemo(() => {
    return filteredTracks.slice(0, visibleCount);
  }, [filteredTracks, visibleCount]);

  const hasMoreTracks = visibleCount < filteredTracks.length;

  // Load more tracks
  const loadMoreTracks = useCallback(() => {
    if (isLoadingMore || !hasMoreTracks) return;
    
    setIsLoadingMore(true);
    // Simulate a small delay for smooth UX
    setTimeout(() => {
      setVisibleCount(prev => Math.min(prev + TRACKS_PER_PAGE, filteredTracks.length));
      setIsLoadingMore(false);
    }, 300);
  }, [isLoadingMore, hasMoreTracks, filteredTracks.length]);

  // Intersection Observer for infinite scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMoreTracks && !isLoadingMore) {
          loadMoreTracks();
        }
      },
      { threshold: 0.1, rootMargin: '100px' }
    );

    if (loadMoreRef.current) {
      observer.observe(loadMoreRef.current);
    }

    return () => observer.disconnect();
  }, [hasMoreTracks, isLoadingMore, loadMoreTracks]);

  const featuredTracks = filteredTracks.slice(0, 20).map((track, index) => ({
    name: track.title,
    url: `/track/${track.id}`,
    image: track.coverUrl,
    position: index + 1,
  }));

  return (
    <MainLayout>
      <SEOHead
        title="Discover AI Music | Browse Tracks by Genre & Mood"
        description="Explore thousands of AI-generated music tracks. Filter by genre, mood, and style. Find your next favorite AI song on SunoVerse's discover page."
        image="/og/og-discover.png"
        url="/discover"
        keywords={KEYWORDS.discover}
      />
      <BreadcrumbSchema items={[
        { name: 'Home', url: '/' },
        { name: 'Discover', url: '/discover' },
      ]} />
      <ItemListSchema
        name="Discover AI Music"
        description="Browse AI-generated tracks by genre and mood"
        items={featuredTracks}
      />
      
      <div className="container mx-auto px-4 py-8">
        {/* Page Header */}
        <header className="mb-8">
          <h1 className="font-display text-3xl sm:text-4xl font-bold">Discover</h1>
          <p className="text-muted-foreground mt-2">
            Explore {tracks.length > 0 ? `${tracks.length}+` : ''} AI-generated tracks
          </p>
        </header>

        {/* Search & Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search tracks, artists..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-muted/50 border-border/50 focus:border-primary/50"
              aria-label="Search AI music tracks"
            />
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="icon" className="border-border/50" aria-label="Filter tracks">
              <Filter className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className={cn('border-border/50', viewMode === 'grid' && 'bg-muted')}
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
            >
              <Grid className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className={cn('border-border/50', viewMode === 'list' && 'bg-muted')}
              onClick={() => setViewMode('list')}
              aria-label="List view"
            >
              <List className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Genre Pills */}
        <nav className="flex flex-wrap gap-2 mb-8" aria-label="Genre filters">
          <Button
            variant={selectedGenre === null ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSelectedGenre(null)}
            className={cn(
              selectedGenre === null 
                ? 'bg-gradient-primary text-primary-foreground' 
                : 'border-border/50 hover:border-primary/50'
            )}
          >
            All
          </Button>
          {genres.slice(0, 12).map((genre) => (
            <Button
              key={genre}
              variant={selectedGenre === genre ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedGenre(genre)}
              className={cn(
                selectedGenre === genre 
                  ? 'bg-gradient-primary text-primary-foreground' 
                  : 'border-border/50 hover:border-primary/50'
              )}
            >
              {genre}
            </Button>
          ))}
        </nav>

        {/* Loading State */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <p className="text-muted-foreground">Loading tracks...</p>
          </div>
        )}

        {/* Error State */}
        {error && !isLoading && (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <p className="text-destructive">Failed to load tracks</p>
            <p className="text-muted-foreground text-sm">{error}</p>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && filteredTracks.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <p className="text-muted-foreground">No tracks found</p>
            {searchQuery && (
              <Button variant="outline" onClick={() => setSearchQuery('')}>
                Clear search
              </Button>
            )}
          </div>
        )}

        {/* Tracks List */}
        {!isLoading && !error && filteredTracks.length > 0 && (
          <main>
            {/* Track count indicator */}
            <div className="flex justify-between items-center mb-4 text-sm text-muted-foreground">
              <span>Showing {visibleTracks.length} of {filteredTracks.length} tracks</span>
            </div>

            {viewMode === 'list' ? (
              <div className="bg-gradient-card rounded-xl border border-border/30 overflow-hidden">
                {/* Header */}
                <div className="grid grid-cols-[auto_1fr_auto_auto_auto] gap-4 px-4 py-3 border-b border-border/30 text-sm text-muted-foreground">
                  <span className="w-10">#</span>
                  <span>Title</span>
                  <span className="hidden sm:block w-24">Genre</span>
                  <span className="hidden md:block w-20 text-right">Plays</span>
                  <span className="w-16 text-right"><Clock className="w-4 h-4 inline" aria-hidden="true" /></span>
                </div>

                {/* Track Rows */}
                {visibleTracks.map((track, index) => {
                  const isCurrentTrack = currentTrack?.id === track.id;
                  const isTrackPlaying = isCurrentTrack && isPlaying;

                  return (
                    <article
                      key={track.id}
                      className={cn(
                        'grid grid-cols-[auto_1fr_auto_auto_auto] gap-4 px-4 py-3 items-center group hover:bg-muted/30 transition-colors cursor-pointer',
                        isCurrentTrack && 'bg-primary/5'
                      )}
                      onClick={() => playTrack(track)}
                      role="button"
                      tabIndex={0}
                      aria-label={`Play ${track.title} by ${track.artist}`}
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
                        <img
                          src={track.coverUrl}
                          alt={`${track.title} album cover`}
                          className="w-10 h-10 rounded object-cover flex-shrink-0"
                          loading="lazy"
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

                      <span className="hidden sm:block w-24 text-sm text-muted-foreground truncate">
                        {track.genre}
                      </span>

                      <span className="hidden md:block w-20 text-right text-sm text-muted-foreground">
                        {formatPlays(track.plays)}
                      </span>

                      <div className="flex items-center gap-2 w-16 justify-end">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="w-7 h-7 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={(e) => { e.stopPropagation(); }}
                          aria-label={`Like ${track.title}`}
                        >
                          <Heart className="w-4 h-4 text-muted-foreground hover:text-accent" />
                        </Button>
                        <span className="text-sm text-muted-foreground">
                          {formatDuration(track.duration)}
                        </span>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {visibleTracks.map((track) => {
                  const isCurrentTrack = currentTrack?.id === track.id;
                  const isTrackPlaying = isCurrentTrack && isPlaying;

                  return (
                    <article
                      key={track.id}
                      className="group bg-gradient-card rounded-xl p-4 border border-border/30 card-hover cursor-pointer"
                      onClick={() => playTrack(track)}
                      role="button"
                      tabIndex={0}
                      aria-label={`Play ${track.title} by ${track.artist}`}
                    >
                      <div className="relative aspect-square rounded-lg overflow-hidden mb-3">
                        <img
                          src={track.coverUrl}
                          alt={`${track.title} album cover`}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          loading="lazy"
                        />
                        <div className={cn(
                          'absolute inset-0 bg-background/60 flex items-center justify-center transition-opacity',
                          isTrackPlaying ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                        )}>
                          <Button size="icon" className="w-12 h-12 rounded-full bg-primary text-primary-foreground">
                            {isTrackPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
                          </Button>
                        </div>
                      </div>
                      <h3 className="font-semibold truncate text-foreground">{track.title}</h3>
                      <p className="text-sm text-muted-foreground truncate">{track.artist}</p>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Infinite Scroll Trigger */}
            <div ref={loadMoreRef} className="py-8 flex justify-center">
              {isLoadingMore && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Loading more tracks...</span>
                </div>
              )}
              {!hasMoreTracks && filteredTracks.length > TRACKS_PER_PAGE && (
                <p className="text-muted-foreground text-sm">You've reached the end</p>
              )}
            </div>
          </main>
        )}
      </div>
    </MainLayout>
  );
};

export default Discover;
