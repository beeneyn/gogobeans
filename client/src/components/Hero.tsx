import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WildCardButton } from "@/components/WildCardButton";
import backgroundImage from "@assets/image_1758233451127.png";

export function Hero() {
  return (
    <section 
      className="relative py-20 px-4 text-center overflow-hidden"
      style={{
        backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.6), rgba(0, 0, 0, 0.4)), url(${backgroundImage})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
      data-testid="section-hero"
    >
      {/* Animated Bean Particles */}
      <div className="absolute inset-0 pointer-events-none">
        {Array.from({ length: 25 }).map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-3 bg-primary/30 rounded-full animate-float"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 8}s`,
              animationDuration: `${3 + Math.random() * 2}s`
            }}
          />
        ))}
        {Array.from({ length: 15 }).map((_, i) => (
          <div
            key={`large-${i}`}
            className="absolute w-3 h-4 bg-orange-400/20 rounded-full animate-float-slow"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 10}s`,
              animationDuration: `${4 + Math.random() * 3}s`
            }}
          />
        ))}
        {Array.from({ length: 12 }).map((_, i) => (
          <div
            key={`medium-${i}`}
            className="absolute w-2.5 h-3.5 bg-primary/25 rounded-full animate-float"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 7}s`,
              animationDuration: `${3.5 + Math.random() * 2.5}s`
            }}
          />
        ))}
        
        {/* Transparent Floating Bubbles */}
        {Array.from({ length: 15 }).map((_, i) => (
          <div
            key={`bubble-${i}`}
            className="absolute rounded-full bg-white/5 animate-bubble-float"
            style={{
              width: `${10 + Math.random() * 30}px`,
              height: `${10 + Math.random() * 30}px`,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 8}s`,
              animationDuration: `${6 + Math.random() * 4}s`
            }}
          />
        ))}
        {Array.from({ length: 10 }).map((_, i) => (
          <div
            key={`bubble-large-${i}`}
            className="absolute rounded-full bg-white/3 animate-bubble-float-slow"
            style={{
              width: `${20 + Math.random() * 50}px`,
              height: `${20 + Math.random() * 50}px`,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 10}s`,
              animationDuration: `${8 + Math.random() * 5}s`
            }}
          />
        ))}
      </div>
      
      <div className="container mx-auto relative z-10">
        <h1 className="text-4xl md:text-6xl font-black tracking-wide text-white mb-6" data-testid="text-hero-title">
          Discover your
          <br />
          <span className="text-primary">fun stuff</span>
        </h1>
        
        <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto" data-testid="text-hero-description">
          Explore our curated collection of game websites. From puzzles to adventures, 
          find your next favorite gaming site in the gogobeans archive.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <WildCardButton />
          
          <Button 
            variant="outline" 
            size="lg" 
            className="bg-white/10 border-white/20 text-white hover:bg-white/20 backdrop-blur-sm gap-2"
            onClick={() => window.open("https://forms.google.com/", "_blank")}
            data-testid="button-hero-submit"
          >
            <ExternalLink className="h-5 w-5" />
            Submit Your Game Website
          </Button>
          
          <Button 
            size="lg" 
            className="gap-2"
            onClick={() => {
              document.getElementById("games-section")?.scrollIntoView({ behavior: "smooth" });
              console.log("Scrolling to games section");
            }}
            data-testid="button-hero-browse"
          >
            Browse Game Websites
          </Button>
        </div>
      </div>
    </section>
  );
}