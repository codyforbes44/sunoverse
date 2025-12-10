import React from 'react';
import Navbar from './Navbar';
import BottomNav from './BottomNav';
import MusicPlayer from '@/components/player/MusicPlayer';
import { usePlayer } from '@/contexts/PlayerContext';

interface MainLayoutProps {
  children: React.ReactNode;
}

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const { currentTrack } = usePlayer();

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main 
        className={`flex-1 pt-16 ${
          currentTrack 
            // Mobile: bottom nav (64px) + player (64px) + safe area
            // Desktop: just player (80px)
            ? 'pb-[calc(128px+env(safe-area-inset-bottom))] md:pb-24' 
            // Mobile: bottom nav (64px) + safe area
            // Desktop: no padding
            : 'pb-[calc(64px+env(safe-area-inset-bottom))] md:pb-0'
        }`}
      >
        {children}
      </main>
      <MusicPlayer />
      <BottomNav />
    </div>
  );
};

export default MainLayout;
