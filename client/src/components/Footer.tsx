import { ExternalLink, Globe } from "lucide-react";
import { SiDiscord } from "react-icons/si";
import { Button } from "@/components/ui/button";

export function Footer() {
  return (
    <footer className="border-t bg-muted/50 py-12">
      <div className="container">
        <div className="flex flex-col md:flex-row items-center justify-center gap-8">
          <div className="text-center">
            <h3 className="text-lg font-semibold mb-4" data-testid="text-footer-title">
              Ready to share your favorite game website?
            </h3>
            <p className="text-muted-foreground mb-6" data-testid="text-footer-description">
              Help grow our community by submitting game websites you love to play
            </p>
            
            <Button 
              variant="outline" 
              className="gap-2"
              onClick={() => window.open("https://forms.gle/rveATvZVZzpNvX9Q9", "_blank")}
              data-testid="button-footer-submit"
            >
              <ExternalLink className="h-4 w-4" />
              Submit a Game Website
            </Button>
          </div>
          
          <div className="hidden md:block w-px h-24 bg-border"></div>
          
          <div className="text-center">
            <p className="text-sm text-muted-foreground" data-testid="text-footer-copyright">
              © 2025 dubblebean
              <br />
              © 2025 fun stuff
            </p>
          </div>
          
          <div className="hidden md:block w-px h-24 bg-border"></div>
          
          <div className="text-center">
            <p className="text-sm text-muted-foreground mb-4" data-testid="text-footer-tagline">
              Made with love from dubblebean team❤️
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button 
                size="sm"
                className="gap-2 bg-[#5865f2] hover:bg-[#4752c4] text-white border-[#5865f2]"
                onClick={() => window.open("https://discord.gg/qzmtuTswy8", "_blank")}
                data-testid="button-discord"
              >
                <SiDiscord className="h-3 w-3" />
                Join Discord
              </Button>
              <Button 
                size="sm"
                variant="outline"
                className="gap-2"
                onClick={() => window.open("https://dubblebean.com", "_blank")}
                data-testid="button-dubblebean"
              >
                <Globe className="h-3 w-3" />
                dubblebean.com
              </Button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}