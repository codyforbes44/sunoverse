import { Helmet } from 'react-helmet-async';
import { SEO_CONFIG, getPageTitle, getCanonicalUrl, getOgImageUrl, KEYWORDS } from '@/lib/seo';

interface SEOHeadProps {
  title?: string;
  description?: string;
  image?: string;
  url?: string;
  type?: 'website' | 'article' | 'music.song' | 'profile';
  noindex?: boolean;
  keywords?: string[];
  children?: React.ReactNode;
}

export const SEOHead = ({
  title,
  description = SEO_CONFIG.defaultDescription,
  image,
  url = '/',
  type = 'website',
  noindex = false,
  keywords = KEYWORDS.base,
  children,
}: SEOHeadProps) => {
  const fullTitle = getPageTitle(title);
  const canonicalUrl = getCanonicalUrl(url);
  const ogImage = getOgImageUrl(image);
  const allKeywords = [...new Set([...keywords, ...KEYWORDS.base])].join(', ');

  return (
    <Helmet>
      {/* Primary Meta Tags */}
      <title>{fullTitle}</title>
      <meta name="title" content={fullTitle} />
      <meta name="description" content={description} />
      <meta name="keywords" content={allKeywords} />
      <link rel="canonical" href={canonicalUrl} />
      
      {/* Robots */}
      {noindex ? (
        <meta name="robots" content="noindex, nofollow" />
      ) : (
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
      )}

      {/* Open Graph / Facebook */}
      <meta property="og:type" content={type} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:site_name" content={SEO_CONFIG.siteName} />
      <meta property="og:locale" content={SEO_CONFIG.locale} />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content={canonicalUrl} />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />
      <meta name="twitter:site" content={SEO_CONFIG.twitterHandle} />
      <meta name="twitter:creator" content={SEO_CONFIG.twitterHandle} />

      {/* Additional children (structured data, etc.) */}
      {children}
    </Helmet>
  );
};

export default SEOHead;
