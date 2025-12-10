// SEO Configuration for SunoVerse
export const SEO_CONFIG = {
  siteName: 'SunoVerse',
  siteUrl: 'https://sunoverse.app',
  defaultTitle: 'SunoVerse - AI Music Streaming Platform',
  titleTemplate: '%s | SunoVerse',
  defaultDescription: 'Discover, create, and stream AI-generated music from creators worldwide. Experience the future of music with SunoVerse - the premier platform for Suno AI music.',
  defaultImage: '/og/og-home.png',
  twitterHandle: '@SunoVerse',
  locale: 'en_US',
  themeColor: '#00d4ff',
};

export const KEYWORDS = {
  base: ['AI music', 'Suno', 'music streaming', 'AI generated music', 'music discovery', 'AI creators', 'music platform'],
  discover: ['browse AI music', 'music genres', 'discover new music', 'AI tracks', 'music exploration', 'trending AI music'],
  community: ['AI music community', 'music creators', 'music social', 'activity feed', 'trending tracks'],
  library: ['music library', 'playlists', 'favorites', 'saved music', 'personal collection'],
  creator: ['AI music creator', 'music artist', 'Suno creator', 'AI musician', 'music producer'],
  track: ['AI song', 'AI track', 'generated music', 'Suno song', 'AI composition'],
  genres: {
    electronic: ['electronic music', 'EDM', 'synth music', 'AI electronic', 'digital music', 'synthesizer'],
    'hip-hop': ['hip hop music', 'rap', 'beats', 'AI hip hop', 'urban music', 'trap'],
    pop: ['pop music', 'popular music', 'AI pop', 'catchy music', 'mainstream music'],
    'lo-fi': ['lo-fi music', 'lofi hip hop', 'chill beats', 'study music', 'relaxing beats'],
    rock: ['rock music', 'guitar music', 'AI rock', 'alternative rock', 'indie rock'],
    jazz: ['jazz music', 'smooth jazz', 'AI jazz', 'jazz fusion', 'contemporary jazz'],
    classical: ['classical music', 'orchestral music', 'AI classical', 'piano music', 'symphony'],
    ambient: ['ambient music', 'atmospheric music', 'meditation music', 'soundscapes', 'relaxation music'],
  },
};

export const getPageTitle = (title?: string): string => {
  if (!title) return SEO_CONFIG.defaultTitle;
  return SEO_CONFIG.titleTemplate.replace('%s', title);
};

export const getCanonicalUrl = (path: string): string => {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${SEO_CONFIG.siteUrl}${cleanPath}`;
};

export const getOgImageUrl = (image?: string): string => {
  if (!image) return `${SEO_CONFIG.siteUrl}${SEO_CONFIG.defaultImage}`;
  if (image.startsWith('http')) return image;
  return `${SEO_CONFIG.siteUrl}${image.startsWith('/') ? image : `/${image}`}`;
};
