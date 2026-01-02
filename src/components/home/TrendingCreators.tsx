import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCreators } from '@/services/creatorService';
import { CreatorGridSkeleton } from '@/components/skeletons/CreatorCardSkeleton';
import { cn } from '@/lib/utils';

const formatFollowers = (followers: number): string => {
  if (followers >= 1000000) {
    return `${(followers / 1000000).toFixed(1)}M`;
  }
  if (followers >= 1000) {
    return `${(followers / 1000).toFixed(1)}K`;
  }
  return followers.toString();
};

const TrendingCreators: React.FC = () => {
  const navigate = useNavigate();
  const { data: creators, isLoading, error } = useCreators();

  if (isLoading) {
    return (
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold">Top Creators</h2>
              <p className="text-muted-foreground mt-1">Artists shaping the future of AI music</p>
            </div>
          </div>
          <CreatorGridSkeleton count={5} />
        </div>
      </section>
    );
  }

  if (error || !creators || creators.length === 0) {
    return (
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold">Top Creators</h2>
              <p className="text-muted-foreground mt-1">Artists shaping the future of AI music</p>
            </div>
          </div>
          <div className="text-center py-12 text-muted-foreground">
            <p>No creators available yet. Be the first to create!</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 bg-muted/30">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold">Top Creators</h2>
            <p className="text-muted-foreground mt-1">Artists shaping the future of AI music</p>
          </div>
          <Button variant="ghost" className="text-primary hover:text-primary/80">
            View All
          </Button>
        </div>

        {/* Creators Carousel */}
        <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide -mx-4 px-4">
          {creators.map((creator, index) => (
            <div
              key={creator.id}
              onClick={() => navigate(`/creator/${creator.id}`)}
              className={cn(
                'flex-shrink-0 w-[280px] bg-gradient-card rounded-2xl border border-border/30 overflow-hidden card-hover cursor-pointer group'
              )}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {/* Cover Image */}
              <div className="relative h-24 overflow-hidden">
                <img
                  src={creator.coverUrl}
                  alt={creator.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-card to-transparent" />
              </div>

              {/* Avatar & Content */}
              <div className="relative px-4 pb-4">
                <div className="absolute -top-8 left-4">
                  <div className="relative">
                    <img
                      src={creator.avatarUrl}
                      alt={creator.name}
                      className="w-16 h-16 rounded-full border-4 border-card object-cover"
                      loading="lazy"
                    />
                    {creator.verified && (
                      <div className="absolute -right-1 -bottom-1 bg-card rounded-full p-0.5">
                        <CheckCircle2 className="w-5 h-5 text-primary fill-primary/20" />
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-10">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                      {creator.name}
                    </h3>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{creator.bio}</p>

                  {/* Stats */}
                  <div className="flex items-center gap-4 mt-3 text-sm">
                    <div>
                      <span className="font-semibold text-foreground">{formatFollowers(creator.followers)}</span>
                      <span className="text-muted-foreground ml-1">followers</span>
                    </div>
                    <div>
                      <span className="font-semibold text-foreground">{creator.tracks}</span>
                      <span className="text-muted-foreground ml-1">tracks</span>
                    </div>
                  </div>

                  {/* Genres */}
                  {creator.genres.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {creator.genres.slice(0, 2).map((genre) => (
                        <span
                          key={genre}
                          className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-medium"
                        >
                          {genre}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Follow Button */}
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full mt-4 border-border/50 hover:border-primary/50 hover:bg-primary/10"
                  >
                    Follow
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TrendingCreators;
