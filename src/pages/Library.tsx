import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Heart, Clock, Download, Loader2 } from 'lucide-react';
import MainLayout from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import { usePlaylist } from '@/hooks/usePlaylist';
import { useFavorites } from '@/hooks/useFavorites';
import { useListeningHistory } from '@/hooks/useListeningHistory';
import PlaylistCard from '@/components/library/PlaylistCard';
import CreatePlaylistDialog from '@/components/library/CreatePlaylistDialog';
import SEOHead from '@/components/seo/SEOHead';
import { KEYWORDS } from '@/lib/seo';

const Library: React.FC = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { playlists, loading: playlistsLoading, createPlaylist, deletePlaylist } = usePlaylist();
  const { favorites, loading: favoritesLoading } = useFavorites();
  const { history, loading: historyLoading, getRecentTrackIds } = useListeningHistory();
  const [showCreateDialog, setShowCreateDialog] = useState(false);

  const recentTrackIds = getRecentTrackIds();

  const libraryItems = [
    { 
      id: 'favorites', 
      title: 'Liked Songs', 
      icon: Heart, 
      count: favorites.length, 
      color: 'from-accent to-secondary',
      onClick: () => navigate('/library/favorites')
    },
    { 
      id: 'recent', 
      title: 'Recently Played', 
      icon: Clock, 
      count: recentTrackIds.length, 
      color: 'from-neon-cyan to-neon-blue',
      onClick: () => navigate('/library/history')
    },
    { 
      id: 'downloaded', 
      title: 'Downloaded', 
      icon: Download, 
      count: 0, 
      color: 'from-emerald-500 to-neon-cyan',
      onClick: () => {}
    },
  ];

  const handleCreatePlaylist = async (name: string, description?: string, isPublic?: boolean) => {
    await createPlaylist(name, description, isPublic);
  };

  const handleDeletePlaylist = async (playlistId: string) => {
    await deletePlaylist(playlistId);
  };

  const isLoading = authLoading || playlistsLoading || favoritesLoading || historyLoading;

  // Not logged in view
  if (!authLoading && !user) {
    return (
      <MainLayout>
        <SEOHead
          title="Your Music Library"
          description="Access your personal music library on SunoVerse. Create playlists, save favorites, and track your listening history."
          image="/og/og-home.png"
          url="/library"
          keywords={KEYWORDS.library}
          noindex={true}
        />
        <div className="container mx-auto px-4 py-8">
          <header className="flex items-center justify-between mb-8">
            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold">Your Library</h1>
              <p className="text-muted-foreground mt-2">Your music collection in one place</p>
            </div>
          </header>

          <div className="mt-16 p-8 rounded-2xl bg-gradient-card border border-border/30 text-center">
            <div className="max-w-md mx-auto">
              <div className="w-16 h-16 rounded-full bg-gradient-primary mx-auto flex items-center justify-center mb-4">
                <Heart className="w-8 h-8 text-primary-foreground" />
              </div>
              <h2 className="font-display text-xl font-bold mb-2">Sign in to save your library</h2>
              <p className="text-muted-foreground mb-6">
                Create an account to save tracks, build playlists, and sync across all your devices.
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <Button 
                  className="bg-gradient-primary text-primary-foreground"
                  onClick={() => navigate('/auth')}
                >
                  Sign Up Free
                </Button>
                <Button 
                  variant="outline" 
                  className="border-border/50"
                  onClick={() => navigate('/auth')}
                >
                  Log In
                </Button>
              </div>
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <SEOHead
        title="Your Music Library | Playlists & Favorites"
        description="Manage your personal AI music collection. View liked songs, recently played tracks, and custom playlists."
        image="/og/og-home.png"
        url="/library"
        keywords={KEYWORDS.library}
        noindex={true}
      />
      <div className="container mx-auto px-4 py-8">
        {/* Page Header */}
        <header className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold">Your Library</h1>
            <p className="text-muted-foreground mt-2">Your music collection in one place</p>
          </div>
          <Button 
            className="bg-gradient-primary text-primary-foreground gap-2"
            onClick={() => setShowCreateDialog(true)}
          >
            <Plus className="w-4 h-4" />
            Create Playlist
          </Button>
        </header>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <main>
            {/* Quick Access */}
            <section aria-labelledby="quick-access-heading" className="mb-12">
              <h2 id="quick-access-heading" className="sr-only">Quick Access</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {libraryItems.map((item) => (
                  <article
                    key={item.id}
                    onClick={item.onClick}
                    className="group relative overflow-hidden rounded-2xl bg-gradient-card border border-border/30 p-6 card-hover cursor-pointer"
                  >
                    <div className={cn(
                      'absolute top-0 right-0 w-32 h-32 rounded-full blur-[60px] opacity-20 group-hover:opacity-40 transition-opacity bg-gradient-to-br',
                      item.color
                    )} />
                    
                    <div className="relative flex items-center gap-4">
                      <div className={cn(
                        'w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br',
                        item.color
                      )}>
                        <item.icon className="w-6 h-6 text-primary-foreground" aria-hidden="true" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-foreground">{item.title}</h3>
                        <p className="text-sm text-muted-foreground">{item.count} tracks</p>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* Playlists */}
            <section aria-labelledby="playlists-heading">
              <div className="flex items-center justify-between mb-6">
                <h2 id="playlists-heading" className="font-display text-xl font-bold">Your Playlists</h2>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {/* Create Playlist Card */}
                <div 
                  onClick={() => setShowCreateDialog(true)}
                  className="group aspect-square rounded-xl border-2 border-dashed border-border/50 hover:border-primary/50 flex flex-col items-center justify-center gap-3 cursor-pointer transition-all duration-300"
                  role="button"
                  aria-label="Create new playlist"
                >
                  <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                    <Plus className="w-7 h-7 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                  <span className="font-medium text-muted-foreground group-hover:text-foreground transition-colors">
                    New Playlist
                  </span>
                </div>

                {/* Playlist Cards */}
                {playlists.map((playlist) => (
                  <PlaylistCard
                    key={playlist.id}
                    playlist={playlist}
                    onDelete={handleDeletePlaylist}
                  />
                ))}

                {playlists.length === 0 && (
                  <div className="col-span-full text-center py-8 text-muted-foreground">
                    No playlists yet. Create your first one!
                  </div>
                )}
              </div>
            </section>
          </main>
        )}

        <CreatePlaylistDialog
          open={showCreateDialog}
          onOpenChange={setShowCreateDialog}
          onSubmit={handleCreatePlaylist}
        />
      </div>
    </MainLayout>
  );
};

export default Library;
