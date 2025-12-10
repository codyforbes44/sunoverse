import { useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import { CreatorHeader } from '@/components/creator/CreatorHeader';
import { CreatorTracks } from '@/components/creator/CreatorTracks';
import { CreatorStats } from '@/components/creator/CreatorStats';
import { creators, tracks } from '@/data/mockData';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import SEOHead from '@/components/seo/SEOHead';
import { MusicGroupSchema, BreadcrumbSchema } from '@/components/seo/StructuredData';
import { KEYWORDS, getCanonicalUrl } from '@/lib/seo';

const CreatorProfile = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const creator = useMemo(() => 
    creators.find(c => c.id === id),
    [id]
  );

  const creatorTracks = useMemo(() => 
    tracks.filter(t => t.artistId === id),
    [id]
  );

  if (!creator) {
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
  const totalPlays = creatorTracks.reduce((sum, t) => sum + t.plays, 0);

  return (
    <MainLayout>
      <SEOHead
        title={`${creator.name} - AI Music Creator`}
        description={`Discover ${creator.name}'s AI-generated music on SunoVerse. ${creatorTracks.length} tracks, ${creator.followers.toLocaleString()} followers. Genres: ${creator.genres.join(', ')}.`}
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
        numberOfTracks={creatorTracks.length}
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
          <CreatorStats tracks={creatorTracks} />
          <CreatorTracks tracks={creatorTracks} />
        </div>
      </article>
    </MainLayout>
  );
};

export default CreatorProfile;
