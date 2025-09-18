import { GameGrid } from '../GameGrid';

export default function GameGridExample() {
  // todo: remove mock functionality
  const mockGames = [
    {
      id: "1",
      title: "Space Adventure",
      url: "https://example.com/space-game",
      description: "Explore the cosmos in this thrilling space adventure game.",
      thumbnail: "https://images.unsplash.com/photo-1446776653964-20c1d3a81b06?w=400&h=225&fit=crop"
    },
    {
      id: "2", 
      title: "Puzzle Master",
      url: "https://example.com/puzzle-game",
      description: "Challenge your mind with these brain-teasing puzzles.",
      thumbnail: "https://images.unsplash.com/photo-1606092195730-5d7b9af1efc5?w=400&h=225&fit=crop"
    },
    {
      id: "3",
      title: "Racing Thunder",
      url: "https://example.com/racing-game", 
      description: "High-speed racing action with realistic physics.",
      thumbnail: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=400&h=225&fit=crop"
    }
  ];

  return <GameGrid games={mockGames} />;
}