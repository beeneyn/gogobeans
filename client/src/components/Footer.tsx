import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Footer() {
  return (
    <footer className="border-t bg-muted/50 py-12">
      <div className="container text-center">
        <h3 className="text-lg font-semibold mb-4" data-testid="text-footer-title">
          Ready to share your favorite game website?
        </h3>
        <p className="text-muted-foreground mb-6" data-testid="text-footer-description">
          Help grow our community by submitting game websites you love to play
        </p>
        
        <Button 
          variant="outline" 
          className="gap-2"
          onClick={() => window.open("https://forms.google.com/", "_blank")}
          data-testid="button-footer-submit"
        >
          <ExternalLink className="h-4 w-4" />
          Submit a Game Website
        </Button>
        
        <div className="mt-8 pt-8 border-t text-sm text-muted-foreground">
          <p data-testid="text-footer-copyright">
            © 2025 dubblebean
            <br />
            © 2025 fun stuff
          </p>
        </div>
      </div>
    </footer>
  );
}