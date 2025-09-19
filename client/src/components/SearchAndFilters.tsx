import { useState, useMemo, useEffect } from "react";
import { Search, Filter, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Game } from "@shared/schema";

interface SearchAndFiltersProps {
  games: Game[];
  onFilteredGames: (filteredGames: Game[]) => void;
}

export function SearchAndFilters({ games, onFilteredGames }: SearchAndFiltersProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<"title" | "popular" | "favorites">("title");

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

      return matchesSearch && matchesTags;
    });

    // Sort games
    switch (sortBy) {
      case "popular":
        filtered.sort((a, b) => (b.click_count || 0) - (a.click_count || 0));
        break;
      case "favorites":
        filtered.sort((a, b) => (b.favorites_count || 0) - (a.favorites_count || 0));
        break;
      case "title":
      default:
        filtered.sort((a, b) => a.title.localeCompare(b.title));
        break;
    }

    return filtered;
  }, [games, searchQuery, selectedTags, sortBy]);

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
  };

  const hasActiveFilters = searchQuery || selectedTags.length > 0 || sortBy !== "title";

  return (
    <div className="space-y-4 mb-8">
      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search games..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
          data-testid="input-search"
        />
      </div>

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
                className="cursor-pointer hover-elevate"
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