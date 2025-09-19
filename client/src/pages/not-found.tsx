import { useMemo } from "react";
import { Home, Search, Coffee } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WildCardButton } from "@/components/WildCardButton";
import backgroundImage from "@assets/image_1758233451127.png";

export default function NotFound() {
  // Memoize particle positions to prevent flicker
  const smallParticles = useMemo(() => 
    Array.from({ length: 15 }).map(() => ({
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      animationDelay: `${Math.random() * 5}s`,
      animationDuration: `${3 + Math.random() * 2}s`
    })), []);

  const largeParticles = useMemo(() => 
    Array.from({ length: 6 }).map(() => ({
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      animationDelay: `${Math.random() * 6}s`,
      animationDuration: `${4 + Math.random() * 3}s`
    })), []);

  return (
    <div 
      className="min-h-screen w-full flex items-center justify-center relative overflow-hidden"
      style={{
        backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.8), rgba(0, 0, 0, 0.6)), url(${backgroundImage})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {/* Animated Background Elements */}
      <div className="absolute inset-0 pointer-events-none">
        {smallParticles.map((particle, i) => (
          <div
            key={i}
            className="absolute w-2 h-3 bg-primary/20 rounded-full animate-float"
            style={particle}
          />
        ))}
        
        {/* Floating "404" beans */}
        {largeParticles.map((particle, i) => (
          <div
            key={`large-${i}`}
            className="absolute w-4 h-5 bg-orange-400/15 rounded-full animate-float-slow"
            style={particle}
          />
        ))}
      </div>

      {/* Main Content */}
      <div className="relative z-10 text-center px-4 max-w-2xl mx-auto">
        {/* Animated 404 */}
        <div className="mb-8">
          <div className="text-8xl md:text-9xl font-black text-primary mb-4 animate-pulse">
            4<Coffee className="inline-block h-16 w-16 md:h-20 md:w-20 mx-2 animate-bounce" />4
          </div>
          <div className="text-2xl md:text-3xl text-orange-400 font-bold mb-2">
            Oops! Page Not Found
          </div>
        </div>
        
        <div className="space-y-6">
          <p className="text-lg text-white/90 max-w-md mx-auto">
            Looks like this page got lost in the beans! Don't worry, there are plenty of games waiting for you.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button 
              onClick={() => window.location.href = '/'}
              size="lg"
              className="gap-2 bg-primary hover:bg-primary/90"
              data-testid="button-home"
            >
              <Home className="h-5 w-5" />
              Go Home
            </Button>
            
            <WildCardButton />
            
            <Button
              onClick={() => {
                window.location.href = '/';
                setTimeout(() => {
                  document.getElementById("games-section")?.scrollIntoView({ behavior: "smooth" });
                }, 100);
              }}
              variant="outline"
              size="lg"
              className="gap-2 bg-white/10 border-white/20 text-white hover:bg-white/20 backdrop-blur-sm"
              data-testid="button-browse"
            >
              <Search className="h-5 w-5" />
              Browse Games
            </Button>
          </div>
        </div>
        
        <div className="mt-12 text-center">
          <p className="text-white/70 text-sm">
            "Every great game starts with a single click"
          </p>
        </div>
      </div>
    </div>
  );
}
