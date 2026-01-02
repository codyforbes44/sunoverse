import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { PlayerProvider } from "@/contexts/PlayerContext";
import { AuthProvider } from "@/contexts/AuthContext";
import { InstallPrompt } from "@/components/pwa/InstallPrompt";
import { OfflineIndicator } from "@/components/pwa/OfflineIndicator";
import Index from "./pages/Index";
import Discover from "./pages/Discover";
import Library from "./pages/Library";
import Favorites from "./pages/library/Favorites";
import History from "./pages/library/History";
import Auth from "./pages/Auth";
import Profile from "./pages/Profile";
import CreatorProfile from "./pages/CreatorProfile";
import Community from "./pages/Community";
import TrackDetail from "./pages/TrackDetail";
import Install from "./pages/Install";
import GenrePage from "./pages/GenrePage";
import MoodRadio from "./pages/MoodRadio";
import TopCharts from "./pages/TopCharts";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <PlayerProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <OfflineIndicator />
          <InstallPrompt />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/discover" element={<Discover />} />
              <Route path="/library" element={<Library />} />
              <Route path="/library/favorites" element={<Favorites />} />
              <Route path="/library/history" element={<History />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/creator/:id" element={<CreatorProfile />} />
              <Route path="/community" element={<Community />} />
              <Route path="/track/:id" element={<TrackDetail />} />
              <Route path="/genre/:slug" element={<GenrePage />} />
              <Route path="/mood-radio" element={<MoodRadio />} />
              <Route path="/charts" element={<TopCharts />} />
              <Route path="/install" element={<Install />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </PlayerProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
