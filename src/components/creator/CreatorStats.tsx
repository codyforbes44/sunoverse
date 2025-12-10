import { Track } from '@/data/mockData';
import { TrendingUp, Heart, Music, Headphones } from 'lucide-react';

interface CreatorStatsProps {
  tracks: Track[];
}

const formatNumber = (num: number): string => {
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
  return num.toString();
};

export const CreatorStats = ({ tracks }: CreatorStatsProps) => {
  const totalPlays = tracks.reduce((sum, track) => sum + track.plays, 0);
  const totalLikes = tracks.reduce((sum, track) => sum + track.likes, 0);
  const avgPlays = tracks.length > 0 ? Math.round(totalPlays / tracks.length) : 0;

  const stats = [
    {
      label: 'Total Plays',
      value: formatNumber(totalPlays),
      icon: Headphones,
      color: 'text-neon-cyan',
      bgColor: 'bg-neon-cyan/10',
    },
    {
      label: 'Total Likes',
      value: formatNumber(totalLikes),
      icon: Heart,
      color: 'text-neon-magenta',
      bgColor: 'bg-neon-magenta/10',
    },
    {
      label: 'Tracks',
      value: tracks.length.toString(),
      icon: Music,
      color: 'text-neon-purple',
      bgColor: 'bg-neon-purple/10',
    },
    {
      label: 'Avg. Plays',
      value: formatNumber(avgPlays),
      icon: TrendingUp,
      color: 'text-neon-blue',
      bgColor: 'bg-neon-blue/10',
    },
  ];

  return (
    <div className="py-8 border-t border-border/50">
      <h2 className="text-2xl font-display font-bold text-foreground mb-6">Statistics</h2>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="bg-card/50 backdrop-blur-sm rounded-xl p-6 border border-border/50 hover:border-neon-cyan/30 transition-colors"
          >
            <div className={`${stat.bgColor} w-12 h-12 rounded-lg flex items-center justify-center mb-4`}>
              <stat.icon className={`w-6 h-6 ${stat.color}`} />
            </div>
            <p className="text-2xl font-bold text-foreground mb-1">{stat.value}</p>
            <p className="text-sm text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
