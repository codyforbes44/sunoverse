import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Play, Share2, Heart, Music } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/layout/MainLayout';
import { SEOHead } from '@/components/seo/SEOHead';
import { BreadcrumbSchema, ItemListSchema } from '@/components/seo/StructuredData';
import { useGenre, useTracksByGenre, useRelatedGenres, moods } from '@/services/genreService';
import { usePlayer } from '@/contexts/PlayerContext';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
import { TrackListSkeleton } from '@/components/skeletons/TrackCardSkeleton';

const GenrePageSkeleton = () => (
  <MainLayout>
    <section className="relative min-h-[50vh] flex items-end overflow-hidden">
      <Skeleton className="absolute inset-0" />
      <div className="container mx-auto px-4 pb-12 relative z-10">
        <Skeleton className="h-6 w-32 mb-8" />
        <Skeleton className="h-12 w-64 mb-3" />
        <Skeleton className="h-5 w-48" />
      </div>
    </section>
    <div className="container mx-auto px-4 py-12 space-y-16">
      <TrackListSkeleton count={5} />
    </div>
  </MainLayout>
);

const GenrePage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { playTrack, currentTrack, isPlaying } = usePlayer();
  
  const { data: genre, isLoading: genreLoading } = useGenre(slug);
  const { data: genreTracks, isLoading: tracksLoading } = useTracksByGenre(slug);
  const { data: relatedGenres } = useRelatedGenres(slug);

  const isLoading = genreLoading || tracksLoading;

  if (isLoading) {
    return <GenrePageSkeleton />;
  }

  if (!genre) {
    return (
      <MainLayout>
        <SEOHead
          title="Genre Not Found"
          description="The genre you're looking for doesn't exist."
          url={`/genre/${slug}`}
          noindex
        />
        <div className="container mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-bold mb-4">Genre Not Found</h1>
          <Link to="/" className="text-primary hover:underline">
            Return to Home
          </Link>
        </div>
      </MainLayout>
    );
  }

  const tracks = genreTracks || [];
  
  // Get moods for this genre
  const genreMoods = genre.featuredMoods
    ?.map(name => moods.find(m => m.name === name))
    .filter(Boolean) || moods.slice(0, 4);

  const handlePlayAll = () => {
    if (tracks.length > 0) {
      playTrack(tracks[0]);
    }
  };

  const breadcrumbItems = [
    { name: 'Home', url: 'https://sunoverse.app/' },
    { name: 'Genres', url: 'https://sunoverse.app/discover' },
    { name: genre.name, url: `https://sunoverse.app/genre/${genre.slug}` },
  ];

  const trackListItems = tracks.slice(0, 10).map((track, index) => ({
    position: index + 1,
    name: track.title,
    url: `https://sunoverse.app/track/${track.id}`,
  }));

  return (
    <MainLayout>
      <SEOHead
        title={`${genre.name} AI Music`}
        description={genre.description || `Explore the best ${genre.name} AI-generated music. Discover ${genre.trackCount.toLocaleString()} tracks from talented Suno AI creators.`}
        image={genre.coverUrl}
        url={`/genre/${genre.slug}`}
        keywords={[genre.name, `${genre.name} AI music`, `${genre.name} Suno`, 'AI generated music', ...genre.relatedGenres || []]}
      />
      <BreadcrumbSchema items={breadcrumbItems} />
      <ItemListSchema
        name={`${genre.name} Tracks`}
        description={`Popular ${genre.name} AI-generated tracks on SunoVerse`}
        items={trackListItems}
      />

      {/* Hero Section */}
      <section className="relative min-h-[50vh] flex items-end overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0">
          <img
            src={genre.coverUrl}
            alt={genre.name}
            className="w-full h-full object-cover"
            loading="eager"
          />
          <div className={cn(
            'absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent'
          )} />
          <div className={cn(
            'absolute inset-0 bg-gradient-to-r',
            genre.color,
            'opacity-60'
          )} />
        </div>

        {/* Content */}
        <div className="container mx-auto px-4 pb-12 relative z-10">
          {/* Back Button */}
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-8"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>

          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <Music className="w-6 h-6 text-primary" />
                <span className="text-primary font-medium uppercase tracking-wider text-sm">Genre</span>
              </div>
              <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold mb-3">
                {genre.name}
              </h1>
              <p className="text-muted-foreground text-lg">
                {genre.trackCount.toLocaleString()} tracks
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Button
                size="lg"
                className="gap-2"
                onClick={handlePlayAll}
                disabled={tracks.length === 0}
              >
                <Play className="w-5 h-5 fill-current" />
                Play All
              </Button>
              <Button variant="outline" size="icon" className="h-11 w-11">
                <Heart className="w-5 h-5" />
              </Button>
              <Button variant="outline" size="icon" className="h-11 w-11">
                <Share2 className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-12 space-y-16">
        {/* About Section */}
        {genre.description && (
          <section>
            <h2 className="font-display text-2xl font-bold mb-4">About {genre.name}</h2>
            <p className="text-muted-foreground text-lg max-w-3xl leading-relaxed">
              {genre.description}
            </p>
          </section>
        )}

        {/* Popular Tracks */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-2xl font-bold">Popular Tracks</h2>
            <Link to={`/discover?genre=${genre.slug}`} className="text-primary hover:underline text-sm">
              View All →
            </Link>
          </div>
          
          {tracks.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <p>No tracks available for this genre yet.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {tracks.slice(0, 5).map((track, index) => {
                const isCurrentTrack = currentTrack?.id === track.id;
                return (
                  <div
                    key={track.id}
                    className={cn(
                      'group flex items-center gap-4 p-3 rounded-xl transition-colors cursor-pointer',
                      isCurrentTrack ? 'bg-primary/10' : 'hover:bg-card/50'
                    )}
                    onClick={() => playTrack(track)}
                  >
                    <span className="w-6 text-center text-muted-foreground text-sm">
                      {index + 1}
                    </span>
                    <div className="relative w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
                      <img
                        src={track.coverUrl}
                        alt={track.title}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                      <div className={cn(
                        'absolute inset-0 bg-black/40 flex items-center justify-center',
                        isCurrentTrack && isPlaying ? 'opacity-100' : 'opacity-0 group-hover:opacity-100',
                        'transition-opacity'
                      )}>
                        <Play className="w-5 h-5 fill-white text-white" />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={cn(
                        'font-medium truncate',
                        isCurrentTrack && 'text-primary'
                      )}>
                        {track.title}
                      </p>
                      <p className="text-sm text-muted-foreground truncate">
                        {track.artist}
                      </p>
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {track.plays >= 1000 ? `${(track.plays / 1000).toFixed(0)}K` : track.plays} plays
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Explore by Mood */}
        <section>
          <h2 className="font-display text-2xl font-bold mb-6">Explore by Mood</h2>
          <div className="flex flex-wrap gap-3">
            {genreMoods.map((mood) => mood && (
              <Link
                key={mood.name}
                to={`/discover?mood=${mood.name.toLowerCase()}`}
                className={cn(
                  'px-5 py-3 rounded-full text-sm font-medium transition-all',
                  mood.color,
                  'hover:scale-105 hover:shadow-lg'
                )}
              >
                <span className="mr-2">{mood.emoji}</span>
                {mood.name}
              </Link>
            ))}
          </div>
        </section>

        {/* Related Genres */}
        {relatedGenres && relatedGenres.length > 0 && (
          <section>
            <h2 className="font-display text-2xl font-bold mb-6">Related Genres</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {relatedGenres.map((relatedGenre) => (
                <Link
                  key={relatedGenre.id}
                  to={`/genre/${relatedGenre.slug}`}
                  className="group relative aspect-video rounded-xl overflow-hidden"
                >
                  <img
                    src={relatedGenre.coverUrl}
                    alt={relatedGenre.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    loading="lazy"
                  />
                  <div className={cn(
                    'absolute inset-0 bg-gradient-to-t from-background/90 via-background/50 to-transparent',
                  )} />
                  <div className="absolute inset-0 flex items-end p-4">
                    <div>
                      <h3 className="font-bold text-lg group-hover:text-primary transition-colors">
                        {relatedGenre.name}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {relatedGenre.trackCount.toLocaleString()} tracks
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </MainLayout>
  );
};

export default GenrePage;
