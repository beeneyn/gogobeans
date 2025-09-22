import { useState, useMemo, useEffect } from "react";
import { Search, Filter, X, ChevronDown } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import type { Game } from "@shared/schema";
import { calculateMultipleGameLinkRatios, sortGamesByBlockedRatio, type GameLinkRatio } from "@/utils/linkRatioCalculator";

interface SearchAndFiltersProps {
  games: Game[];
  onFilteredGames: (filteredGames: Game[]) => void;
}

export function SearchAndFilters({ games, onFilteredGames }: SearchAndFiltersProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<"title" | "title-desc" | "popular" | "favorites" | "mirrors" | "local" | "websites" | "blocked-ratio">("title");
  const [minClicks, setMinClicks] = useState<number>(0);
  const [minFavorites, setMinFavorites] = useState<number>(0);
  const [hasScreenshot, setHasScreenshot] = useState<"all" | "with" | "without">("all");
  const [isAdvancedOpen, setIsAdvancedOpen] = useState<boolean>(false);
  const [linkRatios, setLinkRatios] = useState<GameLinkRatio[]>([]);
  const [isCalculatingRatios, setIsCalculatingRatios] = useState<boolean>(false);

  // Extract all unique tags from games
  const availableTags = useMemo(() => {
    const allTags = new Set<string>();
    games.forEach(game => {
      if (game.tags) {
        game.tags.forEach(tag => allTags.add(tag));
      }
    });
    return Array.from(allTags).sort();
  }, [games]);

  // Calculate link ratios when blocked-ratio sorting is selected
  useEffect(() => {
    if (sortBy === "blocked-ratio" && !isCalculatingRatios) {
      console.log('Starting link ratio calculation for', games.length, 'games');
      setIsCalculatingRatios(true);
      
      // Add overall timeout protection that forces completion
      const overallTimeout = setTimeout(() => {
        console.warn('Link ratio calculation forced timeout after 15 seconds - resetting UI state');
        setIsCalculatingRatios(false);
        setLinkRatios([]); // Set fallback empty ratios
      }, 15000); // Reduced to 15 seconds
      
      calculateMultipleGameLinkRatios(games)
        .then(ratios => {
          console.log('Link ratio calculation SUCCESS - setting UI to enabled with', ratios.length, 'results');
          clearTimeout(overallTimeout);
          setLinkRatios(ratios);
          // Force state update in next tick to ensure React processes it
          setTimeout(() => setIsCalculatingRatios(false), 0);
        })
        .catch(error => {
          console.error('Link ratio calculation ERROR - setting UI to enabled:', error);
          clearTimeout(overallTimeout);
          setLinkRatios([]);
          // Force state update in next tick to ensure React processes it
          setTimeout(() => setIsCalculatingRatios(false), 0);
        });
    }
  }, [sortBy, games]); // Removed isCalculatingRatios from dependencies to prevent loops

  // Filter and sort games based on search and filters
  const filteredGames = useMemo(() => {
    let filtered = games.filter(game => {
      // Search filter
      const matchesSearch = !searchQuery || 
        game.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        game.description?.toLowerCase().includes(searchQuery.toLowerCase());

      // Tag filter
      const matchesTags = selectedTags.length === 0 || 
        selectedTags.some(tag => game.tags?.includes(tag));

      // Advanced filters
      const matchesMinClicks = (game.click_count || 0) >= minClicks;
      const matchesMinFavorites = (game.favorites_count || 0) >= minFavorites;
      
      const matchesScreenshot = 
        hasScreenshot === "all" || 
        (hasScreenshot === "with" && (game.screenshot || game.thumbnail)) ||
        (hasScreenshot === "without" && !game.screenshot && !game.thumbnail);

      return matchesSearch && matchesTags && matchesMinClicks && matchesMinFavorites && matchesScreenshot;
    });

    // Sort games
    switch (sortBy) {
      case "popular":
        filtered.sort((a, b) => (b.click_count || 0) - (a.click_count || 0));
        break;
      case "favorites":
        filtered.sort((a, b) => (b.favorites_count || 0) - (a.favorites_count || 0));
        break;
      case "mirrors":
        filtered.sort((a, b) => (b.urls?.length || 0) - (a.urls?.length || 0));
        break;
      case "title-desc":
        filtered.sort((a, b) => b.title.localeCompare(a.title));
        break;
      case "local":
        filtered = filtered.filter(game => game.tags?.includes("gogobeans original"));
        filtered.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case "websites":
        filtered = filtered.filter(game => !game.tags?.includes("gogobeans original"));
        filtered.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case "blocked-ratio":
        if (linkRatios.length > 0) {
          filtered = sortGamesByBlockedRatio(filtered, linkRatios);
        } else {
          // If ratios haven't been calculated yet, fall back to title sort
          filtered.sort((a, b) => a.title.localeCompare(b.title));
        }
        break;
      case "title":
      default:
        filtered.sort((a, b) => a.title.localeCompare(b.title));
        break;
    }

    return filtered;
  }, [games, searchQuery, selectedTags, sortBy, minClicks, minFavorites, hasScreenshot, linkRatios]);

  // Update filtered games when they change
  useEffect(() => {
    onFilteredGames(filteredGames);
  }, [filteredGames, onFilteredGames]);

  const toggleTag = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  };

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedTags([]);
    setSortBy("title");
    setMinClicks(0);
    setMinFavorites(0);
    setHasScreenshot("all");
  };

  const hasActiveFilters = 
    searchQuery || 
    selectedTags.length > 0 || 
    sortBy !== "title" || 
    minClicks > 0 || 
    minFavorites > 0 || 
    hasScreenshot !== "all";

  const activeAdvancedFilters = 
    minClicks > 0 || 
    minFavorites > 0 || 
    hasScreenshot !== "all";

  return (
    <div className="space-y-4 mb-8">
      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search games by title or description..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
          data-testid="input-search"
        />
      </div>

      {/* Advanced Search */}
      <Card>
        <Collapsible open={isAdvancedOpen} onOpenChange={setIsAdvancedOpen}>
          <CollapsibleTrigger asChild>
            <CardHeader className="cursor-pointer hover-elevate rounded-md">
              <CardTitle className="text-base flex items-center justify-between" data-testid="text-advanced-filters">
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4" />
                  Advanced Filters
                  {activeAdvancedFilters && (
                    <Badge variant="secondary" className="text-xs">Active</Badge>
                  )}
                </div>
                <ChevronDown className={`h-4 w-4 transition-transform ${isAdvancedOpen ? 'rotate-180' : ''}`} />
              </CardTitle>
            </CardHeader>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <CardContent className="pt-0 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Minimum Clicks Filter */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Min. Clicks</label>
                  <Input
                    type="number"
                    min="0"
                    value={minClicks}
                    onChange={(e) => setMinClicks(parseInt(e.target.value, 10) || 0)}
                    placeholder="0"
                    data-testid="input-min-clicks"
                  />
                </div>

                {/* Minimum Favorites Filter */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Min. Favorites</label>
                  <Input
                    type="number"
                    min="0"
                    value={minFavorites}
                    onChange={(e) => setMinFavorites(parseInt(e.target.value, 10) || 0)}
                    placeholder="0"
                    data-testid="input-min-favorites"
                  />
                </div>

                {/* Screenshot Filter */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Visual Content</label>
                  <Select value={hasScreenshot} onValueChange={(value: "all" | "with" | "without") => setHasScreenshot(value)}>
                    <SelectTrigger data-testid="select-screenshot">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Games</SelectItem>
                      <SelectItem value="with">With Images</SelectItem>
                      <SelectItem value="without">No Images</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Sort By */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Sort By</label>
                  <Select value={sortBy} onValueChange={(value: "title" | "title-desc" | "popular" | "favorites" | "mirrors" | "local" | "websites" | "blocked-ratio") => setSortBy(value)}>
                    <SelectTrigger data-testid="select-sort">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="title">Title (A-Z)</SelectItem>
                      <SelectItem value="title-desc">Title (Z-A)</SelectItem>
                      <SelectItem value="popular">Most Popular</SelectItem>
                      <SelectItem value="favorites">Most Favorites</SelectItem>
                      <SelectItem value="mirrors">Most Mirrors</SelectItem>
                      <SelectItem value="blocked-ratio">Blocked Links % (High to Low)</SelectItem>
                      <SelectItem value="local">Local Games Only</SelectItem>
                      <SelectItem value="websites">Websites Only</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </CollapsibleContent>
        </Collapsible>
      </Card>

      {/* Sort and Filter Controls */}
      <div className="flex flex-wrap gap-2 sm:gap-3 items-center">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">Sort:</span>
          
          <Button
            variant={sortBy === "title" ? "default" : "outline"}
            size="sm"
            onClick={() => setSortBy("title")}
            data-testid="button-sort-title"
            className="text-xs sm:text-sm"
          >
            A-Z
          </Button>
          
          <Button
            variant={sortBy === "title-desc" ? "default" : "outline"}
            size="sm"
            onClick={() => setSortBy("title-desc")}
            data-testid="button-sort-title-desc"
            className="text-xs sm:text-sm"
          >
            Z-A
          </Button>
          
          <Button
            variant={sortBy === "popular" ? "default" : "outline"}
            size="sm"
            onClick={() => setSortBy("popular")}
            data-testid="button-sort-popular"
            className="text-xs sm:text-sm"
          >
            Popular
          </Button>
          
          <Button
            variant={sortBy === "favorites" ? "default" : "outline"}
            size="sm"
            onClick={() => setSortBy("favorites")}
            data-testid="button-sort-favorites"
            className="text-xs sm:text-sm"
          >
            Most Loved
          </Button>
          
          <Button
            variant={sortBy === "mirrors" ? "default" : "outline"}
            size="sm"
            onClick={() => setSortBy("mirrors")}
            data-testid="button-sort-mirrors"
            className="text-xs sm:text-sm"
          >
            Most Mirrors
          </Button>
          
          <Button
            variant={sortBy === "blocked-ratio" ? "default" : "outline"}
            size="sm"
            onClick={() => setSortBy("blocked-ratio")}
            data-testid="button-sort-blocked-ratio"
            className="text-xs sm:text-sm"
            disabled={isCalculatingRatios}
          >
            {isCalculatingRatios ? "Checking..." : "Most Blocked"}
          </Button>
          
          <Button
            variant={sortBy === "local" ? "default" : "outline"}
            size="sm"
            onClick={() => setSortBy("local")}
            data-testid="button-sort-local"
            className="text-xs sm:text-sm"
          >
            Local Games
          </Button>
          
          <Button
            variant={sortBy === "websites" ? "default" : "outline"}
            size="sm"
            onClick={() => setSortBy("websites")}
            data-testid="button-sort-websites"
            className="text-xs sm:text-sm"
          >
            Websites
          </Button>
        </div>

        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="gap-1"
            data-testid="button-clear-filters"
          >
            <X className="h-3 w-3" />
            Clear All
          </Button>
        )}
      </div>

      {/* Tag Filters */}
      {availableTags.length > 0 && (
        <div className="space-y-2">
          <span className="text-sm font-medium">Filter by tags:</span>
          <div className="flex flex-wrap gap-2">
            {availableTags.map(tag => (
              <Badge
                key={tag}
                variant={selectedTags.includes(tag) ? "default" : "outline"}
                className={`cursor-pointer hover-elevate ${
                  tag === "gogobeans original" 
                    ? selectedTags.includes(tag) 
                      ? "bg-brown text-white border-brown hover:bg-brown/80" 
                      : "border-brown text-brown hover:bg-brown hover:text-white"
                    : ""
                }`}
                onClick={() => toggleTag(tag)}
                data-testid={`tag-filter-${tag}`}
              >
                {tag.replace(/-/g, ' ')}
                {selectedTags.includes(tag) && (
                  <X className="h-3 w-3 ml-1" />
                )}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Results Summary */}
      <div className="text-sm text-muted-foreground">
        Showing {filteredGames.length} of {games.length} games
        {selectedTags.length > 0 && (
          <span> • Filtered by: {selectedTags.join(', ')}</span>
        )}
      </div>
    </div>
  );
}