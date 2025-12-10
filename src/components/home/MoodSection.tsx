import React from 'react';
import { moods } from '@/data/mockData';
import { cn } from '@/lib/utils';

const MoodSection: React.FC = () => {
  return (
    <section className="py-12 bg-muted/20">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-8">
          <h2 className="font-display text-2xl sm:text-3xl font-bold">What's Your Mood?</h2>
          <p className="text-muted-foreground mt-2">Let AI curate the perfect soundtrack</p>
        </div>

        {/* Mood Pills */}
        <div className="flex flex-wrap justify-center gap-3">
          {moods.map((mood, index) => (
            <button
              key={mood.name}
              className={cn(
                'group flex items-center gap-2 px-5 py-2.5 rounded-full border border-border/50 transition-all duration-300',
                'hover:border-primary/50 hover:bg-primary/10 hover-glow-cyan',
                mood.color
              )}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <span className="text-lg group-hover:scale-110 transition-transform">{mood.emoji}</span>
              <span className="font-medium text-foreground">{mood.name}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default MoodSection;
