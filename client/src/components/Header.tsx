import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import backgroundImage from "@assets/image_1758233451127.png";

export function Header() {
  return (
    <header 
      className="sticky top-0 z-50 w-full border-b backdrop-blur relative"
      style={{
        backgroundImage: `url(${backgroundImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      {/* Semi-transparent overlay for better text readability */}
      <div className="absolute inset-0 bg-black/30"></div>
      <div className="container flex h-16 items-center justify-between relative z-10">
        <div className="flex items-center gap-4 ml-4">
          <h1 className="text-xl font-bold text-white" data-testid="text-title">
            gogobeansV2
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
            Submit Game Website
          </Button>
        </div>
      </div>
    </header>
  );
}