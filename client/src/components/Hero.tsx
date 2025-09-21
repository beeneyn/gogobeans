import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WildCardButton } from "@/components/WildCardButton";

export function Hero() {
  return (
    <section 
      className="relative py-20 px-4 text-center overflow-hidden bg-black min-h-[60vh] flex flex-col justify-center items-center"
      data-testid="section-hero"
    >
      {/* Animated GOGOBEANSV2 Text */}
      <div className="flip-text mb-8" data-testid="text-hero-title">
        <span style={{ "--i": 1 } as React.CSSProperties}>G</span>
        <span style={{ "--i": 2 } as React.CSSProperties}>O</span>
        <span style={{ "--i": 3 } as React.CSSProperties}>G</span>
        <span style={{ "--i": 4 } as React.CSSProperties}>O</span>
        <span style={{ "--i": 5 } as React.CSSProperties}>B</span>
        <span style={{ "--i": 6 } as React.CSSProperties}>E</span>
        <span style={{ "--i": 7 } as React.CSSProperties}>A</span>
        <span style={{ "--i": 8 } as React.CSSProperties}>N</span>
        <span style={{ "--i": 9 } as React.CSSProperties}>S</span>
        <span style={{ "--i": 10 } as React.CSSProperties}>V</span>
        <span style={{ "--i": 11 } as React.CSSProperties}>2</span>
      </div>
      
      <div className="container mx-auto relative z-10">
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
            onClick={() => window.open("https://forms.google.com/", "_blank", "noopener,noreferrer")}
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