import { useParams, useNavigate } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import { CreatorHeader } from '@/components/creator/CreatorHeader';
import { CreatorTracks } from '@/components/creator/CreatorTracks';
import { CreatorStats } from '@/components/creator/CreatorStats';
import { useCreator, useCreatorTracks } from '@/services/creatorService';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import SEOHead from '@/components/seo/SEOHead';
import { MusicGroupSchema, BreadcrumbSchema } from '@/components/seo/StructuredData';
import { KEYWORDS, getCanonicalUrl } from '@/lib/seo';

const CreatorProfileSkeleton = () => (
  <div className="min-h-screen pb-32">
    <div className="relative h-64 bg-gradient-to-b from-primary/20 to-background">
      <Skeleton className="absolute bottom-0 left-8 w-32 h-32 rounded-full translate-y-1/2" />
    </div>
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20">
      <Skeleton className="h-8 w-48 mb-2" />
      <Skeleton className="h-4 w-96 mb-6" />
      <div className="grid grid-cols-3 gap-4 max-w-md">
        <Skeleton className="h-20 rounded-lg" />
        <Skeleton className="h-20 rounded-lg" />
        <Skeleton className="h-20 rounded-lg" />
      </div>
    </div>
  </div>
);

const CreatorProfile = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: creator, isLoading: creatorLoading, error: creatorError } = useCreator(id);
  const { data: creatorTracks, isLoading: tracksLoading } = useCreatorTracks(id);

  const isLoading = creatorLoading || tracksLoading;
  const tracks = creatorTracks || [];

  if (isLoading) {
    return (
      <MainLayout>
        <SEOHead
          title="Loading Creator..."
          description="Loading AI music creator profile on SunoVerse."
          url={`/creator/${id}`}
        />
        <CreatorProfileSkeleton />
      </MainLayout>
    );
  }

  if (creatorError || !creator) {
    return (
      <MainLayout>
        <SEOHead
          title="Creator Not Found"
          description="The AI music creator you're looking for doesn't exist on SunoVerse."
          url={`/creator/${id}`}
          noindex={true}
        />
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
          <h1 className="text-4xl font-display font-bold mb-4">Creator Not Found</h1>
          <p className="text-muted-foreground mb-6">
            The creator you're looking for doesn't exist or has been removed.
          </p>
          <Button onClick={() => navigate('/')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </div>
      </MainLayout>
    );
  }

  const creatorUrl = `/creator/${creator.id}`;
  const creatorKeywords = [...KEYWORDS.creator, ...creator.genres];

  return (
    <MainLayout>
      <SEOHead
        title={`${creator.name} - AI Music Creator`}
        description={`Discover ${creator.name}'s AI-generated music on SunoVerse. ${tracks.length} tracks, ${creator.followers.toLocaleString()} followers. ${creator.genres.length > 0 ? `Genres: ${creator.genres.join(', ')}.` : ''}`}
        image={creator.avatarUrl || '/og/og-creator.png'}
        url={creatorUrl}
        type="profile"
        keywords={creatorKeywords}
      />
      <MusicGroupSchema
        name={creator.name}
        image={creator.avatarUrl}
        url={getCanonicalUrl(creatorUrl)}
        description={creator.bio}
        genre={creator.genres}
        numberOfTracks={tracks.length}
      />
      <BreadcrumbSchema items={[
        { name: 'Home', url: '/' },
        { name: 'Creators', url: '/discover' },
        { name: creator.name, url: creatorUrl },
      ]} />
      
      <article className="min-h-screen pb-32">
        {/* Back Button */}
        <nav className="absolute top-20 left-4 z-20" aria-label="Back navigation">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(-1)}
            className="bg-background/50 backdrop-blur-sm hover:bg-background/80"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </nav>

        <CreatorHeader creator={creator} />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <CreatorStats tracks={tracks} />
          <CreatorTracks tracks={tracks} />
        </div>
      </article>
    </MainLayout>
  );
};

export default CreatorProfile;
