import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center gap-4 ml-4">
          <h1 className="text-xl font-bold text-white" data-testid="text-title">
            gogo<span style={{ color: '#7C3626' }}>beans</span>V2
          </h1>
        </div>
        
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            className="gap-2"
            onClick={() => window.open("https://forms.gle/rveATvZVZzpNvX9Q9", "_blank")}
            data-testid="button-submit-game"
          >
            <ExternalLink className="h-4 w-4" />
            Submit Game Website
          </Button>
        </div>
      </div>
    </header>
  );
}