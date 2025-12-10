import { useEffect } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import { ActivityFeed } from '@/components/social/ActivityFeed';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, TrendingUp, MessageSquare, Heart } from 'lucide-react';
import { tracks, creators } from '@/data/mockData';

const Community = () => {
  useEffect(() => {
    document.title = 'Community - SunoVerse';
  }, []);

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
      <div className="min-h-screen py-8 pb-32">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-display font-bold mb-2">Community</h1>
            <p className="text-muted-foreground">
              See what's happening in the SunoVerse community
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <Card className="bg-card/50 border-border/50">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-neon-cyan/10">
                    <TrendingUp className="w-5 h-5 text-neon-cyan" />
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
                    <Heart className="w-5 h-5 text-neon-magenta" />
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
                    <Users className="w-5 h-5 text-neon-purple" />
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
                    <MessageSquare className="w-5 h-5 text-neon-blue" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{creators.length}</p>
                    <p className="text-xs text-muted-foreground">Creators</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="grid md:grid-cols-3 gap-8">
            {/* Activity Feed */}
            <div className="md:col-span-2">
              <Card className="bg-card/50 border-border/50">
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <ActivityFeed />
                </CardContent>
              </Card>
            </div>

            {/* Trending Tracks */}
            <div>
              <Card className="bg-card/50 border-border/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-neon-cyan" />
                    Trending Now
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {tracks.slice(0, 5).map((track, index) => (
                      <div
                        key={track.id}
                        className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
                      >
                        <span className="text-lg font-bold text-muted-foreground w-6">
                          {index + 1}
                        </span>
                        <img
                          src={track.coverUrl}
                          alt={track.title}
                          className="w-10 h-10 rounded object-cover"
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
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default Community;
