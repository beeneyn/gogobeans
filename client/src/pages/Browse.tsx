import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/Header";
import { SearchAndFilters } from "@/components/SearchAndFilters";
import { GameGrid } from "@/components/GameGrid";
import { WildCardButton } from "@/components/WildCardButton";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Plus } from "lucide-react";
import type { Game } from "@shared/schema";

export default function Browse() {
  const { data: games = [], isLoading, error } = useQuery<Game[]>({
    queryKey: ['/api/games'],
  });
  
  const [filteredGames, setFilteredGames] = useState<Game[]>(games);

  // Update filtered games when original games data changes
  useEffect(() => {
    setFilteredGames(games);
  }, [games]);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="py-16">
        <div className="container">
          <div className="text-center mb-12">
            <h1 className="text-3xl sm:text-4xl font-bold mb-4" data-testid="text-browse-title">
              Browse All Games
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto mb-6" data-testid="text-browse-description">
              Discover handpicked game websites from our community. Each site is carefully selected 
              for quality and fun factor.
            </p>
            <div className="flex items-center justify-center gap-4">
              <WildCardButton />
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
            </div>
          </div>
          
          <div className="flex justify-center">
            <div className="max-w-6xl w-full">
              {isLoading ? (
                <div className="text-center py-12" data-testid="loading-games">
                  <div className="text-muted-foreground">Loading game websites...</div>
                </div>
              ) : error ? (
                <div className="text-center py-12" data-testid="error-games">
                  <div className="text-destructive">Failed to load game websites. Please try again.</div>
                </div>
              ) : games.length === 0 ? (
                <div className="text-center py-12" data-testid="empty-games">
                  <div className="text-muted-foreground">No game websites found. Be the first to submit one!</div>
                </div>
              ) : (
                <>
                  <SearchAndFilters 
                    games={games} 
                    onFilteredGames={setFilteredGames}
                  />
                  <GameGrid games={filteredGames} />
                </>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}