import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Search, Filter, Grid, List } from 'lucide-react';
import MainLayout from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { tracks, genres, moods } from '@/data/mockData';
import { usePlayer } from '@/contexts/PlayerContext';
import { Play, Pause, Heart, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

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

const Discover: React.FC = () => {
  const { currentTrack, isPlaying, playTrack } = usePlayer();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredTracks = tracks.filter((track) => {
    const matchesGenre = !selectedGenre || track.genre === selectedGenre;
    const matchesSearch = !searchQuery || 
      track.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      track.artist.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesGenre && matchesSearch;
  });

  return (
    <>
      <Helmet>
        <title>Discover AI Music | SunoVerse</title>
        <meta name="description" content="Browse and discover AI-generated music across all genres. Filter by mood, genre, and popularity." />
      </Helmet>

      <MainLayout>
        <div className="container mx-auto px-4 py-8">
          {/* Page Header */}
          <div className="mb-8">
            <h1 className="font-display text-3xl sm:text-4xl font-bold">Discover</h1>
            <p className="text-muted-foreground mt-2">Explore the latest AI-generated tracks</p>
          </div>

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
              />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="icon" className="border-border/50">
                <Filter className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className={cn('border-border/50', viewMode === 'grid' && 'bg-muted')}
                onClick={() => setViewMode('grid')}
              >
                <Grid className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className={cn('border-border/50', viewMode === 'list' && 'bg-muted')}
                onClick={() => setViewMode('list')}
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Genre Pills */}
          <div className="flex flex-wrap gap-2 mb-8">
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
            {genres.map((genre) => (
              <Button
                key={genre.id}
                variant={selectedGenre === genre.name ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedGenre(genre.name)}
                className={cn(
                  selectedGenre === genre.name 
                    ? 'bg-gradient-primary text-primary-foreground' 
                    : 'border-border/50 hover:border-primary/50'
                )}
              >
                {genre.name}
              </Button>
            ))}
          </div>

          {/* Tracks List */}
          {viewMode === 'list' ? (
            <div className="bg-gradient-card rounded-xl border border-border/30 overflow-hidden">
              {/* Header */}
              <div className="grid grid-cols-[auto_1fr_auto_auto_auto] gap-4 px-4 py-3 border-b border-border/30 text-sm text-muted-foreground">
                <span className="w-10">#</span>
                <span>Title</span>
                <span className="hidden sm:block w-24">Genre</span>
                <span className="hidden md:block w-20 text-right">Plays</span>
                <span className="w-16 text-right"><Clock className="w-4 h-4 inline" /></span>
              </div>

              {/* Track Rows */}
              {filteredTracks.map((track, index) => {
                const isCurrentTrack = currentTrack?.id === track.id;
                const isTrackPlaying = isCurrentTrack && isPlaying;

                return (
                  <div
                    key={track.id}
                    className={cn(
                      'grid grid-cols-[auto_1fr_auto_auto_auto] gap-4 px-4 py-3 items-center group hover:bg-muted/30 transition-colors cursor-pointer',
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
                      <img
                        src={track.coverUrl}
                        alt={track.title}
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

                    <span className="hidden sm:block w-24 text-sm text-muted-foreground">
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
                      >
                        <Heart className="w-4 h-4 text-muted-foreground hover:text-accent" />
                      </Button>
                      <span className="text-sm text-muted-foreground">
                        {formatDuration(track.duration)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {filteredTracks.map((track) => {
                const isCurrentTrack = currentTrack?.id === track.id;
                const isTrackPlaying = isCurrentTrack && isPlaying;

                return (
                  <div
                    key={track.id}
                    className="group bg-gradient-card rounded-xl p-4 border border-border/30 card-hover cursor-pointer"
                    onClick={() => playTrack(track)}
                  >
                    <div className="relative aspect-square rounded-lg overflow-hidden mb-3">
                      <img
                        src={track.coverUrl}
                        alt={track.title}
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
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </MainLayout>
    </>
  );
};

export default Discover;
