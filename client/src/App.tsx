import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ScrollToTopButton } from "@/components/ScrollToTopButton";
import { AnnouncementBanner } from "@/components/AnnouncementBanner";
import { AuthProvider } from "@/contexts/AuthContext";
import Home from "@/pages/Home";
import Browse from "@/pages/Browse";
import Submit from "@/pages/Submit";
import Admin from "@/pages/Admin";
import GameDetail from "@/pages/GameDetail";
import Emubeans from "@/pages/Emubeans";
import EmulatorUpload from "@/pages/EmulatorUpload";
import NotFound from "@/pages/not-found";

// Import games
import Snake from "@/pages/games/Snake";
import Tetris from "@/pages/games/Tetris";
import Pong from "@/pages/games/Pong";
import Game2048 from "@/pages/games/Game2048";
import FlappyBird from "@/pages/games/FlappyBird";
import MemoryCards from "@/pages/games/MemoryCards";
import Breakout from "@/pages/games/Breakout";
import SpaceInvaders from "@/pages/games/SpaceInvaders";
import EndlessRunner from "@/pages/games/EndlessRunner";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/browse" component={Browse} />
      <Route path="/submit" component={Submit} />
      <Route path="/admin" component={Admin} />
      <Route path="/game/:id" component={GameDetail} />
      <Route path="/emubeans" component={Emubeans} />
      <Route path="/emulator-upload" component={EmulatorUpload} />
      
      {/* Game routes */}
      <Route path="/games/snake" component={Snake} />
      <Route path="/games/tetris" component={Tetris} />
      <Route path="/games/pong" component={Pong} />
      <Route path="/games/2048" component={Game2048} />
      <Route path="/games/flappy-bird" component={FlappyBird} />
      <Route path="/games/memory-cards" component={MemoryCards} />
      <Route path="/games/breakout" component={Breakout} />
      <Route path="/games/space-invaders" component={SpaceInvaders} />
      <Route path="/games/endless-runner" component={EndlessRunner} />
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <AnnouncementBanner />
          <Toaster />
          <Router />
          <ScrollToTopButton />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;