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
      // Select a random URL from the game's URLs array
      const randomUrl = game.urls[Math.floor(Math.random() * game.urls.length)];
      window.open(randomUrl, "_blank");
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
      className="gap-2 bg-primary/10 border-primary/30 hover:bg-primary/20 backdrop-blur-sm min-w-32"
      data-testid="button-wild-card"
    >
      {isPending ? (
        <div className="flex items-center gap-2">
          <div className="flex">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="w-1 h-2 bg-primary rounded-full animate-bounce mx-0.5"
                style={{
                  animationDelay: `${i * 0.2}s`,
                  animationDuration: '1s'
                }}
              />
            ))}
          </div>
        </div>
      ) : (
        <Shuffle className="h-5 w-5" />
      )}
      {isPending ? "Finding Game..." : "Wild Card"}
    </Button>
  );
}