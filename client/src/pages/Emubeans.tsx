import { useState } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Joystick, Star, Clock, Users, ArrowLeft, Circle, Square, Zap, Rocket, Move, Bug, Filter } from "lucide-react";
import { Link } from "wouter";

const retroGames = [
  {
    id: "super-mario-bros",
    title: "Super Mario Bros.",
    year: "1985",
    genre: "Platformer",
    console: "NES",
    players: "1-2 Players",
    rating: 4.9,
    description: "Join Mario on his classic adventure to rescue Princess Peach from Bowser's castle.",
    thumbnail: Circle,
    playTime: "30-60 min"
  },
  {
    id: "tetris",
    title: "Tetris",
    year: "1989",
    genre: "Puzzle",
    console: "GameBoy",
    players: "1 Player",
    rating: 4.8,
    description: "Stack falling blocks to create complete lines in this addictive puzzle classic.",
    thumbnail: Square,
    playTime: "10-30 min"
  },
  {
    id: "super-metroid",
    title: "Super Metroid",
    year: "1994",
    genre: "Adventure",
    console: "SNES",
    players: "1 Player",
    rating: 4.7,
    description: "Explore the alien planet Zebes in this atmospheric sci-fi adventure.",
    thumbnail: Zap,
    playTime: "8-12 hours"
  },
  {
    id: "zelda-minish-cap",
    title: "The Legend of Zelda: The Minish Cap",
    year: "2004",
    genre: "Adventure",
    console: "GameBoy Advance",
    players: "1 Player",
    rating: 4.6,
    description: "Shrink down to tiny size and explore a magical world in this charming Zelda adventure.",
    thumbnail: Rocket,
    playTime: "15-25 hours"
  },
  {
    id: "pokemon-diamond",
    title: "Pokémon Diamond",
    year: "2006",
    genre: "RPG",
    console: "Nintendo DS",
    players: "1 Player",
    rating: 4.5,
    description: "Become a Pokémon trainer and explore the Sinnoh region in this beloved RPG.",
    thumbnail: Move,
    playTime: "40-80 hours"
  },
  {
    id: "duck-hunt",
    title: "Duck Hunt",
    year: "1984",
    genre: "Shooter",
    console: "NES",
    players: "1-2 Players",
    rating: 4.4,
    description: "Use the light gun to hunt ducks in this classic arcade-style shooter.",
    thumbnail: Bug,
    playTime: "10-20 min"
  }
];

const consoles = ["All", "NES", "SNES", "GameBoy", "GameBoy Advance", "Nintendo DS"];

export default function Emubeans() {
  const [selectedConsole, setSelectedConsole] = useState<string>("All");
  
  const handlePlayGame = (gameId: string) => {
    // For now, just show an alert - in a real implementation, this would launch the emulator
    alert(`Loading ${retroGames.find(g => g.id === gameId)?.title}... (Emulator integration coming soon!)`);
  };

  const filteredGames = selectedConsole === "All" 
    ? retroGames 
    : retroGames.filter(game => game.console === selectedConsole);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="py-16">
        <div className="container">
          {/* Header Section */}
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">
                <Button variant="ghost" size="sm" className="gap-2" data-testid="button-back-home">
                  <ArrowLeft className="h-4 w-4" />
                  Back to Home
                </Button>
              </Link>
            </div>
            
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="w-16 h-16 bg-primary/10 rounded-lg flex items-center justify-center">
                <Joystick className="h-8 w-8 text-primary" />
              </div>
              <h1 className="text-4xl sm:text-5xl font-bold" data-testid="text-emubeans-title">
                Emubeans
              </h1>
            </div>
            
            <p className="text-lg text-muted-foreground max-w-3xl mx-auto mb-6" data-testid="text-emubeans-description">
              Experience the golden age of gaming with our collection of classic arcade and console games. 
              All games run directly in your browser with authentic retro gameplay and pixel-perfect graphics.
            </p>
            
            <div className="flex items-center justify-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Joystick className="h-4 w-4" />
                <span>{filteredGames.length} Games</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                <span>Instant Play</span>
              </div>
              <div className="flex items-center gap-1">
                <Users className="h-4 w-4" />
                <span>No Registration</span>
              </div>
            </div>
          </div>

          {/* Console Filter */}
          <div className="mb-8 flex justify-center">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <Select value={selectedConsole} onValueChange={setSelectedConsole}>
                <SelectTrigger className="w-48" data-testid="select-console">
                  <SelectValue placeholder="Filter by console" />
                </SelectTrigger>
                <SelectContent>
                  {consoles.map((console) => (
                    <SelectItem key={console} value={console} data-testid={`option-${console.toLowerCase().replace(/\s+/g, '-')}`}>
                      {console}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Games Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {filteredGames.map((game) => (
              <Card key={game.id} className="border-primary/20 hover-elevate group" data-testid={`card-game-${game.id}`}>
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center" data-testid={`thumbnail-${game.id}`}>
                        <game.thumbnail className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-lg" data-testid={`title-${game.id}`}>
                          {game.title}
                        </CardTitle>
                        <CardDescription data-testid={`year-${game.id}`}>
                          {game.year} • {game.console}
                        </CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                      <span data-testid={`rating-${game.id}`}>{game.rating}</span>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="pt-0">
                  <p className="text-sm text-muted-foreground mb-4 leading-relaxed" data-testid={`description-${game.id}`}>
                    {game.description}
                  </p>
                  
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex gap-2 flex-wrap">
                      <Badge variant="secondary" className="text-xs" data-testid={`console-${game.id}`}>
                        {game.console}
                      </Badge>
                      <Badge variant="secondary" className="text-xs" data-testid={`players-${game.id}`}>
                        {game.players}
                      </Badge>
                      <Badge variant="outline" className="text-xs" data-testid={`playtime-${game.id}`}>
                        {game.playTime}
                      </Badge>
                    </div>
                  </div>
                  
                  <Button 
                    onClick={() => handlePlayGame(game.id)}
                    className="w-full gap-2 bg-[#7C3626] border-[#5c281d] text-white hover:bg-[#5c281d] dark:bg-[#7C3626] dark:border-[#5c281d] dark:text-white dark:hover:bg-[#5c281d]"
                    data-testid={`button-play-${game.id}`}
                  >
                    <Joystick className="h-4 w-4" />
                    Play Now
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
          
          {/* Coming Soon Section */}
          <div className="mt-16 text-center">
            <h3 className="text-2xl font-bold mb-4" data-testid="text-coming-soon">
              More Games Coming Soon
            </h3>
            <p className="text-muted-foreground max-w-2xl mx-auto mb-6" data-testid="text-coming-soon-description">
              We're constantly adding more classic games to our emulator. Stay tuned for updates 
              including console games, handheld classics, and community requested titles.
            </p>
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <span>Next update:</span>
              <Badge variant="outline">Donkey Kong • Ms. Pac-Man • Galaga</Badge>
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}