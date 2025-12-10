import { useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import { CreatorHeader } from '@/components/creator/CreatorHeader';
import { CreatorTracks } from '@/components/creator/CreatorTracks';
import { CreatorStats } from '@/components/creator/CreatorStats';
import { creators, tracks } from '@/data/mockData';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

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

  useEffect(() => {
    if (creator) {
      document.title = `${creator.name} - SunoVerse`;
    }
  }, [creator]);

  if (!creator) {
    return (
      <MainLayout>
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

  return (
    <MainLayout>
      <div className="min-h-screen pb-32">
        {/* Back Button */}
        <div className="absolute top-20 left-4 z-20">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(-1)}
            className="bg-background/50 backdrop-blur-sm hover:bg-background/80"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </div>

        <CreatorHeader creator={creator} />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <CreatorStats tracks={creatorTracks} />
          <CreatorTracks tracks={creatorTracks} />
        </div>
      </div>
    </MainLayout>
  );
};

export default CreatorProfile;
