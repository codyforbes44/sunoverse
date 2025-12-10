import { useActivityFeed } from '@/hooks/useActivityFeed';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Activity, User, Music } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export const ActivityFeed = () => {
  const { activities, loading } = useActivityFeed();

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <Activity className="w-5 h-5 text-neon-cyan" />
          <h3 className="text-lg font-semibold">Activity Feed</h3>
        </div>
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="animate-pulse flex gap-3 p-3">
            <div className="w-10 h-10 rounded-full bg-muted" />
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-muted rounded w-3/4" />
              <div className="h-3 bg-muted rounded w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (activities.length === 0) {
    return (
      <div className="text-center py-8">
        <Music className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
        <p className="text-muted-foreground">No recent activity</p>
        <p className="text-sm text-muted-foreground">Start listening to see activity here!</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center gap-2 mb-4">
        <Activity className="w-5 h-5 text-neon-cyan" />
        <h3 className="text-lg font-semibold">Activity Feed</h3>
      </div>

      <ScrollArea className="h-[400px] pr-4">
        <div className="space-y-3">
          {activities.map((activity) => (
            <div
              key={activity.id}
              className="flex items-center gap-3 p-3 rounded-lg bg-card/30 border border-border/30 hover:border-neon-cyan/30 transition-colors"
            >
              <Avatar className="w-10 h-10">
                <AvatarImage src={activity.profile?.avatar_url || undefined} />
                <AvatarFallback className="bg-neon-purple/20">
                  <User className="w-5 h-5 text-neon-purple" />
                </AvatarFallback>
              </Avatar>

              <div className="flex-1 min-w-0">
                <p className="text-sm">
                  <span className="font-medium text-foreground">
                    {activity.profile?.display_name || 'Someone'}
                  </span>
                  <span className="text-muted-foreground"> listened to </span>
                  <span className="font-medium text-neon-cyan">
                    {activity.track?.title}
                  </span>
                </p>
                <p className="text-xs text-muted-foreground">
                  {activity.track?.artist} • {formatDistanceToNow(new Date(activity.played_at), { addSuffix: true })}
                </p>
              </div>

              {activity.track?.coverUrl && (
                <img
                  src={activity.track.coverUrl}
                  alt={activity.track.title}
                  className="w-10 h-10 rounded object-cover"
                />
              )}
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
};
