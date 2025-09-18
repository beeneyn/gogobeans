import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { GameGrid } from "@/components/GameGrid";
import { Footer } from "@/components/Footer";
import type { Game } from "@shared/schema";

export default function Home() {
  // todo: remove mock functionality - replace with real data fetching
  const mockGames: Game[] = [
    {
      id: "1",
      title: "Space Adventure",
      url: "https://example.com/space-game",
      description: "Explore the cosmos in this thrilling space adventure game with stunning visuals and engaging gameplay mechanics.",
      thumbnail: "https://images.unsplash.com/photo-1446776653964-20c1d3a81b06?w=400&h=225&fit=crop"
    },
    {
      id: "2", 
      title: "Puzzle Master",
      url: "https://example.com/puzzle-game",
      description: "Challenge your mind with these brain-teasing puzzles that will test your logic and problem-solving skills.",
      thumbnail: "https://images.unsplash.com/photo-1606092195730-5d7b9af1efc5?w=400&h=225&fit=crop"
    },
    {
      id: "3",
      title: "Racing Thunder",
      url: "https://example.com/racing-game", 
      description: "High-speed racing action with realistic physics and stunning track environments.",
      thumbnail: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=400&h=225&fit=crop"
    },
    {
      id: "4",
      title: "Mystic Quest",
      url: "https://example.com/rpg-game",
      description: "Embark on an epic fantasy adventure filled with magic, monsters, and ancient mysteries.",
      thumbnail: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=225&fit=crop"
    },
    {
      id: "5",
      title: "Tower Defense Pro",
      url: "https://example.com/tower-defense",
      description: "Strategic tower defense gameplay with dozens of upgrades and challenging waves.",
      thumbnail: "https://images.unsplash.com/photo-1551103782-8ab07afd45c1?w=400&h=225&fit=crop"
    },
    {
      id: "6",
      title: "Cyber Runner",
      url: "https://example.com/cyber-runner",
      description: "Fast-paced cyberpunk platformer with neon aesthetics and electronic soundtrack.",
      thumbnail: "https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=400&h=225&fit=crop"
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <Hero />
      
      <main className="container py-16" id="games-section">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4" data-testid="text-games-title">
            Featured Game Websites
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto" data-testid="text-games-description">
            Discover handpicked game websites from our community. Each site is carefully selected 
            for quality and fun factor.
          </p>
        </div>
        
        <div className="flex justify-center">
          <div className="max-w-6xl w-full">
            <GameGrid games={mockGames} />
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}