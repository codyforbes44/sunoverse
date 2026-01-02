import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { Search, Filter, Grid, List, Loader2, ArrowUpDown, X } from 'lucide-react';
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
import TrackImage from '@/components/ui/track-image';
import { useDebounce } from '@/hooks/useDebounce';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';

const TRACKS_PER_PAGE = 20;

type SortOption = 'plays' | 'likes' | 'newest' | 'duration';
type DurationFilter = 'all' | 'short' | 'medium' | 'long';
type DateFilter = 'all' | 'today' | 'week' | 'month' | 'year';

const sortOptions: { value: SortOption; label: string }[] = [
  { value: 'plays', label: 'Most Played' },
  { value: 'likes', label: 'Most Liked' },
  { value: 'newest', label: 'Newest First' },
  { value: 'duration', label: 'Duration' },
];

const durationOptions: { value: DurationFilter; label: string; min?: number; max?: number }[] = [
  { value: 'all', label: 'Any Duration' },
  { value: 'short', label: 'Under 2 min', max: 120 },
  { value: 'medium', label: '2-4 min', min: 120, max: 240 },
  { value: 'long', label: 'Over 4 min', min: 240 },
];

const dateOptions: { value: DateFilter; label: string; days?: number }[] = [
  { value: 'all', label: 'Any Time' },
  { value: 'today', label: 'Today', days: 1 },
  { value: 'week', label: 'This Week', days: 7 },
  { value: 'month', label: 'This Month', days: 30 },
  { value: 'year', label: 'This Year', days: 365 },
];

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
      track.style.split(',').forEach(style => {
        const trimmed = style.trim();
        if (trimmed) genreSet.add(trimmed);
      });
    }
  });
  return Array.from(genreSet).sort();
};

// Extract unique moods/tags from tracks
const extractMoods = (tracks: SunoTrack[]): string[] => {
  const moodSet = new Set<string>();
  tracks.forEach(track => {
    if (track.tags) {
      track.tags.forEach(tag => {
        if (tag) moodSet.add(tag);
      });
    }
  });
  return Array.from(moodSet).sort();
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

  // Filter states
  const [sortBy, setSortBy] = useState<SortOption>('plays');
  const [durationFilter, setDurationFilter] = useState<DurationFilter>('all');
  const [dateFilter, setDateFilter] = useState<DateFilter>('all');
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  // Debounce search query (300ms)
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  // Transform all tracks
  const tracks = useMemo(() => sunoTracks.map(transformToTrack), [sunoTracks]);

  // Extract genres and moods from database tracks
  const genres = useMemo(() => extractGenres(sunoTracks), [sunoTracks]);
  const moods = useMemo(() => extractMoods(sunoTracks), [sunoTracks]);

  // Count active filters
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (durationFilter !== 'all') count++;
    if (dateFilter !== 'all') count++;
    if (selectedMood) count++;
    return count;
  }, [durationFilter, dateFilter, selectedMood]);

  const filteredTracks = useMemo(() => {
    let result = tracks.filter((track) => {
      // Genre filter
      const matchesGenre = !selectedGenre || track.genre.toLowerCase().includes(selectedGenre.toLowerCase());
      
      // Search filter (debounced)
      const matchesSearch = !debouncedSearchQuery || 
        track.title.toLowerCase().includes(debouncedSearchQuery.toLowerCase()) ||
        track.artist.toLowerCase().includes(debouncedSearchQuery.toLowerCase());
      
      // Duration filter
      let matchesDuration = true;
      if (durationFilter !== 'all') {
        const option = durationOptions.find(o => o.value === durationFilter);
        if (option) {
          if (option.min && track.duration < option.min) matchesDuration = false;
          if (option.max && track.duration > option.max) matchesDuration = false;
        }
      }
      
      // Date filter
      let matchesDate = true;
      if (dateFilter !== 'all' && track.createdAt) {
        const option = dateOptions.find(o => o.value === dateFilter);
        if (option?.days) {
          const trackDate = new Date(track.createdAt);
          const cutoffDate = new Date();
          cutoffDate.setDate(cutoffDate.getDate() - option.days);
          matchesDate = trackDate >= cutoffDate;
        }
      }
      
      // Mood filter
      const matchesMood = !selectedMood || track.mood?.toLowerCase() === selectedMood.toLowerCase();
      
      return matchesGenre && matchesSearch && matchesDuration && matchesDate && matchesMood;
    });

    // Sort results
    result = [...result].sort((a, b) => {
      switch (sortBy) {
        case 'plays':
          return b.plays - a.plays;
        case 'likes':
          return b.likes - a.likes;
        case 'newest':
          return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
        case 'duration':
          return a.duration - b.duration;
        default:
          return 0;
      }
    });

    return result;
  }, [tracks, selectedGenre, debouncedSearchQuery, durationFilter, dateFilter, selectedMood, sortBy]);

  // Reset visible count when filters change
  useEffect(() => {
    setVisibleCount(TRACKS_PER_PAGE);
  }, [selectedGenre, debouncedSearchQuery, durationFilter, dateFilter, selectedMood, sortBy]);

  // Visible tracks based on infinite scroll
  const visibleTracks = useMemo(() => {
    return filteredTracks.slice(0, visibleCount);
  }, [filteredTracks, visibleCount]);

  const hasMoreTracks = visibleCount < filteredTracks.length;

  // Load more tracks
  const loadMoreTracks = useCallback(() => {
    if (isLoadingMore || !hasMoreTracks) return;
    
    setIsLoadingMore(true);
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

  const clearAllFilters = () => {
    setDurationFilter('all');
    setDateFilter('all');
    setSelectedMood(null);
    setSelectedGenre(null);
    setSearchQuery('');
    setSortBy('plays');
  };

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
        <div className="flex flex-col sm:flex-row gap-4 mb-4">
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
            {/* Sort Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="border-border/50 gap-2">
                  <ArrowUpDown className="w-4 h-4" />
                  <span className="hidden sm:inline">{sortOptions.find(o => o.value === sortBy)?.label}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48 bg-popover border-border">
                <DropdownMenuLabel>Sort by</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuRadioGroup value={sortBy} onValueChange={(v) => setSortBy(v as SortOption)}>
                  {sortOptions.map((option) => (
                    <DropdownMenuRadioItem key={option.value} value={option.value}>
                      {option.label}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Filter Dropdown */}
            <DropdownMenu open={showFilters} onOpenChange={setShowFilters}>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="border-border/50 gap-2 relative">
                  <Filter className="w-4 h-4" />
                  <span className="hidden sm:inline">Filters</span>
                  {activeFilterCount > 0 && (
                    <Badge variant="secondary" className="ml-1 px-1.5 py-0 text-xs bg-primary text-primary-foreground">
                      {activeFilterCount}
                    </Badge>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64 p-4 bg-popover border-border">
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Duration</label>
                    <Select value={durationFilter} onValueChange={(v) => setDurationFilter(v as DurationFilter)}>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {durationOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium mb-2 block">Date Added</label>
                    <Select value={dateFilter} onValueChange={(v) => setDateFilter(v as DateFilter)}>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {dateOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium mb-2 block">Mood</label>
                    <Select value={selectedMood || 'all'} onValueChange={(v) => setSelectedMood(v === 'all' ? null : v)}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Any Mood" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Any Mood</SelectItem>
                        {moods.slice(0, 15).map((mood) => (
                          <SelectItem key={mood} value={mood}>
                            {mood}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  {activeFilterCount > 0 && (
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="w-full text-muted-foreground"
                      onClick={() => {
                        setDurationFilter('all');
                        setDateFilter('all');
                        setSelectedMood(null);
                      }}
                    >
                      <X className="w-4 h-4 mr-2" />
                      Clear Filters
                    </Button>
                  )}
                </div>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* View Mode */}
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

        {/* Active Filters Display */}
        {(activeFilterCount > 0 || selectedGenre || debouncedSearchQuery) && (
          <div className="flex flex-wrap gap-2 mb-4">
            {debouncedSearchQuery && (
              <Badge variant="secondary" className="gap-1">
                Search: "{debouncedSearchQuery}"
                <button onClick={() => setSearchQuery('')} className="ml-1 hover:text-foreground">
                  <X className="w-3 h-3" />
                </button>
              </Badge>
            )}
            {selectedGenre && (
              <Badge variant="secondary" className="gap-1">
                Genre: {selectedGenre}
                <button onClick={() => setSelectedGenre(null)} className="ml-1 hover:text-foreground">
                  <X className="w-3 h-3" />
                </button>
              </Badge>
            )}
            {durationFilter !== 'all' && (
              <Badge variant="secondary" className="gap-1">
                {durationOptions.find(o => o.value === durationFilter)?.label}
                <button onClick={() => setDurationFilter('all')} className="ml-1 hover:text-foreground">
                  <X className="w-3 h-3" />
                </button>
              </Badge>
            )}
            {dateFilter !== 'all' && (
              <Badge variant="secondary" className="gap-1">
                {dateOptions.find(o => o.value === dateFilter)?.label}
                <button onClick={() => setDateFilter('all')} className="ml-1 hover:text-foreground">
                  <X className="w-3 h-3" />
                </button>
              </Badge>
            )}
            {selectedMood && (
              <Badge variant="secondary" className="gap-1">
                Mood: {selectedMood}
                <button onClick={() => setSelectedMood(null)} className="ml-1 hover:text-foreground">
                  <X className="w-3 h-3" />
                </button>
              </Badge>
            )}
            {(activeFilterCount > 0 || selectedGenre || debouncedSearchQuery) && (
              <Button variant="ghost" size="sm" className="h-6 text-xs" onClick={clearAllFilters}>
                Clear all
              </Button>
            )}
          </div>
        )}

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
            <Button variant="outline" onClick={clearAllFilters}>
              Clear all filters
            </Button>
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
                        <TrackImage
                          src={track.coverUrl}
                          alt={`${track.title} album cover`}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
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
