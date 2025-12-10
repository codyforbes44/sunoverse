import { Download, Smartphone, Music2, WifiOff, Bell, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { usePWA } from '@/hooks/usePWA';
import { Link } from 'react-router-dom';
import SEOHead from '@/components/seo/SEOHead';
import { BreadcrumbSchema } from '@/components/seo/StructuredData';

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
      <SEOHead
        title="Install SunoVerse App | PWA Download"
        description="Install SunoVerse on your device for the best AI music streaming experience. Enjoy offline playback, push notifications, and instant access from your home screen."
        image="/og/og-install.png"
        url="/install"
        keywords={['install app', 'PWA', 'music app', 'offline music', 'mobile app']}
      />
      <BreadcrumbSchema items={[
        { name: 'Home', url: '/' },
        { name: 'Install App', url: '/install' },
      ]} />
      
      <main className="container max-w-4xl mx-auto px-4 py-16">
        {/* Hero Section */}
        <header className="text-center mb-16">
          <div className="w-24 h-24 mx-auto mb-8 rounded-3xl bg-gradient-primary flex items-center justify-center shadow-lg shadow-primary/30">
            <Music2 className="w-12 h-12 text-primary-foreground" aria-hidden="true" />
          </div>
          
          <h1 className="font-display text-4xl md:text-5xl font-bold mb-4 text-glow-cyan">
            Install SunoVerse
          </h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            Get the full SunoVerse experience on your device. 
            Install our app for faster access and exclusive features.
          </p>
        </header>

        {/* Status */}
        {isInstalled && (
          <section className="mb-12 p-6 rounded-2xl bg-green-500/10 border border-green-500/30 text-center" aria-labelledby="installed-status">
            <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-4" aria-hidden="true" />
            <h2 id="installed-status" className="font-display text-xl font-semibold text-green-400 mb-2">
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
          </section>
        )}

        {/* Features Grid */}
        <section aria-labelledby="features-heading" className="mb-12">
          <h2 id="features-heading" className="sr-only">App Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {features.map((feature, index) => (
              <article 
                key={index}
                className="p-6 rounded-2xl bg-card border border-border card-hover"
              >
                <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-primary" aria-hidden="true" />
                </div>
                <h3 className="font-display text-lg font-semibold mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {feature.description}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* Install Button */}
        {!isInstalled && (
          <section className="text-center" aria-labelledby="install-heading">
            <h2 id="install-heading" className="sr-only">Install Instructions</h2>
            {canInstall ? (
              <Button
                size="lg"
                onClick={handleInstall}
                className="bg-gradient-primary hover:opacity-90 text-lg px-8 py-6"
              >
                <Download className="w-5 h-5 mr-2" aria-hidden="true" />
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
          </section>
        )}

        {/* Online Status */}
        <footer className="mt-12 text-center text-sm text-muted-foreground">
          {isOnline ? (
            <span className="inline-flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500" aria-hidden="true" />
              You're online
            </span>
          ) : (
            <span className="inline-flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-yellow-500" aria-hidden="true" />
              You're offline - cached content available
            </span>
          )}
        </footer>
      </main>
    </div>
  );
};

export default Install;
