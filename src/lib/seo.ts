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
