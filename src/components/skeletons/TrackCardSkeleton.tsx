import React from 'react';
import { Skeleton } from '@/components/ui/skeleton';

interface TrackCardSkeletonProps {
  variant?: 'grid' | 'list';
}

export const TrackCardSkeleton: React.FC<TrackCardSkeletonProps> = ({ variant = 'grid' }) => {
  if (variant === 'list') {
    return (
      <div className="flex items-center gap-4 p-3 rounded-xl">
        <Skeleton className="w-6 h-4" />
        <Skeleton className="w-12 h-12 rounded-lg flex-shrink-0" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
        </div>
        <Skeleton className="h-3 w-16" />
      </div>
    );
  }

  return (
    <div className="bg-gradient-card rounded-xl p-4 border border-border/30">
      <Skeleton className="aspect-square rounded-lg mb-4" />
      <div className="space-y-2">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <div className="flex items-center justify-between pt-2">
          <Skeleton className="h-3 w-16" />
          <div className="flex gap-1">
            <Skeleton className="w-7 h-7 rounded" />
            <Skeleton className="w-7 h-7 rounded" />
          </div>
        </div>
      </div>
    </div>
  );
};

export const TrackGridSkeleton: React.FC<{ count?: number }> = ({ count = 8 }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
    {Array.from({ length: count }).map((_, i) => (
      <TrackCardSkeleton key={i} />
    ))}
  </div>
);

export const TrackListSkeleton: React.FC<{ count?: number }> = ({ count = 5 }) => (
  <div className="space-y-2">
    {Array.from({ length: count }).map((_, i) => (
      <TrackCardSkeleton key={i} variant="list" />
    ))}
  </div>
);

export default TrackCardSkeleton;
