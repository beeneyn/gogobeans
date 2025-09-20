import { ExternalLink, Play, Heart, Eye, Link2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import type { Game } from "@shared/schema";

interface GameCardProps {
  game: Game;
}

export function GameCard({ game }: GameCardProps) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Track clicks mutation
  const trackClickMutation = useMutation({
    mutationFn: (gameId: string) => apiRequest("POST", `/api/games/${gameId}/click`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/games'] });
      toast({
        title: "Game launched!",
        description: `Opening ${game.title} in a new tab`,
      });
    },
    onError: () => {
      toast({
        variant: "destructive",
        title: "Failed to launch game",
        description: "There was an issue opening the game",
      });
    }
  });

  // Track favorites mutation
  const trackFavoriteMutation = useMutation({
    mutationFn: (gameId: string) => apiRequest("POST", `/api/games/${gameId}/favorite`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/games'] });
      toast({
        title: "Added to favorites!",
        description: `${game.title} has been favorited`,
      });
    },
    onError: () => {
      toast({
        variant: "destructive",
        title: "Failed to favorite",
        description: "There was an issue adding this game to favorites",
      });
    }
  });


  const handlePlayGame = async () => {
    // Use the first URL
    const urlToUse = game.urls[0];

    // Track the click
    trackClickMutation.mutate(game.id);
    
    // Open the game
    window.open(urlToUse, "_blank");
  };

  const handleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent triggering parent click events
    trackFavoriteMutation.mutate(game.id);
  };

  return (
    <Card className="overflow-hidden game-card-hover h-[420px] flex flex-col" data-testid={`card-game-${game.id}`}>
      <Link href={`/game/${game.id}`}>
        <CardHeader className="p-0 cursor-pointer">
          <div className="aspect-video bg-muted flex items-center justify-center overflow-hidden">
            {(game.screenshot ?? game.thumbnail) ? (
              <img 
                src={game.screenshot ?? game.thumbnail ?? ""} 
                alt={game.title}
                className="w-full h-full object-cover game-card-image hover:scale-105 transition-transform duration-200"
                data-testid={`img-screenshot-${game.id}`}
              />
            ) : (
              <Play className="h-12 w-12 text-muted-foreground game-card-image" />
            )}
          </div>
        </CardHeader>
      </Link>
      
      <CardContent className="p-4 flex-1">
        <div className="flex justify-between items-start mb-2">
          <Link href={`/game/${game.id}`} className="flex-1">
            <h3 className="font-semibold text-lg hover:text-primary cursor-pointer" data-testid={`text-title-${game.id}`}>
              {game.title}
            </h3>
          </Link>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleFavorite}
            disabled={trackFavoriteMutation.isPending}
            className="flex items-center gap-1 text-muted-foreground hover:text-red-500"
            data-testid={`button-favorite-${game.id}`}
          >
            <Heart className="h-4 w-4" />
            <span className="text-xs">{game.favorites_count || 0}</span>
          </Button>
        </div>
        
        {game.description && (
          <p className="text-sm text-muted-foreground line-clamp-2 mb-3" data-testid={`text-description-${game.id}`}>
            {game.description}
          </p>
        )}

        {/* Tags */}
        {game.tags && game.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {game.tags.slice(0, 3).map((tag) => (
              <Badge 
                key={tag} 
                variant={tag === "gogobeans original" ? "default" : "secondary"} 
                className={`text-xs ${tag === "gogobeans original" ? "bg-brown text-white border-brown hover:bg-brown/80" : ""}`}
              >
                {tag.replace(/-/g, ' ')}
              </Badge>
            ))}
            {game.tags.length > 3 && (
              <Badge variant="outline" className="text-xs">
                +{game.tags.length - 3}
              </Badge>
            )}
          </div>
        )}

        {/* Stats */}
        <div className="flex items-center gap-3 text-xs text-muted-foreground mb-2">
          <div className="flex items-center gap-1">
            <Eye className="h-3 w-3" />
            <span>{game.click_count || 0} play{(game.click_count || 0) !== 1 ? 's' : ''}</span>
          </div>
          <div className="flex items-center gap-1">
            <Link2 className="h-3 w-3" />
            <span>{game.urls.length} mirror{game.urls.length !== 1 ? 's' : ''}</span>
          </div>
        </div>

      </CardContent>
      
      <CardFooter className="p-4 pt-0 flex gap-2">
        <Button 
          asChild
          variant="outline"
          className="flex-1 gap-2"
          data-testid={`button-view-${game.id}`}
        >
          <Link href={`/game/${game.id}`}>
            <Eye className="h-4 w-4" />
            View Details
          </Link>
        </Button>
        <Button 
          onClick={handlePlayGame}
          className="flex-1 gap-2 game-card-button"
          data-testid={`button-play-${game.id}`}
        >
          <ExternalLink className="h-4 w-4" />
          Play Now
        </Button>
      </CardFooter>
    </Card>
  );
}