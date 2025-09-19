import { Shuffle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LoadingBeans } from "@/components/LoadingBeans";
import { useMutation } from "@tanstack/react-query";
import type { Game } from "@shared/schema";

const fetchRandomGame = async (): Promise<Game> => {
  const response = await fetch('/api/games/random');
  if (!response.ok) {
    throw new Error('Failed to fetch random game');
  }
  return response.json();
};

export function WildCardButton() {
  const { mutate: playRandomGame, isPending } = useMutation({
    mutationFn: fetchRandomGame,
    onSuccess: (game: Game) => {
      // Defensive coding: ensure URLs array exists and has content
      if (!game.urls || game.urls.length === 0) {
        console.error('Game has no URLs available:', game.title);
        return;
      }
      // Select a random URL from the game's URLs array
      const randomUrl = game.urls[Math.floor(Math.random() * game.urls.length)];
      window.open(randomUrl, "_blank", "noopener,noreferrer");
      console.log(`Playing random game: ${game.title} at ${randomUrl}`);
    },
    onError: (error) => {
      console.error('Error fetching random game:', error);
    },
  });

  return (
    <Button
      onClick={() => playRandomGame()}
      disabled={isPending}
      variant="outline"
      size="lg"
      className="gap-2 bg-gradient-to-r from-red-500/50 via-orange-500/50 via-yellow-500/50 via-green-500/50 via-blue-500/50 via-indigo-500/50 to-purple-500/50 bg-[length:700%_100%] animate-gradient-rainbow border-primary/30 hover:scale-105 backdrop-blur-sm min-w-32 transition-all duration-300"
      data-testid="button-wild-card"
    >
      {isPending ? (
        <LoadingBeans size="sm" text="" />
      ) : (
        <Shuffle className="h-5 w-5" />
      )}
      {isPending ? "Finding Game..." : "Wild Card"}
    </Button>
  );
}