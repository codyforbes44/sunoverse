import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { genres } from '@/data/mockData';
import { cn } from '@/lib/utils';

const GenreGrid: React.FC = () => {
  return (
    <section className="py-16">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold">Browse by Genre</h2>
            <p className="text-muted-foreground mt-1">Explore AI music across all styles</p>
          </div>
          <Button variant="ghost" className="text-primary hover:text-primary/80" asChild>
            <Link to="/discover">View All</Link>
          </Button>
        </div>

        {/* Genres Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {genres.map((genre, index) => (
            <Link
              to={`/genre/${genre.slug}`}
              key={genre.id}
              className={cn(
                'group relative aspect-[4/3] rounded-2xl overflow-hidden cursor-pointer card-hover block',
              )}
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              {/* Background Image */}
              <img
                src={genre.coverUrl}
                alt={genre.name}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              
              {/* Gradient Overlay */}
              <div className={cn(
                'absolute inset-0 bg-gradient-to-t',
                genre.color,
                'to-background/90'
              )} />
              
              {/* Hover Glow Effect */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <div className="absolute inset-0 bg-gradient-to-t from-primary/30 to-transparent" />
              </div>

              {/* Content */}
              <div className="absolute inset-0 flex flex-col justify-end p-4">
                <h3 className="font-display font-bold text-lg text-foreground group-hover:text-primary transition-colors">
                  {genre.name}
                </h3>
                <p className="text-sm text-muted-foreground mt-0.5">
                  {genre.trackCount.toLocaleString()} tracks
                </p>
              </div>

              {/* Corner Accent */}
              <div className="absolute top-0 right-0 w-16 h-16 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-primary animate-pulse" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default GenreGrid;
