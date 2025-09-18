import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "./ThemeToggle";
import logoImage from "@assets/generated_images/gogobeans_gaming_logo_55169b32.png";

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center gap-4">
          <img 
            src={logoImage} 
            alt="gogobeans" 
            className="h-8 w-auto"
            data-testid="img-logo"
          />
          <h1 className="text-xl font-bold text-primary" data-testid="text-title">
            gogobeans
          </h1>
        </div>
        
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            className="gap-2"
            onClick={() => window.open("https://forms.google.com/", "_blank")}
            data-testid="button-submit-game"
          >
            <ExternalLink className="h-4 w-4" />
            Submit Game
          </Button>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}