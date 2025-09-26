import { Shield, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { Link } from "wouter";
import { AuthButtons } from "@/components/AuthButtons";
import { WildCardButton } from "@/components/WildCardButton";

export function Header() {
  const { isAdmin } = useAuth();
  
  return (
    <header className="sticky top-0 z-50 w-full bg-background/20 backdrop-blur supports-[backdrop-filter]:bg-background/10">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center gap-4 ml-4">
          <Link href="/">
            <h1 className="text-xl font-bold text-white cursor-pointer hover:opacity-80 transition-opacity" data-testid="text-title">
              gogo<span style={{ color: '#7C3626' }}>beans</span>V2
            </h1>
          </Link>
        </div>
        
        <div className="flex items-center gap-2">
          <WildCardButton />
          
          <Button 
            variant="outline" 
            className="gap-2"
            asChild
            data-testid="button-browse-games"
          >
            <Link href="/browse">
              <Search className="h-4 w-4" />
              Browse Games
            </Link>
          </Button>
          
          <Button 
            variant="outline" 
            className="gap-2"
            asChild
            data-testid="button-submit-game"
          >
            <Link href="/submit">
              <Plus className="h-4 w-4" />
              Submit Game
            </Link>
          </Button>
          
          {isAdmin && (
            <Button 
              variant="outline" 
              className="gap-2"
              asChild
              data-testid="button-admin-panel"
            >
              <Link href="/admin">
                <Shield className="h-4 w-4" />
                Admin
              </Link>
            </Button>
          )}

          <AuthButtons />
        </div>
      </div>
    </header>
  );
}