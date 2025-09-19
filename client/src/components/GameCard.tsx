import { ExternalLink, Play, Heart, Eye, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { checkLinkHealth, getLinkStatusColor, getLinkStatusBadge, type LinkStatus } from "@/utils/linkHealthChecker";
import { apiRequest } from "@/lib/queryClient";
import { Link } from "wouter";
import type { Game } from "@shared/schema";

interface GameCardProps {
  game: Game;
}

export function GameCard({ game }: GameCardProps) {
  const queryClient = useQueryClient();
  const [linkStatuses, setLinkStatuses] = useState<LinkStatus[]>([]);
  const [isCheckingLinks, setIsCheckingLinks] = useState(false);

  // Track clicks mutation
  const trackClickMutation = useMutation({
    mutationFn: (gameId: string) => apiRequest("POST", `/api/games/${gameId}/click`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/games'] });
    }
  });

  // Track favorites mutation
  const trackFavoriteMutation = useMutation({
    mutationFn: (gameId: string) => apiRequest("POST", `/api/games/${gameId}/favorite`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/games'] });
    }
  });

  // Check link health on component mount
  useEffect(() => {
    const checkLinks = async () => {
      setIsCheckingLinks(true);
      try {
        const statuses = await Promise.all(
          game.urls.map(url => checkLinkHealth(url))
        );
        setLinkStatuses(statuses);
      } catch (error) {
        console.error("Error checking links:", error);
      } finally {
        setIsCheckingLinks(false);
      }
    };

    checkLinks();
  }, [game.urls]);

  const handlePlayGame = async () => {
    // Find the first working URL, or fall back to random selection
    let urlToUse = game.urls[0]; // Default fallback
    
    if (linkStatuses.length > 0) {
      const workingLink = linkStatuses.find(status => status.status === 'working');
      if (workingLink) {
        urlToUse = workingLink.url;
      } else {
        // If no working links, use first URL that's not explicitly blocked
        const nonBlockedLink = linkStatuses.find(status => status.status !== 'blocked');
        if (nonBlockedLink) {
          urlToUse = nonBlockedLink.url;
        }
      }
    }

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
    <Card className="overflow-hidden game-card-hover" data-testid={`card-game-${game.id}`}>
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
      
      <CardContent className="p-4">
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
              <Badge key={tag} variant="secondary" className="text-xs">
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
            <span>{game.click_count || 0}</span>
          </div>
          <div className="flex items-center gap-1">
            <Users className="h-3 w-3" />
            <span>{game.urls.length} mirror{game.urls.length !== 1 ? 's' : ''}</span>
          </div>
        </div>

        {/* Link Health Status */}
        {linkStatuses.length > 0 && (
          <div className="text-xs space-y-1">
            {linkStatuses.map((status, index) => (
              <div key={index} className="flex items-center gap-2">
                <span className={`font-medium ${getLinkStatusColor(status.status)}`}>
                  Mirror {index + 1}: {getLinkStatusBadge(status.status)}
                </span>
              </div>
            ))}
          </div>
        )}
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