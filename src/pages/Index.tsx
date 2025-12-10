import { useEffect } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import HeroSection from '@/components/home/HeroSection';
import FeaturedTracks from '@/components/home/FeaturedTracks';
import TrendingCreators from '@/components/home/TrendingCreators';
import GenreGrid from '@/components/home/GenreGrid';
import MoodSection from '@/components/home/MoodSection';

const Index = () => {
  useEffect(() => {
    document.title = 'SunoVerse - AI Music Streaming Platform | Discover AI-Generated Music';
  }, []);

  return (
    <MainLayout>
      <HeroSection />
      <FeaturedTracks />
      <TrendingCreators />
      <MoodSection />
      <GenreGrid />
    </MainLayout>
  );
};

export default Index;
