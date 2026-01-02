import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Track, Genre, Creator } from '@/data/mockData';
import { SunoTrack, transformToTrack } from './trackService';

// Static genre definitions with metadata
const genreMetadata: Record<string, Omit<Genre, 'id' | 'trackCount'>> = {
  'electronic': {
    name: 'Electronic',
    slug: 'electronic',
    coverUrl: 'https://images.unsplash.com/photo-1571330735066-03aaa9429d89?w=400',
    color: 'from-neon-cyan/30 to-neon-purple/30',
    description: 'Explore the cutting edge of AI-generated electronic music. From pulsing synths to ethereal soundscapes.',
    relatedGenres: ['ambient', 'lo-fi', 'pop'],
    featuredMoods: ['Energetic', 'Chill', 'Dreamy'],
  },
  'hip-hop': {
    name: 'Hip Hop',
    slug: 'hip-hop',
    coverUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400',
    color: 'from-neon-purple/30 to-neon-magenta/30',
    description: 'AI meets the streets with innovative hip hop beats and creative samples.',
    relatedGenres: ['lo-fi', 'pop', 'electronic'],
    featuredMoods: ['Energetic', 'Dark', 'Happy'],
  },
  'pop': {
    name: 'Pop',
    slug: 'pop',
    coverUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400',
    color: 'from-neon-magenta/30 to-neon-cyan/30',
    description: 'Catchy hooks and memorable melodies powered by AI.',
    relatedGenres: ['electronic', 'hip-hop', 'rock'],
    featuredMoods: ['Happy', 'Energetic', 'Romantic'],
  },
  'lo-fi': {
    name: 'Lo-Fi',
    slug: 'lo-fi',
    coverUrl: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=400',
    color: 'from-neon-blue/30 to-neon-cyan/30',
    description: 'Chill beats to study and relax to with warm vinyl crackles.',
    relatedGenres: ['hip-hop', 'ambient', 'jazz'],
    featuredMoods: ['Chill', 'Dreamy', 'Relaxed'],
  },
  'rock': {
    name: 'Rock',
    slug: 'rock',
    coverUrl: 'https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=400',
    color: 'from-destructive/30 to-neon-purple/30',
    description: 'AI-powered rock with driving guitar riffs and thunderous drums.',
    relatedGenres: ['pop', 'electronic', 'classical'],
    featuredMoods: ['Energetic', 'Dark', 'Happy'],
  },
  'jazz': {
    name: 'Jazz',
    slug: 'jazz',
    coverUrl: 'https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=400',
    color: 'from-amber-500/30 to-neon-purple/30',
    description: 'Sophisticated jazz explorations with complex harmonies.',
    relatedGenres: ['lo-fi', 'classical', 'ambient'],
    featuredMoods: ['Chill', 'Romantic', 'Dreamy'],
  },
  'classical': {
    name: 'Classical',
    slug: 'classical',
    coverUrl: 'https://images.unsplash.com/photo-1507838153414-b4b713384a76?w=400',
    color: 'from-neon-cyan/30 to-emerald-500/30',
    description: 'AI-composed classical music with orchestral arrangements.',
    relatedGenres: ['ambient', 'jazz', 'rock'],
    featuredMoods: ['Dreamy', 'Romantic', 'Chill'],
  },
  'ambient': {
    name: 'Ambient',
    slug: 'ambient',
    coverUrl: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=400',
    color: 'from-neon-purple/30 to-neon-blue/30',
    description: 'Immersive soundscapes for focus and relaxation.',
    relatedGenres: ['electronic', 'classical', 'lo-fi'],
    featuredMoods: ['Dreamy', 'Chill', 'Relaxed'],
  },
};

// Moods data
export const moods = [
  { name: 'Energetic', emoji: '⚡', color: 'bg-neon-cyan/20' },
  { name: 'Chill', emoji: '🌙', color: 'bg-neon-purple/20' },
  { name: 'Happy', emoji: '☀️', color: 'bg-amber-500/20' },
  { name: 'Dark', emoji: '🖤', color: 'bg-slate-800/40' },
  { name: 'Romantic', emoji: '💜', color: 'bg-neon-magenta/20' },
  { name: 'Dreamy', emoji: '✨', color: 'bg-neon-blue/20' },
  { name: 'Relaxed', emoji: '🍃', color: 'bg-emerald-500/20' },
  { name: 'Intense', emoji: '🔥', color: 'bg-destructive/20' },
];

// Helper to normalize genre/style to slug
const normalizeToSlug = (style: string): string => {
  return style.toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '');
};

// Get genre metadata with fallback
const getGenreMetadata = (slug: string): Omit<Genre, 'id' | 'trackCount'> => {
  return genreMetadata[slug] || {
    name: slug.charAt(0).toUpperCase() + slug.slice(1).replace(/-/g, ' '),
    slug,
    coverUrl: 'https://images.unsplash.com/photo-1571330735066-03aaa9429d89?w=400',
    color: 'from-primary/30 to-secondary/30',
    description: `Discover AI-generated ${slug} music on SunoVerse.`,
    relatedGenres: [],
    featuredMoods: ['Chill', 'Energetic'],
  };
};

// Fetch all genres dynamically from database tracks
export function useGenres() {
  return useQuery({
    queryKey: ['genres'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('suno_tracks')
        .select('style')
        .eq('status', 'complete');

      if (error) {
        console.error('Error fetching genres:', error);
        throw error;
      }

      // Count tracks per genre/style
      const genreCounts: Record<string, number> = {};
      (data || []).forEach(track => {
        const style = track.style || 'Other';
        const slug = normalizeToSlug(style);
        genreCounts[slug] = (genreCounts[slug] || 0) + 1;
      });

      // Build genre list
      const genres: Genre[] = Object.entries(genreCounts)
        .map(([slug, count], index) => ({
          id: String(index + 1),
          trackCount: count,
          ...getGenreMetadata(slug),
        }))
        .sort((a, b) => b.trackCount - a.trackCount);

      // If no database genres, return static defaults
      if (genres.length === 0) {
        return Object.entries(genreMetadata).map(([slug, data], index) => ({
          id: String(index + 1),
          trackCount: 0,
          ...data,
        }));
      }

      return genres;
    },
  });
}

// Fetch a single genre by slug
export function useGenre(slug: string | undefined) {
  return useQuery({
    queryKey: ['genre', slug],
    queryFn: async () => {
      if (!slug) return null;

      const { data, error } = await supabase
        .from('suno_tracks')
        .select('style')
        .eq('status', 'complete');

      if (error) {
        console.error('Error fetching genre:', error);
        throw error;
      }

      // Count tracks for this genre
      const matchingTracks = (data || []).filter(track => {
        const trackSlug = normalizeToSlug(track.style || '');
        return trackSlug === slug;
      });

      // Check if we have this genre in metadata or tracks
      if (matchingTracks.length === 0 && !genreMetadata[slug]) {
        return null;
      }

      const metadata = getGenreMetadata(slug);
      return {
        id: slug,
        trackCount: matchingTracks.length,
        ...metadata,
      } as Genre;
    },
    enabled: !!slug,
  });
}

// Fetch tracks by genre/style
export function useTracksByGenre(genreSlug: string | undefined) {
  return useQuery({
    queryKey: ['tracks', 'genre', genreSlug],
    queryFn: async () => {
      if (!genreSlug) return [];

      const { data, error } = await supabase
        .from('suno_tracks')
        .select('*')
        .eq('status', 'complete')
        .order('plays', { ascending: false });

      if (error) {
        console.error('Error fetching genre tracks:', error);
        throw error;
      }

      // Filter tracks that match this genre slug
      const genreMeta = getGenreMetadata(genreSlug);
      const tracks = (data as SunoTrack[])
        .filter(track => {
          const trackSlug = normalizeToSlug(track.style || '');
          // Match by slug or by name (case insensitive)
          return trackSlug === genreSlug || 
                 (track.style?.toLowerCase() === genreMeta.name.toLowerCase());
        })
        .map(transformToTrack);

      return tracks;
    },
    enabled: !!genreSlug,
  });
}

// Fetch creators associated with a genre
export function useCreatorsByGenre(genreSlug: string | undefined) {
  return useQuery({
    queryKey: ['creators', 'genre', genreSlug],
    queryFn: async () => {
      if (!genreSlug) return [];

      // Since we don't have creator_id on tracks, we'll return an empty array
      // This would need to be updated once proper creator associations exist
      return [] as Creator[];
    },
    enabled: !!genreSlug,
  });
}

// Get related genres based on a genre slug
export function useRelatedGenres(slug: string | undefined) {
  const { data: allGenres } = useGenres();

  return useQuery({
    queryKey: ['genres', 'related', slug],
    queryFn: async () => {
      if (!slug || !allGenres) return [];

      const metadata = getGenreMetadata(slug);
      const relatedSlugs = metadata.relatedGenres || [];

      return allGenres.filter(g => relatedSlugs.includes(g.slug));
    },
    enabled: !!slug && !!allGenres,
  });
}

// Export static data for components that need it
export { genreMetadata };
