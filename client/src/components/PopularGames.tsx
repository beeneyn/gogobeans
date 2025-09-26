import { useQuery } from "@tanstack/react-query";
import { GameCard } from "./GameCard";
import { Link } from "wouter";
import type { Game } from "@shared/schema";

export function PopularGames() {
  const { data: games = [], isLoading, error } = useQuery<Game[]>({
    queryKey: ['/api/games'],
  });

  // Get top 4 most popular games (highest click_count)
  const popularGames = games
    .filter(game => (game.click_count || 0) > 0) // Only show games with clicks
    .sort((a, b) => (b.click_count || 0) - (a.click_count || 0))
    .slice(0, 4);

  if (isLoading || error || popularGames.length === 0) {
    return null; // Don't show section if loading, error, or no popular games
  }

  return (
    <section className="py-12 bg-muted/30" data-testid="section-popular-games">
      <div className="container">
        <div className="text-center mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold mb-3" data-testid="text-featured-title">
            Featured Game Websites
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto text-sm sm:text-base" data-testid="text-featured-description">
            Handpicked popular games from our community
          </p>
        </div>

        <div className="flex justify-center">
          <div className="max-w-6xl w-full">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 justify-items-center">
              {popularGames.map((game) => (
                <GameCard key={game.id} game={game} />
              ))}
            </div>
          </div>
        </div>

        {/* Show more link if there are more popular games */}
        {games.filter(game => (game.click_count || 0) > 0).length > 4 && (
          <div className="text-center mt-6">
            <p className="text-sm text-muted-foreground">
              <Link href="/browse">
                <span className="text-primary hover:underline cursor-pointer">
                  Browse all games
                </span>
              </Link>
              {" "}to discover more popular games
            </p>
          </div>
        )}
      </div>
    </section>
  );
}