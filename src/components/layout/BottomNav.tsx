import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Home, Compass, TrendingUp, Radio, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { usePlayer } from '@/contexts/PlayerContext';
import { Button } from '@/components/ui/button';
import { GenerateTrackDialog } from '@/components/generate/GenerateTrackDialog';

const navItems = [
  { path: '/', icon: Home, label: 'Home' },
  { path: '/discover', icon: Compass, label: 'Discover' },
  { path: '/charts', icon: TrendingUp, label: 'Charts' },
  { path: '/mood-radio', icon: Radio, label: 'Radio' },
];

const BottomNav: React.FC = () => {
  const location = useLocation();
  const { currentTrack } = usePlayer();
  const [generateOpen, setGenerateOpen] = React.useState(false);

  return (
    <>
      <nav 
        className={cn(
          "fixed bottom-0 left-0 right-0 z-40 md:hidden",
          "bg-card/95 backdrop-blur-xl border-t border-border/50",
          "pb-safe transition-transform duration-300",
          currentTrack ? "translate-y-0" : "translate-y-0"
        )}
        style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 8px)' }}
      >
        <div className="flex items-center justify-around h-16 relative">
          {navItems.slice(0, 2).map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 w-16 h-full",
                  "transition-colors active:scale-95",
                  isActive ? "text-primary" : "text-muted-foreground"
                )}
              >
                <item.icon className={cn("w-5 h-5", isActive && "drop-shadow-glow")} />
                <span className="text-[10px] font-medium">{item.label}</span>
              </NavLink>
            );
          })}

          {/* Center FAB for Generate */}
          <div className="relative -mt-6">
            <Button
              onClick={() => setGenerateOpen(true)}
              className={cn(
                "w-14 h-14 rounded-full",
                "bg-gradient-to-br from-primary to-accent",
                "shadow-lg shadow-primary/30",
                "active:scale-95 transition-transform"
              )}
            >
              <Sparkles className="w-6 h-6" />
            </Button>
          </div>

          {navItems.slice(2).map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 w-16 h-full",
                  "transition-colors active:scale-95",
                  isActive ? "text-primary" : "text-muted-foreground"
                )}
              >
                <item.icon className={cn("w-5 h-5", isActive && "drop-shadow-glow")} />
                <span className="text-[10px] font-medium">{item.label}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>

      <GenerateTrackDialog open={generateOpen} onOpenChange={setGenerateOpen} />
    </>
  );
};

export default BottomNav;
