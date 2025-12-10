import { Download, Smartphone, Music2, WifiOff, Bell, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { usePWA } from '@/hooks/usePWA';
import { Link } from 'react-router-dom';

const Install = () => {
  const { canInstall, promptInstall, isInstalled, isOnline } = usePWA();

  const features = [
    {
      icon: WifiOff,
      title: 'Offline Playback',
      description: 'Download your favorite tracks and listen without internet',
    },
    {
      icon: Music2,
      title: 'Full-Screen Player',
      description: 'Immersive listening experience without browser UI',
    },
    {
      icon: Bell,
      title: 'Push Notifications',
      description: 'Get notified about new releases from artists you follow',
    },
    {
      icon: Smartphone,
      title: 'Home Screen Access',
      description: 'Launch instantly from your home screen like a native app',
    },
  ];

  const handleInstall = async () => {
    await promptInstall();
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-4xl mx-auto px-4 py-16">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="w-24 h-24 mx-auto mb-8 rounded-3xl bg-gradient-primary flex items-center justify-center shadow-lg shadow-primary/30">
            <Music2 className="w-12 h-12 text-primary-foreground" />
          </div>
          
          <h1 className="font-display text-4xl md:text-5xl font-bold mb-4 text-glow-cyan">
            Install SunoVerse
          </h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            Get the full SunoVerse experience on your device. 
            Install our app for faster access and exclusive features.
          </p>
        </div>

        {/* Status */}
        {isInstalled && (
          <div className="mb-12 p-6 rounded-2xl bg-green-500/10 border border-green-500/30 text-center">
            <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-4" />
            <h2 className="font-display text-xl font-semibold text-green-400 mb-2">
              App Installed!
            </h2>
            <p className="text-muted-foreground mb-4">
              SunoVerse is installed on your device. You can find it on your home screen.
            </p>
            <Link to="/">
              <Button variant="outline">
                Return to App
              </Button>
            </Link>
          </div>
        )}

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {features.map((feature, index) => (
            <div 
              key={index}
              className="p-6 rounded-2xl bg-card border border-border card-hover"
            >
              <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center mb-4">
                <feature.icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-display text-lg font-semibold mb-2">
                {feature.title}
              </h3>
              <p className="text-sm text-muted-foreground">
                {feature.description}
              </p>
            </div>
          ))}
        </div>

        {/* Install Button */}
        {!isInstalled && (
          <div className="text-center">
            {canInstall ? (
              <Button
                size="lg"
                onClick={handleInstall}
                className="bg-gradient-primary hover:opacity-90 text-lg px-8 py-6"
              >
                <Download className="w-5 h-5 mr-2" />
                Install SunoVerse
              </Button>
            ) : (
              <div className="space-y-4">
                <p className="text-muted-foreground">
                  To install SunoVerse on your device:
                </p>
                <div className="max-w-md mx-auto text-left space-y-3">
                  <div className="p-4 rounded-xl bg-card border border-border">
                    <p className="font-medium mb-1">On iPhone/iPad (Safari):</p>
                    <p className="text-sm text-muted-foreground">
                      Tap the Share button → "Add to Home Screen"
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-card border border-border">
                    <p className="font-medium mb-1">On Android (Chrome):</p>
                    <p className="text-sm text-muted-foreground">
                      Tap the menu (⋮) → "Add to Home screen" or "Install app"
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Online Status */}
        <div className="mt-12 text-center text-sm text-muted-foreground">
          {isOnline ? (
            <span className="inline-flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500" />
              You're online
            </span>
          ) : (
            <span className="inline-flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-yellow-500" />
              You're offline - cached content available
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default Install;
