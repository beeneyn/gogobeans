import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ScrollToTopButton } from "@/components/ScrollToTopButton";
import { AnnouncementBanner } from "@/components/AnnouncementBanner";
import { AuthProvider } from "@/contexts/AuthContext";
import Home from "@/pages/Home";
import Submit from "@/pages/Submit";
import Admin from "@/pages/Admin";
import GameDetail from "@/pages/GameDetail";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/submit" component={Submit} />
      <Route path="/admin" component={Admin} />
      <Route path="/game/:id" component={GameDetail} />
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