import { ExternalLink, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import type { Game } from "@shared/schema";

interface GameCardProps {
  game: Game;
}

export function GameCard({ game }: GameCardProps) {
  const handlePlayGame = () => {
    // Randomly select one URL from the urls array
    const randomUrl = game.urls[Math.floor(Math.random() * game.urls.length)];
    window.open(randomUrl, "_blank");
    console.log(`Playing game: ${game.title} at ${randomUrl}`);
  };

  return (
    <Card className="overflow-hidden hover-elevate" data-testid={`card-game-${game.id}`}>
      <CardHeader className="p-0">
        <div className="aspect-video bg-muted flex items-center justify-center">
          {game.thumbnail ? (
            <img 
              src={game.thumbnail} 
              alt={game.title}
              className="w-full h-full object-cover"
              data-testid={`img-thumbnail-${game.id}`}
            />
          ) : (
            <Play className="h-12 w-12 text-muted-foreground" />
          )}
        </div>
      </CardHeader>
      
      <CardContent className="p-4">
        <h3 className="font-semibold text-lg mb-2" data-testid={`text-title-${game.id}`}>
          {game.title}
        </h3>
        {game.description && (
          <p className="text-sm text-muted-foreground line-clamp-2" data-testid={`text-description-${game.id}`}>
            {game.description}
          </p>
        )}
      </CardContent>
      
      <CardFooter className="p-4 pt-0">
        <Button 
          onClick={handlePlayGame}
          className="w-full gap-2"
          data-testid={`button-play-${game.id}`}
        >
          <ExternalLink className="h-4 w-4" />
          Play Game
        </Button>
      </CardFooter>
    </Card>
  );
}