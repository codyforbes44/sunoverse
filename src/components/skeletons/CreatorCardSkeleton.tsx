import React from 'react';
import { Skeleton } from '@/components/ui/skeleton';

export const CreatorCardSkeleton: React.FC = () => (
  <div className="flex-shrink-0 w-[280px] bg-gradient-card rounded-2xl border border-border/30 overflow-hidden">
    {/* Cover Image */}
    <Skeleton className="h-24 w-full" />

    {/* Avatar & Content */}
    <div className="relative px-4 pb-4">
      <div className="absolute -top-8 left-4">
        <Skeleton className="w-16 h-16 rounded-full border-4 border-card" />
      </div>

      <div className="pt-10 space-y-3">
        <Skeleton className="h-5 w-2/3" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />

        {/* Stats */}
        <div className="flex items-center gap-4">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-16" />
        </div>

        {/* Genres */}
        <div className="flex gap-1.5">
          <Skeleton className="h-6 w-16 rounded-full" />
          <Skeleton className="h-6 w-20 rounded-full" />
        </div>

        {/* Button */}
        <Skeleton className="h-9 w-full rounded-md" />
      </div>
    </div>
  </div>
);

export const CreatorGridSkeleton: React.FC<{ count?: number }> = ({ count = 5 }) => (
  <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide -mx-4 px-4">
    {Array.from({ length: count }).map((_, i) => (
      <CreatorCardSkeleton key={i} />
    ))}
  </div>
);

export const CreatorAvatarSkeleton: React.FC = () => (
  <div className="flex flex-col items-center text-center p-4">
    <Skeleton className="w-24 h-24 rounded-full mb-3" />
    <Skeleton className="h-4 w-20 mb-1" />
    <Skeleton className="h-3 w-16" />
  </div>
);

export default CreatorCardSkeleton;
