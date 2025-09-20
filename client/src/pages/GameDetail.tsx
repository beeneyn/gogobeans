import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Star, ExternalLink, Heart, Eye, ArrowLeft, MessageCircle, Clock, CheckCircle, XCircle, AlertTriangle } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { checkLinkHealth, getLinkStatusColor, getLinkStatusBadge, type LinkStatus } from "@/utils/linkHealthChecker";
import type { Game, Review } from "@shared/schema";

export default function GameDetail() {
  const [, params] = useRoute("/game/:id");
  const gameId = params?.id;
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [reviewName, setReviewName] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [mirrorStatuses, setMirrorStatuses] = useState<LinkStatus[]>([]);
  const [isCheckingMirrors, setIsCheckingMirrors] = useState(false);

  // Fetch game details
  const { data: game, isLoading: gameLoading } = useQuery<Game>({
    queryKey: ['/api/games', gameId],
    queryFn: async () => {
      const response = await fetch(`/api/games/${gameId}`);
      if (!response.ok) throw new Error('Game not found');
      return response.json();
    },
    enabled: !!gameId,
  });

  // Fetch reviews for this game
  const { data: reviews = [] } = useQuery<Review[]>({
    queryKey: ['/api/reviews', gameId],
    queryFn: async () => {
      const response = await fetch(`/api/games/${gameId}/reviews`);
      if (!response.ok) throw new Error('Failed to fetch reviews');
      return response.json();
    },
    enabled: !!gameId,
  });

  // Track clicks mutation
  const trackClickMutation = useMutation({
    mutationFn: (gameId: string) => apiRequest("POST", `/api/games/${gameId}/click`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/games', gameId] });
      toast({
        title: "Mirror launched!",
        description: "Opening game in a new tab",
      });
    },
    onError: () => {
      toast({
        variant: "destructive",
        title: "Failed to launch mirror",
        description: "There was an issue opening this mirror",
      });
    }
  });

  // Track favorites mutation
  const trackFavoriteMutation = useMutation({
    mutationFn: (gameId: string) => apiRequest("POST", `/api/games/${gameId}/favorite`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/games', gameId] });
      toast({
        title: "Added to favorites!",
        description: game?.title ? `${game.title} has been favorited` : "Game has been favorited",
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

  // Submit review mutation
  const submitReviewMutation = useMutation({
    mutationFn: async (reviewData: { reviewer_name: string; rating: number; comment?: string }) => {
      const response = await apiRequest("POST", `/api/games/${gameId}/reviews`, {
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...reviewData, game_id: gameId }),
      });
      if (!response.ok) throw new Error('Failed to submit review');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/reviews', gameId] });
      setReviewName("");
      setReviewRating(5);
      setReviewComment("");
      toast({ title: "Success", description: "Your review has been submitted!" });
    },
    onError: (error) => {
      toast({ 
        title: "Error", 
        description: error instanceof Error ? error.message : "Failed to submit review",
        variant: "destructive" 
      });
    }
  });

  // Check mirror health when game loads
  useEffect(() => {
    if (!game?.urls?.length) return;

    const checkMirrors = async () => {
      setIsCheckingMirrors(true);
      try {
        const statuses = await Promise.all(
          game.urls.map(url => checkLinkHealth(url))
        );
        setMirrorStatuses(statuses);
      } catch (error) {
        console.error('Error checking mirror health:', error);
      } finally {
        setIsCheckingMirrors(false);
      }
    };

    checkMirrors();
  }, [game?.urls]);

  const handlePlayGame = (url: string) => {
    trackClickMutation.mutate(gameId!);
    window.open(url, "_blank");
  };

  const handleFavorite = () => {
    trackFavoriteMutation.mutate(gameId!);
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewName.trim()) {
      toast({ title: "Error", description: "Please enter your name", variant: "destructive" });
      return;
    }
    submitReviewMutation.mutate({
      reviewer_name: reviewName.trim(),
      rating: reviewRating,
      comment: reviewComment.trim() || undefined,
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const renderStars = (rating: number, size = "w-4 h-4") => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`${size} ${i < rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
      />
    ));
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'working':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'blocked':
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
    }
  };

  const averageRating = reviews.length > 0 
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length 
    : 0;

  if (gameLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="py-16">
          <div className="container">
            <div className="text-center">Loading game details...</div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!game) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="py-16">
          <div className="container">
            <div className="text-center">
              <h1 className="text-2xl font-bold mb-4">Game Not Found</h1>
              <p className="text-muted-foreground mb-8">The game you're looking for doesn't exist.</p>
              <Button onClick={() => window.history.back()}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Go Back
              </Button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="py-16">
        <div className="container max-w-6xl">
          {/* Back Button */}
          <Button 
            variant="ghost" 
            className="mb-6" 
            onClick={() => window.history.back()}
            data-testid="button-back"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Games
          </Button>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Game Header */}
              <Card>
                <CardHeader>
                  <div className="flex flex-col sm:flex-row gap-4">
                    {/* Game Image */}
                    <div className="w-full sm:w-64 aspect-video bg-muted rounded-lg overflow-hidden flex-shrink-0">
                      {(game.screenshot || game.thumbnail) ? (
                        <img 
                          src={game.screenshot || game.thumbnail || ""} 
                          alt={game.title}
                          className="w-full h-full object-cover"
                          data-testid="img-game-screenshot"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <ExternalLink className="h-12 w-12 text-muted-foreground" />
                        </div>
                      )}
                    </div>
                    
                    {/* Game Info */}
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h1 className="text-3xl font-bold mb-2" data-testid="text-game-title">
                            {game.title}
                          </h1>
                          {reviews.length > 0 && (
                            <div className="flex items-center gap-2 mb-3">
                              <div className="flex">
                                {renderStars(Math.round(averageRating))}
                              </div>
                              <span className="text-sm text-muted-foreground">
                                {averageRating.toFixed(1)} ({reviews.length} review{reviews.length !== 1 ? 's' : ''})
                              </span>
                            </div>
                          )}
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleFavorite}
                          disabled={trackFavoriteMutation.isPending}
                          className="flex items-center gap-2"
                          data-testid="button-favorite-game"
                        >
                          <Heart className="h-4 w-4" />
                          {game.favorites_count || 0}
                        </Button>
                      </div>

                      {/* Stats */}
                      <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                        <div className="flex items-center gap-1">
                          <Eye className="h-4 w-4" />
                          <span>{game.click_count || 0} plays</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <MessageCircle className="h-4 w-4" />
                          <span>{reviews.length} review{reviews.length !== 1 ? 's' : ''}</span>
                        </div>
                      </div>

                      {/* Tags */}
                      {game.tags && game.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {game.tags.map((tag) => (
                            <Badge 
                              key={tag} 
                              variant={tag === "gogobeans original" ? "default" : "secondary"}
                              className={tag === "gogobeans original" ? "bg-brown text-white border-brown hover:bg-brown/80" : ""}
                            >
                              {tag.replace(/-/g, ' ')}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent>
                  <div className="space-y-4">
                    {/* Description */}
                    {game.description && (
                      <div>
                        <h3 className="font-semibold mb-2">Description</h3>
                        <p className="text-muted-foreground" data-testid="text-game-description">
                          {game.description}
                        </p>
                      </div>
                    )}

                    {/* Mirrors with Health Status */}
                    <div>
                      <h3 className="font-semibold mb-3">
                        Available Mirrors {game.urls.length > 1 && `(${game.urls.length} total)`}
                      </h3>
                      {isCheckingMirrors ? (
                        <div className="text-center py-4 text-muted-foreground">
                          Checking mirror health...
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {game.urls.map((url, index) => {
                            const status = mirrorStatuses[index];
                            const isWorking = status?.status === 'working';
                            
                            return (
                              <div
                                key={index}
                                className="flex items-center justify-between p-3 border rounded-lg"
                                data-testid={`mirror-${index}`}
                              >
                                <div className="flex items-center gap-3 flex-1 min-w-0">
                                  <div className="flex items-center gap-2">
                                    {status ? getStatusIcon(status.status) : (
                                      <AlertTriangle className="w-4 h-4 text-gray-400" />
                                    )}
                                    <span className="font-medium">Mirror {index + 1}</span>
                                  </div>
                                  <div className="flex items-center gap-2 flex-1 min-w-0">
                                    <Badge 
                                      variant={isWorking ? "default" : "secondary"}
                                      className={`${getLinkStatusColor(status?.status || 'unknown')} text-xs`}
                                    >
                                      {getLinkStatusBadge(status?.status || 'unknown')}
                                    </Badge>
                                    <span className="text-xs text-muted-foreground truncate">
                                      {url.startsWith('/') ? 'Local Game' : new URL(url).hostname}
                                    </span>
                                  </div>
                                </div>
                                <Button
                                  onClick={() => handlePlayGame(url)}
                                  size="sm"
                                  variant={isWorking ? "default" : "outline"}
                                  className="gap-2"
                                  data-testid={`button-play-mirror-${index}`}
                                >
                                  <ExternalLink className="h-3 w-3" />
                                  Play
                                </Button>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
              
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Quick Stats */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Game Stats</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total Plays</span>
                    <span className="font-semibold">{game.click_count || 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Favorites</span>
                    <span className="font-semibold">{game.favorites_count || 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Reviews</span>
                    <span className="font-semibold">{reviews.length}</span>
                  </div>
                  {reviews.length > 0 && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Average Rating</span>
                      <div className="flex items-center gap-1">
                        <span className="font-semibold">{averageRating.toFixed(1)}</span>
                        <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                      </div>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Available Mirrors</span>
                    <span className="font-semibold">{game.urls.length}</span>
                  </div>
                </CardContent>
              </Card>

              {/* Reviews Section */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Reviews & Ratings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Review Form */}
                  <form onSubmit={handleSubmitReview} className="space-y-4">
                    <div>
                      <label className="text-sm font-medium mb-2 block">Write a Review</label>
                      <Input
                        placeholder="Your name"
                        value={reviewName}
                        onChange={(e) => setReviewName(e.target.value)}
                        className="mb-3"
                        data-testid="input-review-name"
                      />
                      <div className="space-y-2 mb-3">
                        <label className="text-sm font-medium">Rating</label>
                        <div className="flex gap-1">
                          {Array.from({ length: 5 }, (_, i) => (
                            <button
                              key={i}
                              type="button"
                              onClick={() => setReviewRating(i + 1)}
                              data-testid={`button-rating-${i + 1}`}
                            >
                              <Star
                                className={`w-5 h-5 cursor-pointer ${
                                  i < reviewRating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                    <Textarea
                      placeholder="Share your thoughts about this game... (optional)"
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      className="min-h-[80px]"
                      data-testid="textarea-review-comment"
                    />
                    <Button 
                      type="submit" 
                      disabled={submitReviewMutation.isPending}
                      className="w-full"
                      data-testid="button-submit-review"
                    >
                      {submitReviewMutation.isPending ? "Submitting..." : "Submit Review"}
                    </Button>
                  </form>

                  {/* Existing Reviews */}
                  <div className="space-y-4">
                    <h4 className="font-medium text-sm">Recent Reviews</h4>
                    {reviews.length === 0 ? (
                      <p className="text-center text-muted-foreground py-6 text-sm">
                        No reviews yet. Be the first to review this game!
                      </p>
                    ) : (
                      <div className="max-h-96 overflow-y-auto space-y-3">
                        {reviews.map((review) => (
                          <div key={review.id} className="border rounded-lg p-3" data-testid={`review-${review.id}`}>
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="font-medium text-sm">{review.reviewer_name}</span>
                                  <div className="flex">{renderStars(review.rating, "w-3 h-3")}</div>
                                </div>
                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                  <Clock className="w-3 h-3" />
                                  {formatDate(review.created_at.toString())}
                                </div>
                              </div>
                            </div>
                            {review.comment && (
                              <p className="text-muted-foreground text-sm mt-2">{review.comment}</p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}