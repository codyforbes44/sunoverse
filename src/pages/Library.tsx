import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Plus, Heart, Clock, ListMusic, Download } from 'lucide-react';
import MainLayout from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const libraryItems = [
  { id: '1', title: 'Liked Songs', icon: Heart, count: 142, color: 'from-accent to-secondary' },
  { id: '2', title: 'Recently Played', icon: Clock, count: 50, color: 'from-neon-cyan to-neon-blue' },
  { id: '3', title: 'Downloaded', icon: Download, count: 23, color: 'from-emerald-500 to-neon-cyan' },
];

const playlists = [
  { id: '1', title: 'Late Night Coding', trackCount: 45, coverUrl: 'https://images.unsplash.com/photo-1614854262318-831574f15f1f?w=200' },
  { id: '2', title: 'Chill AI Vibes', trackCount: 32, coverUrl: 'https://images.unsplash.com/photo-1557682250-33bd709cbe85?w=200' },
  { id: '3', title: 'Workout Mix', trackCount: 28, coverUrl: 'https://images.unsplash.com/photo-1571330735066-03aaa9429d89?w=200' },
  { id: '4', title: 'Focus Mode', trackCount: 67, coverUrl: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=200' },
];

const Library: React.FC = () => {
  return (
    <>
      <Helmet>
        <title>Your Library | SunoVerse</title>
        <meta name="description" content="Access your saved tracks, playlists, and listening history on SunoVerse." />
      </Helmet>

      <MainLayout>
        <div className="container mx-auto px-4 py-8">
          {/* Page Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold">Your Library</h1>
              <p className="text-muted-foreground mt-2">Your music collection in one place</p>
            </div>
            <Button className="bg-gradient-primary text-primary-foreground gap-2">
              <Plus className="w-4 h-4" />
              Create Playlist
            </Button>
          </div>

          {/* Quick Access */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-12">
            {libraryItems.map((item) => (
              <div
                key={item.id}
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
                    <item.icon className="w-6 h-6 text-primary-foreground" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{item.title}</h3>
                    <p className="text-sm text-muted-foreground">{item.count} tracks</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Playlists */}
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display text-xl font-bold">Your Playlists</h2>
              <Button variant="ghost" className="text-primary">View All</Button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {/* Create Playlist Card */}
              <div className="group aspect-square rounded-xl border-2 border-dashed border-border/50 hover:border-primary/50 flex flex-col items-center justify-center gap-3 cursor-pointer transition-all duration-300">
                <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                  <Plus className="w-7 h-7 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
                <span className="font-medium text-muted-foreground group-hover:text-foreground transition-colors">
                  New Playlist
                </span>
              </div>

              {/* Playlist Cards */}
              {playlists.map((playlist) => (
                <div
                  key={playlist.id}
                  className="group bg-gradient-card rounded-xl p-4 border border-border/30 card-hover cursor-pointer"
                >
                  <div className="relative aspect-square rounded-lg overflow-hidden mb-3">
                    <img
                      src={playlist.coverUrl}
                      alt={playlist.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-background/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <Button size="icon" className="w-12 h-12 rounded-full bg-primary text-primary-foreground">
                        <ListMusic className="w-5 h-5" />
                      </Button>
                    </div>
                  </div>
                  <h3 className="font-semibold truncate text-foreground group-hover:text-primary transition-colors">
                    {playlist.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">{playlist.trackCount} tracks</p>
                </div>
              ))}
            </div>
          </div>

          {/* Sign In Prompt (for non-authenticated users) */}
          <div className="mt-16 p-8 rounded-2xl bg-gradient-card border border-border/30 text-center">
            <div className="max-w-md mx-auto">
              <div className="w-16 h-16 rounded-full bg-gradient-primary mx-auto flex items-center justify-center mb-4">
                <Heart className="w-8 h-8 text-primary-foreground" />
              </div>
              <h3 className="font-display text-xl font-bold mb-2">Sign in to save your library</h3>
              <p className="text-muted-foreground mb-6">
                Create an account to save tracks, build playlists, and sync across all your devices.
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <Button className="bg-gradient-primary text-primary-foreground">
                  Sign Up Free
                </Button>
                <Button variant="outline" className="border-border/50">
                  Log In
                </Button>
              </div>
            </div>
          </div>
        </div>
      </MainLayout>
    </>
  );
};

export default Library;
