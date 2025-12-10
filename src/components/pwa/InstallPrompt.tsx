import { Download, X, Smartphone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { usePWA } from '@/hooks/usePWA';
import { useState, useEffect } from 'react';
import { usePlayer } from '@/contexts/PlayerContext';

export const InstallPrompt = () => {
  const { canInstall, promptInstall, isInstalled } = usePWA();
  const { currentTrack } = usePlayer();
  const [dismissed, setDismissed] = useState(false);
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    // Check if user has previously dismissed
    const hasDismissed = localStorage.getItem('pwa-install-dismissed');
    if (hasDismissed) {
      setDismissed(true);
    }

    // Show banner after a short delay
    const timer = setTimeout(() => {
      setShowBanner(true);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  const handleDismiss = () => {
    setDismissed(true);
    localStorage.setItem('pwa-install-dismissed', 'true');
  };

  const handleInstall = async () => {
    const success = await promptInstall();
    if (success) {
      setDismissed(true);
    }
  };

  if (!canInstall || dismissed || !showBanner || isInstalled) {
    return null;
  }

  return (
    <div 
      className="fixed left-4 right-4 md:left-auto md:right-4 md:w-96 z-[55] animate-in slide-in-from-bottom-4 duration-300"
      style={{ 
        // Position above bottom nav + player on mobile, just above player on desktop
        bottom: currentTrack 
          ? 'calc(144px + env(safe-area-inset-bottom))' 
          : 'calc(80px + env(safe-area-inset-bottom))',
      }}
    >
      <div className="bg-card border border-border/50 rounded-xl p-4 shadow-2xl backdrop-blur-xl">
        <div className="flex items-start gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center flex-shrink-0">
            <Smartphone className="w-6 h-6 text-primary-foreground" />
          </div>
          
          <div className="flex-1 min-w-0">
            <h3 className="font-display text-sm font-semibold text-foreground mb-1">
              Install SunoVerse
            </h3>
            <p className="text-xs text-muted-foreground mb-3">
              Add to your home screen for offline playback
            </p>
            
            <div className="flex gap-2">
              <Button
                size="sm"
                onClick={handleInstall}
                className="bg-gradient-to-r from-primary to-accent hover:opacity-90 text-xs"
              >
                <Download className="w-3 h-3 mr-1.5" />
                Install
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={handleDismiss}
                className="text-xs text-muted-foreground"
              >
                Not now
              </Button>
            </div>
          </div>
          
          <button
            onClick={handleDismiss}
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
