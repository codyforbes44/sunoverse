import React from 'react';
import MainLayout from '@/components/layout/MainLayout';
import { SEOHead } from '@/components/seo/SEOHead';
import { useMoodRadio, MoodConfig } from '@/hooks/useMoodRadio';
import { usePlayer } from '@/contexts/PlayerContext';
import { cn } from '@/lib/utils';
import { Radio, Play, Pause, RefreshCw, Sparkles, Music2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

const MoodCard: React.FC<{
  mood: MoodConfig;
  isActive: boolean;
  isLoading: boolean;
  onSelect: () => void;
}> = ({ mood, isActive, isLoading, onSelect }) => {
  return (
    <Card
      onClick={onSelect}
      className={cn(
        'group relative overflow-hidden cursor-pointer transition-all duration-500',
        'border border-border/30 hover:border-primary/50',
        'bg-gradient-to-br p-6 md:p-8',
        mood.color,
        isActive && 'ring-2 ring-primary shadow-lg shadow-primary/20'
      )}
    >
      {/* Animated background glow */}
      <div className={cn(
        'absolute inset-0 opacity-0 transition-opacity duration-500',
        'bg-gradient-to-br from-primary/20 to-transparent',
        'group-hover:opacity-100',
        isActive && 'opacity-100'
      )} />
      
      {/* Active indicator */}
      {isActive && (
        <div className="absolute top-4 right-4 flex items-center gap-2 text-primary">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
            <span className="relative inline-flex rounded-full h-3 w-3 bg-primary" />
          </span>
          <span className="text-xs font-medium">LIVE</span>
        </div>
      )}

      <div className="relative z-10 flex flex-col items-center text-center gap-4">
        <span className="text-5xl md:text-6xl transition-transform duration-300 group-hover:scale-110">
          {mood.emoji}
        </span>
        <div>
          <h3 className="font-display text-xl md:text-2xl font-bold text-foreground">
            {mood.name}
          </h3>
          <p className="text-sm text-muted-foreground mt-1">
            {mood.description}
          </p>
        </div>
        
        <Button
          variant={isActive ? 'default' : 'outline'}
          size="sm"
          className={cn(
            'mt-2 gap-2 transition-all',
            isActive ? 'bg-primary hover:bg-primary/90' : 'hover:bg-primary/10'
          )}
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <RefreshCw className="h-4 w-4 animate-spin" />
              Loading...
            </>
          ) : isActive ? (
            <>
              <Pause className="h-4 w-4" />
              Playing
            </>
          ) : (
            <>
              <Play className="h-4 w-4" />
              Start Radio
            </>
          )}
        </Button>
      </div>
    </Card>
  );
};

const NowPlayingBanner: React.FC<{
  mood: MoodConfig;
  onRefresh: () => void;
  onStop: () => void;
}> = ({ mood, onRefresh, onStop }) => {
  const { currentTrack, isPlaying } = usePlayer();

  return (
    <div className={cn(
      'relative rounded-2xl overflow-hidden p-6 md:p-8 mb-8',
      'bg-gradient-to-r border border-border/30',
      mood.color
    )}>
      {/* Animated waves background */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background/80 to-transparent" />
      </div>

      <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className={cn(
            'flex items-center justify-center w-16 h-16 rounded-xl',
            'bg-background/30 backdrop-blur-sm'
          )}>
            <span className="text-4xl">{mood.emoji}</span>
          </div>
          
          <div>
            <div className="flex items-center gap-2 text-primary mb-1">
              <Radio className="h-4 w-4" />
              <span className="text-sm font-medium uppercase tracking-wider">Now Playing</span>
            </div>
            <h2 className="font-display text-2xl md:text-3xl font-bold">
              {mood.name} Radio
            </h2>
            {currentTrack && (
              <p className="text-muted-foreground mt-1 flex items-center gap-2">
                <Music2 className="h-4 w-4" />
                {currentTrack.title} • {currentTrack.artist}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={onRefresh}
            className="gap-2 hover:bg-background/50"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={onStop}
          >
            Stop Radio
          </Button>
        </div>
      </div>
    </div>
  );
};

const MoodRadio: React.FC = () => {
  const {
    activeMood,
    isLoading,
    moodConfigs,
    startRadio,
    stopRadio,
    refreshRadio,
  } = useMoodRadio();

  const handleMoodSelect = (mood: MoodConfig) => {
    if (activeMood?.id === mood.id) {
      stopRadio();
    } else {
      startRadio(mood);
    }
  };

  return (
    <MainLayout>
      <SEOHead
        title="Mood Radio | SunoVerse"
        description="Auto-generated continuous playlists based on your mood. Choose from Chill, Energetic, Focus, and more."
        url="/mood-radio"
      />

      <div className="container mx-auto px-4 py-8 md:py-12">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-4">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium text-primary">AI-Powered Radio</span>
          </div>
          <h1 className="font-display text-4xl md:text-5xl font-bold mb-4">
            Mood Radio
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Select a mood and let AI curate the perfect continuous playlist for you.
            Sit back, relax, and enjoy endless music tailored to how you feel.
          </p>
        </div>

        {/* Active Radio Banner */}
        {activeMood && (
          <NowPlayingBanner
            mood={activeMood}
            onRefresh={refreshRadio}
            onStop={stopRadio}
          />
        )}

        {/* Mood Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {moodConfigs.map((mood) => (
            <MoodCard
              key={mood.id}
              mood={mood}
              isActive={activeMood?.id === mood.id}
              isLoading={isLoading && activeMood?.id === mood.id}
              onSelect={() => handleMoodSelect(mood)}
            />
          ))}
        </div>

        {/* Feature highlights */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center p-6 rounded-xl bg-muted/20 border border-border/30">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 mb-4">
              <Sparkles className="h-6 w-6 text-primary" />
            </div>
            <h3 className="font-semibold mb-2">AI-Curated</h3>
            <p className="text-sm text-muted-foreground">
              Intelligent track selection based on mood tags and listening patterns
            </p>
          </div>
          <div className="text-center p-6 rounded-xl bg-muted/20 border border-border/30">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 mb-4">
              <Radio className="h-6 w-6 text-primary" />
            </div>
            <h3 className="font-semibold mb-2">Continuous Play</h3>
            <p className="text-sm text-muted-foreground">
              Non-stop music that flows seamlessly from track to track
            </p>
          </div>
          <div className="text-center p-6 rounded-xl bg-muted/20 border border-border/30">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 mb-4">
              <RefreshCw className="h-6 w-6 text-primary" />
            </div>
            <h3 className="font-semibold mb-2">Refresh Anytime</h3>
            <p className="text-sm text-muted-foreground">
              Get a fresh mix whenever you want with a single click
            </p>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default MoodRadio;
