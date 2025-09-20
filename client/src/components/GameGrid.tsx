import { GameCard } from "./GameCard";
import type { Game } from "@shared/schema";

interface GameGridProps {
  games: Game[];
}

export function GameGrid({ games }: GameGridProps) {
  if (games.length === 0) {
    return (
      <div className="text-center py-12" data-testid="section-empty-state">
        <h3 className="text-xl font-semibold mb-2">No game websites yet</h3>
        <p className="text-muted-foreground">
          Be the first to submit a game website to our archive!
        </p>
      </div>
    );
  }

  return (
    <div 
      className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 sm:gap-8 justify-items-center"
      data-testid="grid-games"
    >
      {games.map((game) => (
        <GameCard key={game.id} game={game} />
      ))}
    </div>
  );
}