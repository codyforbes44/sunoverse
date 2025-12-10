import React, { useState } from 'react';
import { Music } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TrackImageProps {
  src: string | null | undefined;
  alt: string;
  className?: string;
}

const TrackImage: React.FC<TrackImageProps> = ({ src, alt, className }) => {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div 
        className={cn(
          "bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center",
          className
        )}
      >
        <Music className="w-1/3 h-1/3 text-primary/50" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() => setHasError(true)}
    />
  );
};

export default TrackImage;
