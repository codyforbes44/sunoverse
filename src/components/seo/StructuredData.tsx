import { Helmet } from 'react-helmet-async';
import { SEO_CONFIG } from '@/lib/seo';

// Organization Schema
export const OrganizationSchema = () => {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SEO_CONFIG.siteName,
    url: SEO_CONFIG.siteUrl,
    logo: `${SEO_CONFIG.siteUrl}/pwa-512x512.png`,
    description: SEO_CONFIG.defaultDescription,
    sameAs: [
      `https://twitter.com/${SEO_CONFIG.twitterHandle.replace('@', '')}`,
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      url: `${SEO_CONFIG.siteUrl}/support`,
    },
  };

  return (
    <Helmet>
      <script type="application/ld+json">{JSON.stringify(schema)}</script>
    </Helmet>
  );
};

// WebSite Schema with SearchAction
export const WebSiteSchema = () => {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SEO_CONFIG.siteName,
    url: SEO_CONFIG.siteUrl,
    description: SEO_CONFIG.defaultDescription,
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SEO_CONFIG.siteUrl}/discover?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };

  return (
    <Helmet>
      <script type="application/ld+json">{JSON.stringify(schema)}</script>
    </Helmet>
  );
};

// MusicRecording Schema for Tracks
interface MusicRecordingSchemaProps {
  name: string;
  artist: string;
  duration: number;
  datePublished: string;
  image: string;
  url: string;
  genre?: string;
  plays?: number;
}

export const MusicRecordingSchema = ({
  name,
  artist,
  duration,
  datePublished,
  image,
  url,
  genre,
  plays,
}: MusicRecordingSchemaProps) => {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'MusicRecording',
    name,
    byArtist: {
      '@type': 'MusicGroup',
      name: artist,
    },
    duration: `PT${Math.floor(duration / 60)}M${duration % 60}S`,
    datePublished,
    image,
    url,
    ...(genre && { genre }),
    ...(plays && { interactionStatistic: {
      '@type': 'InteractionCounter',
      interactionType: 'https://schema.org/ListenAction',
      userInteractionCount: plays,
    }}),
  };

  return (
    <Helmet>
      <script type="application/ld+json">{JSON.stringify(schema)}</script>
    </Helmet>
  );
};

// MusicGroup Schema for Creators
interface MusicGroupSchemaProps {
  name: string;
  image: string;
  url: string;
  description?: string;
  genre?: string[];
  numberOfTracks?: number;
}

export const MusicGroupSchema = ({
  name,
  image,
  url,
  description,
  genre,
  numberOfTracks,
}: MusicGroupSchemaProps) => {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'MusicGroup',
    name,
    image,
    url,
    ...(description && { description }),
    ...(genre && { genre }),
    ...(numberOfTracks && { 
      track: {
        '@type': 'ItemList',
        numberOfItems: numberOfTracks,
      }
    }),
  };

  return (
    <Helmet>
      <script type="application/ld+json">{JSON.stringify(schema)}</script>
    </Helmet>
  );
};

// BreadcrumbList Schema
interface BreadcrumbItem {
  name: string;
  url: string;
}

interface BreadcrumbSchemaProps {
  items: BreadcrumbItem[];
}

export const BreadcrumbSchema = ({ items }: BreadcrumbSchemaProps) => {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url.startsWith('http') ? item.url : `${SEO_CONFIG.siteUrl}${item.url}`,
    })),
  };

  return (
    <Helmet>
      <script type="application/ld+json">{JSON.stringify(schema)}</script>
    </Helmet>
  );
};

// ItemList Schema for track listings
interface ItemListSchemaProps {
  name: string;
  description?: string;
  items: Array<{
    name: string;
    url: string;
    image?: string;
    position: number;
  }>;
}

export const ItemListSchema = ({ name, description, items }: ItemListSchemaProps) => {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    ...(description && { description }),
    numberOfItems: items.length,
    itemListElement: items.map((item) => ({
      '@type': 'ListItem',
      position: item.position,
      item: {
        '@type': 'MusicRecording',
        name: item.name,
        url: item.url.startsWith('http') ? item.url : `${SEO_CONFIG.siteUrl}${item.url}`,
        ...(item.image && { image: item.image }),
      },
    })),
  };

  return (
    <Helmet>
      <script type="application/ld+json">{JSON.stringify(schema)}</script>
    </Helmet>
  );
};
