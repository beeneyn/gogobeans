import { useState } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Joystick, Star, Clock, Users, ArrowLeft, Circle, Square, Zap, Rocket, Move, Bug, Filter, Gamepad2, Target, Sword, Shield, Crown, Gem, Sparkles, Flame, Car, Puzzle, Wand2, Bomb, Heart, Music, Trophy, Upload } from "lucide-react";
import { Link } from "wouter";
import { EmulatorPlayer } from "@/components/EmulatorPlayer";

const retroGames = [
  // Atari 2600
  {
    id: "dig-dug-atari",
    title: "Dig Dug",
    year: "1983",
    genre: "Arcade",
    console: "Atari 2600",
    players: "1 Player",
    rating: 4.2,
    description: "Dig tunnels and defeat enemies by inflating them in this classic arcade game.",
    thumbnail: Bug,
    playTime: "10-20 min",
    emulatorUrl: "https://ccported.github.io/emulator?core=atari2600&rom=Dig%20Dug%20(1983)%20(Atari).zip"
  },
  {
    id: "space-invaders-atari",
    title: "Space Invaders",
    year: "1980",
    genre: "Shooter",
    console: "Atari 2600",
    players: "1-2 Players",
    rating: 4.5,
    description: "Defend Earth from waves of alien invaders in this legendary arcade shooter.",
    thumbnail: Target,
    playTime: "10-30 min",
    emulatorUrl: "https://ccported.github.io/emulator?core=atari2600&rom=Space%20Invaders%20(USA).zip"
  },
  
  // DOS Games - Enhanced Collection
  {
    id: "cyber-puck",
    title: "Cyber Puck",
    year: "1994",
    genre: "Sports",
    console: "DOS",
    players: "1-2 Players",
    rating: 3.9,
    description: "Futuristic hockey with robots and power-ups in cyberpunk setting.",
    thumbnail: Gamepad2,
    playTime: "1-3 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=dos&rom=cyber_puck.jsdos"
  },
  {
    id: "blake-stone",
    title: "Blake Stone: Aliens of Gold",
    year: "1993",
    genre: "FPS",
    console: "DOS",
    players: "1 Player",
    rating: 4.1,
    description: "Sci-fi first-person shooter with advanced AI and multiple weapons.",
    thumbnail: Target,
    playTime: "8-12 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=dos&rom=bstone.jsdos"
  },
  {
    id: "bio-menace",
    title: "Bio Menace",
    year: "1993",
    genre: "Platformer",
    console: "DOS",
    players: "1 Player",
    rating: 4.2,
    description: "Action platformer featuring CIA agent Snake Logan battling mutants.",
    thumbnail: Bug,
    playTime: "6-10 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=dos&rom=bmenace.jsdos"
  },
  {
    id: "aoe-dos",
    title: "Age of Empires",
    year: "1997",
    genre: "Strategy",
    console: "DOS",
    players: "1-8 Players",
    rating: 4.7,
    description: "Build civilizations and conquer enemies in this legendary real-time strategy game.",
    thumbnail: Crown,
    playTime: "10-20 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=dos&rom=AOE.jsdos"
  },
  {
    id: "aoe2-dos",
    title: "Age of Empires II",
    year: "1999",
    genre: "Strategy",
    console: "DOS",
    players: "1-8 Players",
    rating: 4.8,
    description: "The acclaimed sequel featuring medieval civilizations and campaigns.",
    thumbnail: Sword,
    playTime: "15-30 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=dos&rom=aoe2.jsdos"
  },
  {
    id: "doom-dos",
    title: "Doom",
    year: "1993",
    genre: "FPS",
    console: "DOS",
    players: "1 Player",
    rating: 4.8,
    description: "Fight demons on Mars in this groundbreaking first-person shooter.",
    thumbnail: Flame,
    playTime: "6-10 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=dos&rom=doom.jsdos"
  },
  {
    id: "duke-nukem-3d",
    title: "Duke Nukem 3D",
    year: "1996",
    genre: "FPS",
    console: "DOS",
    players: "1 Player",
    rating: 4.6,
    description: "Save the world from alien invasion with attitude and heavy weapons.",
    thumbnail: Rocket,
    playTime: "8-12 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=dos&rom=dn3d.jsdos"
  },
  {
    id: "duke1-dos",
    title: "Duke Nukem",
    year: "1991",
    genre: "Platformer",
    console: "DOS",
    players: "1 Player",
    rating: 4.3,
    description: "The original side-scrolling adventure that started the Duke Nukem franchise.",
    thumbnail: Zap,
    playTime: "3-5 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=dos&rom=duke1.jsdos"
  },
  {
    id: "duke2-dos",
    title: "Duke Nukem II",
    year: "1993",
    genre: "Platformer",
    console: "DOS",
    players: "1 Player",
    rating: 4.4,
    description: "Duke returns in this improved sequel with better graphics and gameplay.",
    thumbnail: Rocket,
    playTime: "4-6 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=dos&rom=duke2.jsdos"
  },
  {
    id: "jazz-jackrabbit",
    title: "Jazz Jackrabbit",
    year: "1994",
    genre: "Platformer",
    console: "DOS",
    players: "1 Player",
    rating: 4.4,
    description: "Fast-paced platformer starring a heroic rabbit with a big gun.",
    thumbnail: Zap,
    playTime: "4-6 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=dos&rom=jazz_jackrabbit.jsdos"
  },
  {
    id: "commander-keen-1",
    title: "Commander Keen: Marooned on Mars",
    year: "1990",
    genre: "Platformer",
    console: "DOS",
    players: "1 Player",
    rating: 4.3,
    description: "Billy Blaze's first adventure as Commander Keen on the red planet.",
    thumbnail: Rocket,
    playTime: "2-3 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=dos&rom=keen1.jsdos"
  },
  {
    id: "commander-keen-4",
    title: "Commander Keen: Secret of the Oracle",
    year: "1991",
    genre: "Platformer",
    console: "DOS",
    players: "1 Player",
    rating: 4.4,
    description: "Keen must stop the Shikadi and save the Oracle in this classic episode.",
    thumbnail: Rocket,
    playTime: "3-4 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=dos&rom=keen4.jsdos"
  },
  {
    id: "quake2-dos",
    title: "Quake II",
    year: "1997",
    genre: "FPS",
    console: "DOS",
    players: "1 Player",
    rating: 4.6,
    description: "Fight the alien Strogg in this acclaimed sequel to Quake.",
    thumbnail: Target,
    playTime: "8-12 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=dos&rom=quake2.jsdos"
  },
  {
    id: "wolfenstein-3d",
    title: "Wolfenstein 3D",
    year: "1992",
    genre: "FPS",
    console: "DOS",
    players: "1 Player",
    rating: 4.5,
    description: "Escape from Castle Wolfenstein in this pioneering first-person shooter.",
    thumbnail: Target,
    playTime: "4-6 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=dos&rom=w3d.jsdos"
  },
  {
    id: "raptor-dos",
    title: "Raptor: Call of the Shadows",
    year: "1994",
    genre: "Shoot 'em up",
    console: "DOS",
    players: "1 Player",
    rating: 4.3,
    description: "Pilot a futuristic fighter jet in this intense scrolling shooter.",
    thumbnail: Rocket,
    playTime: "3-5 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=dos&rom=raptor_call_of_the_shadows.jsdos"
  },
  {
    id: "skyroads-dos",
    title: "SkyRoads",
    year: "1993",
    genre: "Racing",
    console: "DOS",
    players: "1 Player",
    rating: 4.2,
    description: "Navigate treacherous roads in space in this unique racing/puzzle game.",
    thumbnail: Move,
    playTime: "2-4 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=dos&rom=skyroads.jsdos"
  },
  
  // GameBoy
  {
    id: "pocket-monsters-gb",
    title: "Pocket Monsters (JP)",
    year: "1996",
    genre: "RPG",
    console: "GameBoy",
    players: "1 Player",
    rating: 4.8,
    description: "The original Japanese version of Pokémon that started the phenomenon.",
    thumbnail: Circle,
    playTime: "25-40 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gb&rom=pocket_monsters.gb.zip"
  },
  {
    id: "pokemon-red",
    title: "Pokémon Red",
    year: "1996",
    genre: "RPG",
    console: "GameBoy",
    players: "1 Player",
    rating: 4.9,
    description: "Begin your Pokémon journey in the Kanto region. Gotta catch 'em all!",
    thumbnail: Flame,
    playTime: "25-40 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gb&rom=pokemon_red.gb.zip"
  },
  {
    id: "pokemon-blue",
    title: "Pokémon Blue",
    year: "1996",
    genre: "RPG",
    console: "GameBoy",
    players: "1 Player",
    rating: 4.9,
    description: "The companion to Pokémon Red with exclusive creatures to discover.",
    thumbnail: Square,
    playTime: "25-40 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gb&rom=pokemon_blue_version.gb.zip"
  },
  {
    id: "pokemon-yellow",
    title: "Pokémon Yellow",
    year: "1998",
    genre: "RPG",
    console: "GameBoy",
    players: "1 Player",
    rating: 4.8,
    description: "Enhanced Pokémon experience featuring Pikachu as your starter companion.",
    thumbnail: Zap,
    playTime: "25-40 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gb&rom=pokemon_yellow_version_special_pikachu_edition.gb.zip"
  },
  {
    id: "pokemon-gold",
    title: "Pokémon Gold",
    year: "1999",
    genre: "RPG",
    console: "GameBoy",
    players: "1 Player",
    rating: 4.8,
    description: "Explore the Johto region in this groundbreaking sequel with day/night cycles.",
    thumbnail: Crown,
    playTime: "30-50 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gb&rom=pokemon_gold_version.gb.zip"
  },
  {
    id: "pokemon-silver",
    title: "Pokémon Silver",
    year: "1999",
    genre: "RPG",
    console: "GameBoy",
    players: "1 Player",
    rating: 4.8,
    description: "The companion to Gold with exclusive Pokémon and storyline differences.",
    thumbnail: Shield,
    playTime: "30-50 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gb&rom=pokemon_silver_edition.gb.zip"
  },
  {
    id: "pokemon-crystal",
    title: "Pokémon Crystal",
    year: "2001",
    genre: "RPG",
    console: "GameBoy",
    players: "1 Player",
    rating: 4.7,
    description: "The definitive Generation II Pokémon experience with animated sprites.",
    thumbnail: Gem,
    playTime: "30-50 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gb&rom=pokemon_crystal_version.gb.zip"
  },
  
  // GameBoy Color
  {
    id: "aladdin-gbc",
    title: "Aladdin",
    year: "1994",
    genre: "Platformer",
    console: "GameBoy Color",
    players: "1 Player",
    rating: 4.3,
    description: "Join Aladdin on his magical adventure through Agrabah in full color.",
    thumbnail: Crown,
    playTime: "3-5 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gbc&rom=Aladdin%20(Europe)%20(En,Fr,De,Es,It,Nl).zip"
  },
  
  // GameBoy Advance - Major Titles
  {
    id: "pokemon-emerald",
    title: "Pokémon Emerald",
    year: "2004",
    genre: "RPG",
    console: "GameBoy Advance",
    players: "1 Player",
    rating: 4.8,
    description: "The enhanced Hoenn region adventure featuring both Team Magma and Aqua.",
    thumbnail: Gem,
    playTime: "30-50 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=Pokemon%20-%20Emerald%20Version%20(USA,%20Europe).zip"
  },
  {
    id: "pokemon-firered",
    title: "Pokémon FireRed",
    year: "2004",
    genre: "RPG",
    console: "GameBoy Advance",
    players: "1 Player",
    rating: 4.7,
    description: "The Kanto region remade with modern graphics and features.",
    thumbnail: Flame,
    playTime: "25-40 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=Pokemon%20-%20FireRed%20Version%20(USA,%20Europe)%20(Rev%201).zip"
  },
  {
    id: "pokemon-leafgreen",
    title: "Pokémon LeafGreen",
    year: "2004",
    genre: "RPG",
    console: "GameBoy Advance",
    players: "1 Player",
    rating: 4.7,
    description: "The companion to FireRed, remaking the Blue version experience.",
    thumbnail: Square,
    playTime: "25-40 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=Pokemon%20-%20Leaf%20Green%20(USA)%20(Pirate).zip"
  },
  {
    id: "pokemon-ruby",
    title: "Pokémon Ruby",
    year: "2002",
    genre: "RPG",
    console: "GameBoy Advance",
    players: "1 Player",
    rating: 4.6,
    description: "Begin your adventure in the Hoenn region with new Pokémon and abilities.",
    thumbnail: Flame,
    playTime: "25-35 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=Pokemon%20-%20Ruby%20Version%20(USA,%20Europe).zip"
  },
  {
    id: "pokemon-sapphire",
    title: "Pokémon Sapphire",
    year: "2002",
    genre: "RPG",
    console: "GameBoy Advance",
    players: "1 Player",
    rating: 4.6,
    description: "Explore Hoenn with different Pokémon and Team Aqua storyline.",
    thumbnail: Square,
    playTime: "25-35 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=Pokemon%20-%20Sapphire%20Version%20(USA,%20Europe).zip"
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
    thumbnail: Crown,
    playTime: "15-25 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=Legend%20of%20Zelda,%20The%20-%20The%20Minish%20Cap%20(Europe)%20(En,Fr,De,Es,It).zip"
  },
  {
    id: "zelda-alttp-gba",
    title: "The Legend of Zelda: A Link to the Past",
    year: "2002",
    genre: "Adventure",
    console: "GameBoy Advance",
    players: "1 Player",
    rating: 4.8,
    description: "The SNES classic enhanced for GBA with Four Swords multiplayer mode.",
    thumbnail: Sword,
    playTime: "12-20 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=Legend%20of%20Zelda,%20The%20-%20A%20Link%20to%20the%20Past%20and%20Four%20Swords%20(Europe)%20(En,Fr,De,Es,It).zip"
  },
  {
    id: "metroid-zero-mission",
    title: "Metroid: Zero Mission",
    year: "2004",
    genre: "Adventure",
    console: "GameBoy Advance",
    players: "1 Player",
    rating: 4.6,
    description: "The original Metroid completely reimagined with modern gameplay.",
    thumbnail: Zap,
    playTime: "6-10 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=Metroid%20-%20Zero%20Mission%20(USA).zip"
  },
  {
    id: "metroid-fusion",
    title: "Metroid Fusion",
    year: "2002",
    genre: "Adventure",
    console: "GameBoy Advance",
    players: "1 Player",
    rating: 4.5,
    description: "Samus faces her deadliest enemy yet - a parasitic doppelganger.",
    thumbnail: Bug,
    playTime: "8-12 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=metroid_fusion.gba.zip"
  },
  {
    id: "super-mario-advance-2",
    title: "Super Mario Advance 2: Super Mario World",
    year: "2001",
    genre: "Platformer",
    console: "GameBoy Advance",
    players: "1 Player",
    rating: 4.7,
    description: "Super Mario World enhanced for the Game Boy Advance with new features.",
    thumbnail: Circle,
    playTime: "6-10 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=Super%20Mario%20Advance%202%20-%20Super%20Mario%20World%20(USA,%20Australia).zip"
  },
  {
    id: "super-mario-bros-gba",
    title: "Super Mario Bros.",
    year: "2001",
    genre: "Platformer",
    console: "GameBoy Advance",
    players: "1 Player",
    rating: 4.8,
    description: "The NES classic brought to Game Boy Advance in Super Mario Advance.",
    thumbnail: Circle,
    playTime: "3-5 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=Super%20Mario%20Bros.%20(USA,%20Europe).zip"
  },
  {
    id: "mario-kart-super-circuit",
    title: "Mario Kart: Super Circuit",
    year: "2001",
    genre: "Racing",
    console: "GameBoy Advance",
    players: "1-4 Players",
    rating: 4.5,
    description: "Take Mario Kart portable with classic tracks and new GBA courses.",
    thumbnail: Gamepad2,
    playTime: "3-6 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=Mario%20Kart%20-%20Super%20Circuit%20(Europe).zip"
  },
  {
    id: "mario-luigi-superstar-saga",
    title: "Mario & Luigi: Superstar Saga",
    year: "2003",
    genre: "RPG",
    console: "GameBoy Advance",
    players: "1 Player",
    rating: 4.7,
    description: "The Mario Bros. team up in this hilarious RPG adventure in the Beanbean Kingdom.",
    thumbnail: Crown,
    playTime: "20-30 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=Mario%20%26%20Luigi%20-%20Superstar%20Saga%20(USA).zip"
  },
  {
    id: "kirby-amazing-mirror",
    title: "Kirby & The Amazing Mirror",
    year: "2004",
    genre: "Platformer",
    console: "GameBoy Advance",
    players: "1-4 Players",
    rating: 4.4,
    description: "Kirby's non-linear adventure through a mirror world with multiplayer support.",
    thumbnail: Circle,
    playTime: "6-10 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=Kirby%20&%20The%20Amazing%20Mirror%20(Europe)%20(En,Fr,De,Es,It).zip"
  },
  {
    id: "kirby-nightmare-dreamland",
    title: "Kirby: Nightmare in Dream Land",
    year: "2002",
    genre: "Platformer",
    console: "GameBoy Advance",
    players: "1-4 Players",
    rating: 4.5,
    description: "The NES Kirby's Adventure remade with beautiful 32-bit graphics.",
    thumbnail: Circle,
    playTime: "4-8 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=Kirby%20-%20Nightmare%20in%20Dream%20Land%20(Europe)%20(En,Fr,De,Es,It)%20(Virtual%20Console).zip"
  },
  {
    id: "final-fantasy-tactics-advance",
    title: "Final Fantasy Tactics Advance",
    year: "2003",
    genre: "Strategy RPG",
    console: "GameBoy Advance",
    players: "1 Player",
    rating: 4.6,
    description: "Tactical RPG featuring Marche and his friends in the world of Ivalice.",
    thumbnail: Sword,
    playTime: "50-80 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=final_fantasy_tactics_advance_(USA)"
  },
  {
    id: "castlevania-aria-of-sorrow",
    title: "Castlevania: Aria of Sorrow",
    year: "2003",
    genre: "Action",
    console: "GameBoy Advance",
    players: "1 Player",
    rating: 4.7,
    description: "Soma Cruz explores Dracula's castle with the power to absorb enemy souls.",
    thumbnail: Shield,
    playTime: "8-15 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=Castlevania%20(Europe).zip"
  },
  {
    id: "fire-emblem-blazing-blade",
    title: "Fire Emblem: The Blazing Blade",
    year: "2003",
    genre: "Strategy RPG",
    console: "GameBoy Advance",
    players: "1 Player",
    rating: 4.8,
    description: "The first Fire Emblem released in the West, featuring tactical combat and permadeath.",
    thumbnail: Sword,
    playTime: "30-50 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=Fire%20Emblem%20-%20The%20Blazing%20Blade%20(USA).zip"
  },
  {
    id: "fire-emblem-sacred-stones",
    title: "Fire Emblem: The Sacred Stones",
    year: "2004",
    genre: "Strategy RPG",
    console: "GameBoy Advance",
    players: "1 Player",
    rating: 4.7,
    description: "The sequel featuring branching paths and optional post-game content.",
    thumbnail: Gem,
    playTime: "25-40 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=Fire%20Emblem%20-%20The%20Sacred%20Stones%20(USA).zip"
  },
  {
    id: "fire-emblem-binding-blade",
    title: "Fire Emblem: The Binding Blade",
    year: "2002",
    genre: "Strategy RPG",
    console: "GameBoy Advance",
    players: "1 Player",
    rating: 4.6,
    description: "Roy's adventure in this Japan-exclusive Fire Emblem with English translation.",
    thumbnail: Sword,
    playTime: "30-45 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=Fire%20Emblem%20-%20The%20Binding%20Blade%20(English%20Translation).zip"
  },
  {
    id: "final-fantasy-4-advance",
    title: "Final Fantasy IV Advance",
    year: "2005",
    genre: "RPG",
    console: "GameBoy Advance",
    players: "1 Player",
    rating: 4.7,
    description: "The classic SNES RPG enhanced for Game Boy Advance with new content.",
    thumbnail: Crown,
    playTime: "25-35 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=Final%20Fantasy%20IV%20Advance%20(USA).zip"
  },
  {
    id: "final-fantasy-5-advance",
    title: "Final Fantasy V Advance",
    year: "2006",
    genre: "RPG",
    console: "GameBoy Advance",
    players: "1 Player",
    rating: 4.6,
    description: "The job system classic brought to GBA with additional content.",
    thumbnail: Wand2,
    playTime: "30-40 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=Final%20Fantasy%20V%20Advance%20(USA).zip"
  },
  {
    id: "final-fantasy-6-advance",
    title: "Final Fantasy VI Advance",
    year: "2007",
    genre: "RPG",
    console: "GameBoy Advance",
    players: "1 Player",
    rating: 4.8,
    description: "Often considered the best Final Fantasy, now portable with extras.",
    thumbnail: Crown,
    playTime: "35-50 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=Final%20Fantasy%20VI%20Advance%20(USA).zip"
  },
  {
    id: "mother-3",
    title: "Mother 3",
    year: "2006",
    genre: "RPG",
    console: "GameBoy Advance",
    players: "1 Player",
    rating: 4.9,
    description: "The beloved sequel to EarthBound with high-quality English translation.",
    thumbnail: Heart,
    playTime: "25-35 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=Mother%203%20(English%20Translation)%20(HQ%20Sound).zip"
  },
  {
    id: "warioware-inc",
    title: "WarioWare, Inc.: Mega Microgame$!",
    year: "2003",
    genre: "Party",
    console: "GameBoy Advance",
    players: "1 Player",
    rating: 4.5,
    description: "Frantic microgames in this innovative and hilarious collection.",
    thumbnail: Zap,
    playTime: "3-6 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=WarioWare,%20Inc.%20-%20Mega%20Microgame$!%20(USA).zip"
  },
  {
    id: "metal-slug-advance",
    title: "Metal Slug Advance",
    year: "2004",
    genre: "Run and Gun",
    console: "GameBoy Advance",
    players: "1 Player",
    rating: 4.4,
    description: "High-octane military action in this portable Metal Slug adventure.",
    thumbnail: Bomb,
    playTime: "3-5 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=Metal%20Slug%20Advance%20(USA).zip"
  },
  {
    id: "tekken-advance",
    title: "Tekken Advance",
    year: "2001",
    genre: "Fighting",
    console: "GameBoy Advance",
    players: "1-2 Players",
    rating: 4.2,
    description: "3D fighting action adapted for the Game Boy Advance.",
    thumbnail: Target,
    playTime: "2-4 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=Tekken%20Advance%20(USA).zip"
  },
  {
    id: "super-street-fighter-2-turbo",
    title: "Super Street Fighter II Turbo Revival",
    year: "2001",
    genre: "Fighting",
    console: "GameBoy Advance",
    players: "1-2 Players",
    rating: 4.5,
    description: "The classic fighting game with all characters and modes intact.",
    thumbnail: Sword,
    playTime: "2-5 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=Super%20Street%20Fighter%20II%20Turbo%20Revival%20(USA).zip"
  },
  {
    id: "dragon-ball-advance-adventure",
    title: "Dragon Ball: Advanced Adventure",
    year: "2004",
    genre: "Action",
    console: "GameBoy Advance",
    players: "1 Player",
    rating: 4.4,
    description: "Relive Goku's early adventures in this action-packed platformer.",
    thumbnail: Zap,
    playTime: "4-6 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=Dragon%20Ball%20-%20Advanced%20Adventure%20(USA).zip"
  },
  {
    id: "dragon-ball-z-supersonic-warriors",
    title: "Dragon Ball Z: Supersonic Warriors",
    year: "2004",
    genre: "Fighting",
    console: "GameBoy Advance",
    players: "1-2 Players",
    rating: 4.3,
    description: "Fast-paced DBZ fighting with authentic transformations and combos.",
    thumbnail: Flame,
    playTime: "3-6 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=Dragon%20Ball%20Z%20-%20Supersonic%20Warriors%20(USA).zip"
  },
  {
    id: "grand-theft-auto-gba",
    title: "Grand Theft Auto",
    year: "2004",
    genre: "Action",
    console: "GameBoy Advance",
    players: "1 Player",
    rating: 4.2,
    description: "The original top-down GTA experience on a portable system.",
    thumbnail: Car,
    playTime: "6-10 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=Grand%20Theft%20Auto%20(USA).zip"
  },
  {
    id: "need-for-speed-underground",
    title: "Need for Speed: Underground",
    year: "2003",
    genre: "Racing",
    console: "GameBoy Advance",
    players: "1 Player",
    rating: 4.3,
    description: "Street racing and car customization in this portable NFS experience.",
    thumbnail: Car,
    playTime: "4-8 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=Need%20for%20Speed%20-%20Underground%20(USA,%20Europe)%20(En,Fr,De,It).zip"
  },
  {
    id: "need-for-speed-underground-2",
    title: "Need for Speed: Underground 2",
    year: "2004",
    genre: "Racing",
    console: "GameBoy Advance",
    players: "1 Player",
    rating: 4.4,
    description: "Enhanced street racing with more cars, tracks, and customization.",
    thumbnail: Car,
    playTime: "5-10 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=Need%20for%20Speed%20-%20Underground%202%20(USA,%20Europe)%20(En,Fr,De,It).zip"
  },
  {
    id: "sonic-advance",
    title: "Sonic Advance",
    year: "2001",
    genre: "Platformer",
    console: "GameBoy Advance",
    players: "1-4 Players",
    rating: 4.4,
    description: "Classic 2D Sonic gameplay with 4 playable characters.",
    thumbnail: Zap,
    playTime: "3-6 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=Sonic%20Advance.gba"
  },
  {
    id: "sonic-advance-battle",
    title: "Sonic Advance and Sonic Battle",
    year: "2003",
    genre: "Platformer",
    console: "GameBoy Advance",
    players: "1-4 Players",
    rating: 4.3,
    description: "Double pack featuring Sonic Advance and the fighting game Sonic Battle.",
    thumbnail: Gamepad2,
    playTime: "6-12 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=Sonic%20Advance%20and%20Sonic%20Battle%20(Europe)%20(En,Ja,Fr,De,Es+En,Ja,Fr,De,Es,It).zip"
  },
  {
    id: "spider-man-gba",
    title: "Spider-Man",
    year: "2002",
    genre: "Action",
    console: "GameBoy Advance",
    players: "1 Player",
    rating: 4.1,
    description: "Web-slinging action based on the 2002 Spider-Man movie.",
    thumbnail: Move,
    playTime: "4-6 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=Spider-Man%20(USA,%20Europe).zip"
  },
  {
    id: "spider-man-battle-ny",
    title: "Spider-Man: Battle for New York",
    year: "2006",
    genre: "Action",
    console: "GameBoy Advance",
    players: "1 Player",
    rating: 4.0,
    description: "Play as both Spider-Man and Green Goblin in this dual-character adventure.",
    thumbnail: Shield,
    playTime: "3-5 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=Spider-Man%20-%20Battle%20for%20New%20York%20(Europe)%20(En,Fr,De,Es,It).zip"
  },
  {
    id: "ultimate-spider-man",
    title: "Ultimate Spider-Man",
    year: "2005",
    genre: "Action",
    console: "GameBoy Advance",
    players: "1 Player",
    rating: 4.2,
    description: "Comic book-style adventure featuring both Spider-Man and Venom.",
    thumbnail: Bug,
    playTime: "4-6 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=Ultimate%20Spider-Man%20(USA).zip"
  },
  {
    id: "naruto-ninja-council",
    title: "Naruto: Ninja Council",
    year: "2006",
    genre: "Action",
    console: "GameBoy Advance",
    players: "1 Player",
    rating: 4.1,
    description: "Play as Naruto in this action-packed ninja adventure.",
    thumbnail: Sword,
    playTime: "4-6 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=Naruto%20-%20Ninja%20Council%20(USA).zip"
  },
  {
    id: "naruto-ninja-council-2",
    title: "Naruto: Ninja Council 2",
    year: "2006",
    genre: "Action",
    console: "GameBoy Advance",
    players: "1 Player",
    rating: 4.2,
    description: "The sequel with improved combat and more playable characters.",
    thumbnail: Target,
    playTime: "5-7 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=Naruto%20-%20Ninja%20Council%202%20(USA).zip"
  },
  {
    id: "puyo-puyo-fever-gba",
    title: "Puyo Puyo Fever",
    year: "2004",
    genre: "Puzzle",
    console: "GameBoy Advance",
    players: "1-2 Players",
    rating: 4.3,
    description: "Addictive puzzle gameplay with colorful Puyo characters.",
    thumbnail: Puzzle,
    playTime: "2-10 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=Puyo%20Puyo%20Fever.gba"
  },
  {
    id: "minna-de-puyo-puyo",
    title: "Minna de Puyo Puyo",
    year: "2001",
    genre: "Puzzle",
    console: "GameBoy Advance",
    players: "1-4 Players",
    rating: 4.2,
    description: "Multiplayer Puyo Puyo action for up to 4 players.",
    thumbnail: Puzzle,
    playTime: "2-8 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=Minna%20de%20Puyo%20Puyo.gba"
  },
  {
    id: "apotris-gba",
    title: "Apotris",
    year: "2020",
    genre: "Puzzle",
    console: "GameBoy Advance",
    players: "1 Player",
    rating: 4.4,
    description: "Modern Tetris-style puzzle game designed for Game Boy Advance.",
    thumbnail: Square,
    playTime: "1-5 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=Apotris.gba"
  },
  {
    id: "apotris-2",
    title: "Apotris 2",
    year: "2021",
    genre: "Puzzle",
    console: "GameBoy Advance",
    players: "1 Player",
    rating: 4.5,
    description: "Enhanced sequel with new modes and improved features.",
    thumbnail: Square,
    playTime: "1-6 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=Apotris%202.gba"
  },
  {
    id: "mame-arcade-volume-2",
    title: "MAME Arcade Games Volume 2",
    year: "2004",
    genre: "Arcade Collection",
    console: "GameBoy Advance",
    players: "1-2 Players",
    rating: 4.3,
    description: "Collection of classic arcade games ported to Game Boy Advance.",
    thumbnail: Trophy,
    playTime: "5-20 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=MAME%20Arcade%20Games%20Volume%202.gba"
  },
  {
    id: "msx-games-bundle-am",
    title: "MSX Games Bundle (A-M)",
    year: "2004",
    genre: "Retro Collection",
    console: "GameBoy Advance",
    players: "1-2 Players",
    rating: 4.2,
    description: "Classic MSX computer games compiled for Game Boy Advance.",
    thumbnail: Trophy,
    playTime: "10-30 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=MSX%20Games%20Bundle%20(A-M).gba"
  },
  {
    id: "msx-games-bundle-nz",
    title: "MSX Games Bundle (N-Z)",
    year: "2004",
    genre: "Retro Collection",
    console: "GameBoy Advance",
    players: "1-2 Players",
    rating: 4.2,
    description: "More classic MSX computer games for Game Boy Advance.",
    thumbnail: Trophy,
    playTime: "10-30 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=MSX%20Games%20Bundle%20(N-Z).gba"
  },
  {
    id: "neo-geo-pocket-ad",
    title: "Neo Geo Pocket Games Bundle (A-D)",
    year: "2004",
    genre: "Retro Collection",
    console: "GameBoy Advance",
    players: "1-2 Players",
    rating: 4.1,
    description: "Neo Geo Pocket games adapted for Game Boy Advance.",
    thumbnail: Gamepad2,
    playTime: "8-25 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=Neo%20Geo%20Pocket%20Games%20Bundle%20(A-D).gba"
  },
  {
    id: "neo-geo-pocket-em",
    title: "Neo Geo Pocket Games Bundle (E-M)",
    year: "2004",
    genre: "Retro Collection",
    console: "GameBoy Advance",
    players: "1-2 Players",
    rating: 4.1,
    description: "More Neo Geo Pocket classics for portable gaming.",
    thumbnail: Gamepad2,
    playTime: "8-25 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=Neo%20Geo%20Pocket%20Games%20Bundle%20(E-M).gba"
  },
  {
    id: "sega-game-gear-ag",
    title: "Sega Game Gear Games Bundle (A-G)",
    year: "2004",
    genre: "Retro Collection",
    console: "GameBoy Advance",
    players: "1-2 Players",
    rating: 4.0,
    description: "Classic Sega Game Gear titles compiled for GBA.",
    thumbnail: Trophy,
    playTime: "10-30 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=Sega%20Game%20Gear%20Games%20Bundle%20(A-G).gba"
  },
  {
    id: "sega-game-gear-ho",
    title: "Sega Game Gear Games Bundle (H-O)",
    year: "2004",
    genre: "Retro Collection",
    console: "GameBoy Advance",
    players: "1-2 Players",
    rating: 4.0,
    description: "More Sega Game Gear classics for portable play.",
    thumbnail: Trophy,
    playTime: "10-30 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=Sega%20Game%20Gear%20Games%20Bundle%20(H-O).gba"
  },
  {
    id: "sega-master-system-hr",
    title: "Sega Master System Games Bundle (H-R)",
    year: "2004",
    genre: "Retro Collection",
    console: "GameBoy Advance",
    players: "1-2 Players",
    rating: 4.0,
    description: "Classic Sega Master System games on Game Boy Advance.",
    thumbnail: Trophy,
    playTime: "10-35 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=Sega%20Master%20System%20Games%20Bundle%20(H-R).gba"
  },
  {
    id: "turbografx-16-ad",
    title: "TurboGrafx-16 Games Bundle (A-D)",
    year: "2004",
    genre: "Retro Collection",
    console: "GameBoy Advance",
    players: "1-2 Players",
    rating: 4.1,
    description: "TurboGrafx-16 classics adapted for Game Boy Advance.",
    thumbnail: Rocket,
    playTime: "8-30 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=Turbo%20Grafixs%2016%20Games%20Bundle%20(A-D).gba"
  },
  {
    id: "green-beret",
    title: "Green Beret",
    year: "2004",
    genre: "Action",
    console: "GameBoy Advance",
    players: "1 Player",
    rating: 3.9,
    description: "Classic military action game ported to Game Boy Advance.",
    thumbnail: Target,
    playTime: "2-4 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=Green%20Beret.gba"
  },
  {
    id: "kuniokun",
    title: "Kunio-kun",
    year: "2004",
    genre: "Beat 'em up",
    console: "GameBoy Advance",
    players: "1 Player",
    rating: 4.0,
    description: "Classic Japanese beat 'em up action with Kunio and friends.",
    thumbnail: Target,
    playTime: "3-5 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=kuniokun.gba"
  },
  {
    id: "yie-ar-kung-fu",
    title: "Yie Ar Kung-Fu Arcade",
    year: "2004",
    genre: "Fighting",
    console: "GameBoy Advance",
    players: "1 Player",
    rating: 3.8,
    description: "Classic Konami fighting game recreated for Game Boy Advance.",
    thumbnail: Sword,
    playTime: "1-3 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=gba&rom=YieArKungFuArcade.gba"
  },
  
  // Nintendo 64
  {
    id: "super-mario-64",
    title: "Super Mario 64",
    year: "1996",
    genre: "Platformer",
    console: "Nintendo 64",
    players: "1 Player",
    rating: 4.9,
    description: "The revolutionary 3D platformer that defined a generation of gaming.",
    thumbnail: Circle,
    playTime: "8-15 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=n64&rom=Super%20Mario%2064%20(USA).zip"
  },
  {
    id: "zelda-ocarina-of-time",
    title: "The Legend of Zelda: Ocarina of Time",
    year: "1998",
    genre: "Adventure",
    console: "Nintendo 64",
    players: "1 Player",
    rating: 4.9,
    description: "Link's first 3D adventure and one of the greatest games ever made.",
    thumbnail: Crown,
    playTime: "25-40 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=n64&rom=legend_of_zelda_the_ocarina_of_time.n64.zip"
  },
  {
    id: "zelda-majoras-mask",
    title: "The Legend of Zelda: Majora's Mask",
    year: "2000",
    genre: "Adventure",
    console: "Nintendo 64",
    players: "1 Player",
    rating: 4.8,
    description: "Link travels through time to save Termina in this dark and unique adventure.",
    thumbnail: Shield,
    playTime: "20-35 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=n64&rom=The%20Legend%20of%20Zelda%20-%20Majora%27s%20Mask%20(USA).zip"
  },
  {
    id: "mario-kart-64",
    title: "Mario Kart 64",
    year: "1996",
    genre: "Racing",
    console: "Nintendo 64",
    players: "1-4 Players",
    rating: 4.8,
    description: "Race with Mario and friends in this beloved kart racing classic.",
    thumbnail: Gamepad2,
    playTime: "2-4 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=n64&rom=Mario%20Kart%2064%20(USA).zip"
  },
  {
    id: "banjo-kazooie",
    title: "Banjo-Kazooie",
    year: "1998",
    genre: "Platformer",
    console: "Nintendo 64",
    players: "1 Player",
    rating: 4.7,
    description: "Join the bear and bird duo on their first colorful collectathon adventure.",
    thumbnail: Move,
    playTime: "10-15 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=n64&rom=Banjo-Kazooie%20(USA)%20(Rev%201).zip"
  },
  {
    id: "banjo-tooie",
    title: "Banjo-Tooie",
    year: "2000",
    genre: "Platformer",
    console: "Nintendo 64",
    players: "1 Player",
    rating: 4.6,
    description: "The bigger, more ambitious sequel to Banjo-Kazooie with interconnected worlds.",
    thumbnail: Move,
    playTime: "15-25 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=n64&rom=Banjo-Tooie%20(USA).zip"
  },
  {
    id: "paper-mario",
    title: "Paper Mario",
    year: "2000",
    genre: "RPG",
    console: "Nintendo 64",
    players: "1 Player",
    rating: 4.6,
    description: "A unique RPG featuring Mario in a charming paper-craft world.",
    thumbnail: Square,
    playTime: "20-30 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=n64&rom=Paper%20Mario%20(USA).zip"
  },
  {
    id: "kirby-64",
    title: "Kirby 64: The Crystal Shards",
    year: "2000",
    genre: "Platformer",
    console: "Nintendo 64",
    players: "1-4 Players",
    rating: 4.4,
    description: "Kirby's first 3D adventure featuring power combination abilities.",
    thumbnail: Circle,
    playTime: "6-12 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=n64&rom=Kirby%2064%20-%20The%20Crystal%20Shards%20(USA).zip"
  },
  
  // Nintendo DS
  {
    id: "pokemon-platinum",
    title: "Pokémon Platinum",
    year: "2008",
    genre: "RPG",
    console: "Nintendo DS",
    players: "1 Player",
    rating: 4.7,
    description: "The definitive Sinnoh region experience with enhanced features.",
    thumbnail: Sparkles,
    playTime: "40-60 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=nds&rom=Pokemon%20Platinum%20Version.nds"
  },
  {
    id: "mario-kart-ds",
    title: "Mario Kart DS",
    year: "2005",
    genre: "Racing",
    console: "Nintendo DS",
    players: "1-8 Players",
    rating: 4.6,
    description: "Take kart racing portable with dual screens and wireless multiplayer.",
    thumbnail: Gamepad2,
    playTime: "3-6 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=nds&rom=Mario%20Kart%20DS.nds"
  },
  {
    id: "apotris-nds",
    title: "Apotris (NDS)",
    year: "2020",
    genre: "Puzzle",
    console: "Nintendo DS",
    players: "1 Player",
    rating: 4.4,
    description: "Modern Tetris-style puzzle game designed for Nintendo DS dual screens.",
    thumbnail: Square,
    playTime: "1-5 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=nds&rom=Apotris.gba"
  },
  {
    id: "puyo-pop-fever-nds",
    title: "Puyo Pop Fever",
    year: "2004",
    genre: "Puzzle",
    console: "Nintendo DS",
    players: "1-2 Players",
    rating: 4.3,
    description: "Classic Puyo puzzle action enhanced for Nintendo DS.",
    thumbnail: Puzzle,
    playTime: "2-8 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=nds&rom=Puyo%20Pop%20Fever.nds"
  },
  {
    id: "puyo-puyo-7",
    title: "Puyo Puyo 7",
    year: "2009",
    genre: "Puzzle",
    console: "Nintendo DS",
    players: "1-4 Players",
    rating: 4.4,
    description: "The latest Puyo Puyo with new transformation mechanics.",
    thumbnail: Puzzle,
    playTime: "3-10 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=nds&rom=Puyo%20Puyo%207.nds"
  },
  {
    id: "puyo-puyo-fever-two",
    title: "Puyo Puyo Fever Two!",
    year: "2005",
    genre: "Puzzle",
    console: "Nintendo DS",
    players: "1-4 Players",
    rating: 4.3,
    description: "Enhanced sequel with new characters and game modes.",
    thumbnail: Puzzle,
    playTime: "3-12 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=nds&rom=Puyo%20Puyo%20Fever%20Two!.nds"
  },
  {
    id: "puyo-puyo-15th",
    title: "Puyo Puyo! 15th Anniversary",
    year: "2006",
    genre: "Puzzle",
    console: "Nintendo DS",
    players: "1-4 Players",
    rating: 4.5,
    description: "Anniversary collection featuring multiple Puyo Puyo game modes.",
    thumbnail: Trophy,
    playTime: "5-15 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=nds&rom=Puyo%20Puyo!%20Puyopuyo%2015th%20Anniversary.nds"
  },
  
  // Dreamcast
  {
    id: "sonic-adventure",
    title: "Sonic Adventure",
    year: "1998",
    genre: "Platformer",
    console: "Dreamcast",
    players: "1 Player",
    rating: 4.4,
    description: "Sonic's first full 3D adventure featuring multiple playable characters.",
    thumbnail: Zap,
    playTime: "8-12 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=dreamcast&rom=[GDI]%20Sonic%20Adventure%20(US)[51000-A].zip"
  },
  {
    id: "sonic-adventure-2",
    title: "Sonic Adventure 2",
    year: "2001",
    genre: "Platformer",
    console: "Dreamcast",
    players: "1 Player",
    rating: 4.5,
    description: "The sequel featuring Shadow the Hedgehog and improved gameplay.",
    thumbnail: Move,
    playTime: "10-15 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=dreamcast&rom=[GDI]%20Sonic%20Adventure%202%20(US).zip"
  },
  {
    id: "street-fighter-3rd-strike",
    title: "Street Fighter III: 3rd Strike",
    year: "1999",
    genre: "Fighting",
    console: "Dreamcast",
    players: "1-2 Players",
    rating: 4.8,
    description: "The pinnacle of 2D fighting games with perfect mechanics and presentation.",
    thumbnail: Sword,
    playTime: "2-4 hours",
    emulatorUrl: "https://ccported.github.io/emulator?core=dreamcast&rom=[GDI]%20Street%20Fighter%20III%20-%203rd%20Strike%20V1.001%20(US).zip"
  }
];

const consoles = ["All", "Atari 2600", "DOS", "GameBoy", "GameBoy Color", "GameBoy Advance", "Nintendo 64", "Nintendo DS", "Dreamcast"];

// Helper function to parse ccported URL and create local ROM URL
function parseEmulatorUrl(emulatorUrl: string): { romUrl: string; core: string } | null {
  try {
    const url = new URL(emulatorUrl);
    const core = url.searchParams.get('core');
    const rom = url.searchParams.get('rom');
    
    if (core && rom) {
      // Create local proxy ROM URL
      const romUrl = `/api/roms/${core}/${rom}`;
      return { romUrl, core };
    }
  } catch (error) {
    console.error('Failed to parse emulator URL:', error);
  }
  return null;
}

export default function Emubeans() {
  const [selectedConsole, setSelectedConsole] = useState<string>("All");
  const [emulatorState, setEmulatorState] = useState<{
    isOpen: boolean;
    romUrl: string;
    gameTitle: string;
    console: string;
    core: string;
  }>({
    isOpen: false,
    romUrl: "",
    gameTitle: "",
    console: "",
    core: "",
  });
  
  const handlePlayGame = (gameId: string) => {
    const game = retroGames.find(g => g.id === gameId);
    if (!game) return;
    
    if (game.emulatorUrl) {
      const parsed = parseEmulatorUrl(game.emulatorUrl);
      if (parsed) {
        setEmulatorState({
          isOpen: true,
          romUrl: parsed.romUrl,
          gameTitle: game.title,
          console: game.console,
          core: parsed.core,
        });
      } else {
        // Fallback to external link if parsing fails
        window.open(game.emulatorUrl, '_blank');
      }
    } else {
      alert(`Loading ${game.title}... (Emulator integration coming soon!)`);
    }
  };
  
  const handleCloseEmulator = () => {
    setEmulatorState({
      isOpen: false,
      romUrl: "",
      gameTitle: "",
      console: "",
      core: "",
    });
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
            
            <div className="flex items-center justify-center gap-4 text-sm text-muted-foreground mb-6">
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
            
            {/* Upload Your Own ROMs Button */}
            <div className="flex justify-center">
              <Link href="/emulator-upload">
                <Button 
                  size="lg" 
                  className="gap-2 bg-gradient-to-r from-primary to-accent hover:opacity-90"
                  data-testid="button-upload-roms"
                >
                  <Upload className="h-4 w-4" />
                  Upload Your Own ROMs
                </Button>
              </Link>
            </div>
          </div>

          {/* ROM Availability Notice */}
          <div className="max-w-3xl mx-auto mb-8">
            <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
              <div className="flex gap-3">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-medium text-blue-200 mb-1">Having ROM Issues?</h3>
                  <p className="text-xs text-blue-200/80 mb-2">
                    Some games may show "Network Error" due to ROM availability from external sources. 
                  </p>
                  <p className="text-xs text-blue-200 font-medium">
                    ✨ Use the "Upload Your Own ROMs" button above to play any game you own!
                  </p>
                  <p className="text-xs text-blue-200/60 mt-2">
                    Find legal homebrew ROMs at: Homebrew Hub (hh.gbdev.io) or itch.io homebrew collections
                  </p>
                </div>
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

          {/* Powered By Section */}
          <div className="mt-12 text-center border-t border-border pt-8">
            <p className="text-sm text-muted-foreground">
              Powered by{" "}
              <a 
                href="https://ccported.github.io" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-primary hover:underline font-medium"
                data-testid="link-ccported"
              >
                CCPorted
              </a>
            </p>
          </div>
        </div>
      </main>
      
      <Footer />
      
      {/* Emulator Modal */}
      <EmulatorPlayer
        isOpen={emulatorState.isOpen}
        onClose={handleCloseEmulator}
        romUrl={emulatorState.romUrl}
        gameTitle={emulatorState.gameTitle}
        console={emulatorState.console}
        core={emulatorState.core}
      />
    </div>
  );
}