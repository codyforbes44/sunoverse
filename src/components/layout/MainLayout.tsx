import React from 'react';
import Navbar from './Navbar';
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
      <main className={`flex-1 pt-16 ${currentTrack ? 'pb-24' : ''}`}>
        {children}
      </main>
      <MusicPlayer />
    </div>
  );
};

export default MainLayout;
