import React from 'react';
import { Play, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { tracks } from '@/data/mockData';
import { usePlayer } from '@/contexts/PlayerContext';

const HeroSection: React.FC = () => {
  const { playTrack } = usePlayer();
  const featuredTrack = tracks[0];

  return (
    <section className="relative min-h-[70vh] flex items-center overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-gradient-hero" />
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-1/4 left-1/6 w-96 h-96 bg-neon-purple/20 rounded-full blur-[100px] animate-pulse-glow" />
        <div className="absolute bottom-1/4 right-1/6 w-96 h-96 bg-neon-cyan/20 rounded-full blur-[100px] animate-pulse-glow" style={{ animationDelay: '1s' }} />
        <div className="absolute top-3/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-neon-magenta/10 rounded-full blur-[120px]" />
      </div>

      {/* Audio Waveform Animation */}
      <div className="absolute bottom-0 left-0 right-0 h-32 flex items-end justify-center gap-1 opacity-20">
        {Array.from({ length: 60 }).map((_, i) => (
          <div
            key={i}
            className="w-1 bg-gradient-to-t from-primary to-secondary rounded-full animate-wave"
            style={{
              height: `${Math.random() * 80 + 20}%`,
              animationDelay: `${i * 0.05}s`,
              animationDuration: `${1 + Math.random() * 0.5}s`,
            }}
          />
        ))}
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-glass border border-border/50 mb-8 animate-fade-in">
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium">AI-Powered Music Discovery</span>
          </div>

          {/* Main Title */}
          <h1 className="font-display text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold mb-6 animate-slide-up">
            <span className="text-foreground">Discover the Future of </span>
            <span className="relative inline-block">
              <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
                Music
              </span>
              <span 
                className="absolute inset-0 bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent blur-lg opacity-60 -z-10"
                aria-hidden="true"
              >
                Music
              </span>
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-lg sm:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto animate-fade-in" style={{ animationDelay: '0.2s' }}>
            Experience AI-generated music from the world's most creative minds. 
            Stream, discover, and connect with a new generation of sound.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-4 animate-fade-in" style={{ animationDelay: '0.4s' }}>
            <Button
              size="lg"
              className="bg-gradient-primary text-primary-foreground hover:opacity-90 gap-2 px-8 h-12 font-semibold hover-glow-cyan"
              onClick={() => playTrack(featuredTrack)}
            >
              <Play className="w-5 h-5" />
              Start Listening
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-border/50 hover:border-primary/50 hover:bg-primary/10 gap-2 px-8 h-12 font-medium"
            >
              Explore Creators
            </Button>
          </div>

          {/* Stats */}
          <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-12 mt-16 pt-8 border-t border-border/30 animate-fade-in" style={{ animationDelay: '0.6s' }}>
            <div className="text-center">
              <div className="font-display text-3xl sm:text-4xl font-bold text-primary">2M+</div>
              <div className="text-sm text-muted-foreground mt-1">AI Tracks</div>
            </div>
            <div className="text-center">
              <div className="font-display text-3xl sm:text-4xl font-bold text-secondary">50K+</div>
              <div className="text-sm text-muted-foreground mt-1">Creators</div>
            </div>
            <div className="text-center">
              <div className="font-display text-3xl sm:text-4xl font-bold text-accent">10M+</div>
              <div className="text-sm text-muted-foreground mt-1">Listeners</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
