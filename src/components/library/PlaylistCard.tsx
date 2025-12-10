import React from 'react';
import { Playlist } from '@/hooks/usePlaylist';
import { Music, Lock, Users, MoreHorizontal, Trash2, Edit } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface PlaylistCardProps {
  playlist: Playlist;
  onEdit?: (playlist: Playlist) => void;
  onDelete?: (playlistId: string) => void;
  onClick?: (playlist: Playlist) => void;
}

const PlaylistCard: React.FC<PlaylistCardProps> = ({
  playlist,
  onEdit,
  onDelete,
  onClick,
}) => {
  return (
    <div
      className="group glass-card rounded-xl overflow-hidden cursor-pointer hover:border-primary/50 transition-all duration-300"
      onClick={() => onClick?.(playlist)}
    >
      {/* Cover */}
      <div className="aspect-square relative bg-gradient-to-br from-primary/20 to-accent/20">
        {playlist.cover_url ? (
          <img
            src={playlist.cover_url}
            alt={playlist.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Music className="w-16 h-16 text-primary/40" />
          </div>
        )}
        
        {/* Overlay on hover */}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <Button
            size="icon"
            className="rounded-full bg-primary text-primary-foreground w-12 h-12"
          >
            <Music className="w-5 h-5" />
          </Button>
        </div>

        {/* Status badges */}
        <div className="absolute top-2 right-2 flex gap-1">
          {!playlist.is_public && (
            <div className="p-1.5 rounded-full bg-black/60 backdrop-blur-sm">
              <Lock className="w-3 h-3 text-white" />
            </div>
          )}
          {playlist.is_collaborative && (
            <div className="p-1.5 rounded-full bg-black/60 backdrop-blur-sm">
              <Users className="w-3 h-3 text-white" />
            </div>
          )}
        </div>
      </div>

      {/* Info */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold truncate">{playlist.name}</h3>
            {playlist.description && (
              <p className="text-sm text-muted-foreground truncate mt-1">
                {playlist.description}
              </p>
            )}
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
              <Button variant="ghost" size="icon" className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onEdit?.(playlist); }}>
                <Edit className="w-4 h-4 mr-2" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={(e) => { e.stopPropagation(); onDelete?.(playlist.id); }}
                className="text-destructive"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );
};

export default PlaylistCard;
