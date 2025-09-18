import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import heroImage from "@assets/generated_images/gaming_hero_background_865bfd54.png";

export function Hero() {
  return (
    <section 
      className="relative py-20 px-4 text-center overflow-hidden"
      style={{
        backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.6), rgba(0, 0, 0, 0.4)), url(${heroImage})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
      data-testid="section-hero"
    >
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