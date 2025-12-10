import React from 'react';
import { Link } from 'react-router-dom';
import { moodConfigs } from '@/hooks/useMoodRadio';
import { cn } from '@/lib/utils';
import { Radio, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

const MoodSection: React.FC = () => {
  return (
    <section className="py-12 bg-muted/20">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 mb-3">
            <Radio className="h-3.5 w-3.5 text-primary" />
            <span className="text-xs font-medium text-primary">Mood Radio</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold">What's Your Mood?</h2>
          <p className="text-muted-foreground mt-2">Let AI curate continuous playlists for you</p>
        </div>

        {/* Mood Pills */}
        <div className="flex flex-wrap justify-center gap-3 mb-6">
          {moodConfigs.map((mood, index) => (
            <Link
              key={mood.id}
              to={`/mood-radio?mood=${mood.id}`}
              className={cn(
                'group flex items-center gap-2 px-5 py-2.5 rounded-full border border-border/50 transition-all duration-300',
                'hover:border-primary/50 hover:bg-primary/10 hover:shadow-lg hover:shadow-primary/10',
                `bg-gradient-to-r ${mood.color}`
              )}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <span className="text-lg group-hover:scale-110 transition-transform">{mood.emoji}</span>
              <span className="font-medium text-foreground">{mood.name}</span>
            </Link>
          ))}
        </div>

        {/* CTA */}
        <div className="text-center">
          <Button asChild variant="ghost" className="gap-2 group">
            <Link to="/mood-radio">
              Explore Mood Radio
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default MoodSection;
