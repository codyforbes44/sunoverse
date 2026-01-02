import MainLayout from '@/components/layout/MainLayout';
import HeroSection from '@/components/home/HeroSection';
import FeaturedTracks from '@/components/home/FeaturedTracks';
import TrendingCreators from '@/components/home/TrendingCreators';
import GenreGrid from '@/components/home/GenreGrid';
import MoodSection from '@/components/home/MoodSection';
import SEOHead from '@/components/seo/SEOHead';
import { OrganizationSchema, WebSiteSchema, ItemListSchema } from '@/components/seo/StructuredData';
import { KEYWORDS } from '@/lib/seo';
import { useTopTracks } from '@/services/trackService';

const Index = () => {
  const { data: topTracks = [] } = useTopTracks(10);

  // Format tracks for structured data
  const structuredTracks = topTracks.map((track, index) => ({
    name: track.title,
    url: `/track/${track.id}`,
    image: track.coverUrl,
    position: index + 1,
  }));

  return (
    <MainLayout>
      <SEOHead
        title="AI Music Streaming Platform | Discover AI-Generated Music"
        description="Discover, create, and stream AI-generated music from creators worldwide. Experience the future of music with SunoVerse - featuring 50K+ AI tracks from 1000+ creators."
        image="/og/og-home.png"
        url="/"
        keywords={KEYWORDS.base}
      />
      <OrganizationSchema />
      <WebSiteSchema />
      <ItemListSchema 
        name="Featured AI Tracks"
        description="Top AI-generated music tracks on SunoVerse"
        items={structuredTracks}
      />
      <HeroSection />
      <FeaturedTracks />
      <TrendingCreators />
      <MoodSection />
      <GenreGrid />
    </MainLayout>
  );
};

export default Index;
