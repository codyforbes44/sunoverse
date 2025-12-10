import { Creator } from '@/data/mockData';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, Users, Music, Share2 } from 'lucide-react';
import { useFollow } from '@/hooks/useFollow';
import { useAuth } from '@/contexts/AuthContext';

interface CreatorHeaderProps {
  creator: Creator;
}

const formatNumber = (num: number): string => {
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
  return num.toString();
};

export const CreatorHeader = ({ creator }: CreatorHeaderProps) => {
  const { user } = useAuth();
  // For mock data, we use the creator.id - in production this would be a real user_id
  const { isFollowing, followerCount, toggleFollow, loading } = useFollow(undefined);
  
  // Use mock follower count for now
  const displayFollowers = creator.followers;

  return (
    <div className="relative">
      {/* Cover Image */}
      <div className="h-64 md:h-80 relative overflow-hidden">
        <img
          src={creator.coverUrl}
          alt={`${creator.name} cover`}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
      </div>

      {/* Profile Info */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-24 relative z-10">
        <div className="flex flex-col md:flex-row items-start md:items-end gap-6">
          {/* Avatar */}
          <div className="relative">
            <img
              src={creator.avatarUrl}
              alt={creator.name}
              className="w-32 h-32 md:w-40 md:h-40 rounded-full border-4 border-background object-cover shadow-glow"
            />
            {creator.verified && (
              <div className="absolute bottom-2 right-2 bg-neon-cyan rounded-full p-1">
                <CheckCircle2 className="w-5 h-5 text-background" />
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground">
                {creator.name}
              </h1>
              {creator.verified && (
                <Badge className="bg-neon-cyan/20 text-neon-cyan border-neon-cyan/30">
                  Verified Creator
                </Badge>
              )}
            </div>
            
            <p className="text-muted-foreground text-lg mb-4 max-w-2xl">
              {creator.bio}
            </p>

            {/* Stats */}
            <div className="flex items-center gap-6 mb-4">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Users className="w-4 h-4" />
                <span className="font-semibold text-foreground">{formatNumber(displayFollowers)}</span>
                <span>Followers</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Music className="w-4 h-4" />
                <span className="font-semibold text-foreground">{creator.tracks}</span>
                <span>Tracks</span>
              </div>
            </div>

            {/* Genres */}
            <div className="flex flex-wrap gap-2 mb-4">
              {creator.genres.map((genre) => (
                <Badge 
                  key={genre} 
                  variant="outline"
                  className="border-neon-purple/30 text-neon-purple"
                >
                  {genre}
                </Badge>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button
              onClick={toggleFollow}
              disabled={loading}
              className={isFollowing 
                ? "bg-muted hover:bg-muted/80 text-foreground" 
                : "bg-gradient-to-r from-neon-cyan to-neon-purple hover:opacity-90"
              }
            >
              {isFollowing ? 'Following' : 'Follow'}
            </Button>
            <Button variant="outline" size="icon">
              <Share2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
