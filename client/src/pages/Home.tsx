import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { MainAttractions } from "@/components/MainAttractions";
import { GameGrid } from "@/components/GameGrid";
import { SearchAndFilters } from "@/components/SearchAndFilters";
import { PopularGames } from "@/components/PopularGames";
import { Footer } from "@/components/Footer";
import { useQuery } from "@tanstack/react-query";
import type { Game } from "@shared/schema";

export default function Home() {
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
      <Hero />
      <MainAttractions />
      <PopularGames />
      
      <main className="py-16" id="games-section">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4" data-testid="text-games-title">
              Featured Game Websites
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto" data-testid="text-games-description">
              Discover handpicked game websites from our community. Each site is carefully selected 
              for quality and fun factor.
            </p>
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
      
      <Footer />
    </div>
  );
}