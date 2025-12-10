import MainLayout from '@/components/layout/MainLayout';
import { ActivityFeed } from '@/components/social/ActivityFeed';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, TrendingUp, MessageSquare, Heart } from 'lucide-react';
import { tracks, creators } from '@/data/mockData';
import SEOHead from '@/components/seo/SEOHead';
import { BreadcrumbSchema } from '@/components/seo/StructuredData';
import { KEYWORDS } from '@/lib/seo';

const Community = () => {
  // Calculate some stats
  const totalPlays = tracks.reduce((sum, t) => sum + t.plays, 0);
  const totalLikes = tracks.reduce((sum, t) => sum + t.likes, 0);
  const totalFollowers = creators.reduce((sum, c) => sum + c.followers, 0);

  const formatNumber = (num: number): string => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(0)}K`;
    return num.toString();
  };

  return (
    <MainLayout>
      <SEOHead
        title="Community | Activity Feed & Trending"
        description="Join the SunoVerse community. See what's trending, discover new AI music creators, and connect with fellow music enthusiasts."
        image="/og/og-community.png"
        url="/community"
        keywords={KEYWORDS.community}
      />
      <BreadcrumbSchema items={[
        { name: 'Home', url: '/' },
        { name: 'Community', url: '/community' },
      ]} />
      
      <div className="min-h-screen py-8 pb-32">
        <div className="container mx-auto px-4">
          {/* Header */}
          <header className="mb-8">
            <h1 className="text-4xl font-display font-bold mb-2">Community</h1>
            <p className="text-muted-foreground">
              See what's happening in the SunoVerse community
            </p>
          </header>

          {/* Stats Grid */}
          <section aria-labelledby="stats-heading" className="mb-8">
            <h2 id="stats-heading" className="sr-only">Community Statistics</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card className="bg-card/50 border-border/50">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-neon-cyan/10">
                      <TrendingUp className="w-5 h-5 text-neon-cyan" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{formatNumber(totalPlays)}</p>
                      <p className="text-xs text-muted-foreground">Total Plays</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="bg-card/50 border-border/50">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-neon-magenta/10">
                      <Heart className="w-5 h-5 text-neon-magenta" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{formatNumber(totalLikes)}</p>
                      <p className="text-xs text-muted-foreground">Total Likes</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="bg-card/50 border-border/50">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-neon-purple/10">
                      <Users className="w-5 h-5 text-neon-purple" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{formatNumber(totalFollowers)}</p>
                      <p className="text-xs text-muted-foreground">Followers</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="bg-card/50 border-border/50">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-neon-blue/10">
                      <MessageSquare className="w-5 h-5 text-neon-blue" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{creators.length}</p>
                      <p className="text-xs text-muted-foreground">Creators</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </section>

          {/* Main Content */}
          <div className="grid md:grid-cols-3 gap-8">
            {/* Activity Feed */}
            <section aria-labelledby="activity-heading" className="md:col-span-2">
              <Card className="bg-card/50 border-border/50">
                <CardHeader>
                  <CardTitle id="activity-heading">Recent Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <ActivityFeed />
                </CardContent>
              </Card>
            </section>

            {/* Trending Tracks */}
            <aside aria-labelledby="trending-heading">
              <Card className="bg-card/50 border-border/50">
                <CardHeader>
                  <CardTitle id="trending-heading" className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-neon-cyan" aria-hidden="true" />
                    Trending Now
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ol className="space-y-3">
                    {tracks.slice(0, 5).map((track, index) => (
                      <li
                        key={track.id}
                        className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
                      >
                        <span className="text-lg font-bold text-muted-foreground w-6">
                          {index + 1}
                        </span>
                        <img
                          src={track.coverUrl}
                          alt={`${track.title} album cover`}
                          className="w-10 h-10 rounded object-cover"
                          loading="lazy"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate text-sm">{track.title}</p>
                          <p className="text-xs text-muted-foreground truncate">
                            {track.artist}
                          </p>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {formatNumber(track.plays)}
                        </span>
                      </li>
                    ))}
                  </ol>
                </CardContent>
              </Card>
            </aside>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default Community;
