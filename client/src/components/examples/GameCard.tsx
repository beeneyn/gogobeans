import { GameCard } from '../GameCard';

export default function GameCardExample() {
  // todo: remove mock functionality
  const mockGame = {
    id: "1",
    title: "Space Adventure",
    url: "https://example.com/space-game",
    description: "Explore the cosmos in this thrilling space adventure game with stunning visuals and engaging gameplay.",
    thumbnail: "https://images.unsplash.com/photo-1446776653964-20c1d3a81b06?w=400&h=225&fit=crop"
  };

  return <GameCard game={mockGame} />;
}