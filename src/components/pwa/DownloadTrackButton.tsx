import { Download, Check, Loader2, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useOfflineAudio } from '@/hooks/useOfflineAudio';
import { toast } from 'sonner';

interface DownloadTrackButtonProps {
  track: {
    id: string;
    title: string;
    audio_url?: string | null;
    stream_url?: string | null;
    image_url?: string | null;
  };
  size?: 'sm' | 'default' | 'lg' | 'icon';
  variant?: 'default' | 'ghost' | 'outline';
}

export const DownloadTrackButton = ({ 
  track, 
  size = 'icon',
  variant = 'ghost' 
}: DownloadTrackButtonProps) => {
  const { 
    isTrackOffline, 
    saveTrackOffline, 
    removeOfflineTrack, 
    downloadProgress 
  } = useOfflineAudio();

  const isOffline = isTrackOffline(track.id);
  const progress = downloadProgress[track.id];
  const isDownloading = progress !== undefined;
  const audioUrl = track.audio_url || track.stream_url;

  const handleClick = async () => {
    if (!audioUrl) {
      toast.error('No audio available for offline download');
      return;
    }

    if (isOffline) {
      await removeOfflineTrack(track.id);
      toast.success(`"${track.title}" removed from offline library`);
    } else {
      toast.promise(
        saveTrackOffline({
          id: track.id,
          title: track.title,
          audioUrl,
          imageUrl: track.image_url || undefined,
        }),
        {
          loading: 'Downloading for offline playback...',
          success: `"${track.title}" saved for offline playback`,
          error: 'Failed to download track',
        }
      );
    }
  };

  return (
    <Button
      size={size}
      variant={variant}
      onClick={handleClick}
      disabled={isDownloading || !audioUrl}
      className={`relative ${isOffline ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}
      title={isOffline ? 'Remove from offline' : 'Save for offline'}
    >
      {isDownloading ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin" />
          {progress > 0 && (
            <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 text-[10px] font-medium">
              {progress}%
            </span>
          )}
        </>
      ) : isOffline ? (
        <Check className="w-4 h-4" />
      ) : (
        <Download className="w-4 h-4" />
      )}
    </Button>
  );
};
