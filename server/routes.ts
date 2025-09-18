import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertGameSchema } from "@shared/schema";
import { fromZodError } from "zod-validation-error";

export async function registerRoutes(app: Express): Promise<Server> {
  // Games API routes
  
  // GET /api/games - Get all games
  app.get("/api/games", async (req, res) => {
    try {
      const games = await storage.getAllGames();
      res.json(games);
    } catch (error) {
      console.error("Error fetching games:", error);
      res.status(500).json({ error: "Failed to fetch games" });
    }
  });

  // GET /api/games/:id - Get a specific game
  app.get("/api/games/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const game = await storage.getGame(id);
      
      if (!game) {
        return res.status(404).json({ error: "Game not found" });
      }
      
      res.json(game);
    } catch (error) {
      console.error("Error fetching game:", error);
      res.status(500).json({ error: "Failed to fetch game" });
    }
  });

  // POST /api/games - Create a new game
  app.post("/api/games", async (req, res) => {
    try {
      const result = insertGameSchema.safeParse(req.body);
      
      if (!result.success) {
        const validationError = fromZodError(result.error);
        return res.status(400).json({ error: validationError.message });
      }

      const game = await storage.createGame(result.data);
      res.status(201).json(game);
    } catch (error) {
      console.error("Error creating game:", error);
      res.status(500).json({ error: "Failed to create game" });
    }
  });

  // Add some sample data if the database is empty
  app.post("/api/games/seed", async (req, res) => {
    try {
      const existingGames = await storage.getAllGames();
      
      if (existingGames.length === 0) {
        const sampleGames = [
          {
            title: "Cool Math Games",
            url: "https://www.coolmathgames.com/",
            description: "Fun educational games that make learning math enjoyable",
            thumbnail: null,
          },
          {
            title: "Kongregate", 
            url: "https://www.kongregate.com/",
            description: "Thousands of free online games from indie developers",
            thumbnail: null,
          },
          {
            title: "Itch.io",
            url: "https://itch.io/",
            description: "Platform for independent digital creators with a focus on games",
            thumbnail: null,
          },
        ];

        const createdGames = [];
        for (const gameData of sampleGames) {
          const game = await storage.createGame(gameData);
          createdGames.push(game);
        }

        res.json({ message: "Sample games created", games: createdGames });
      } else {
        res.json({ message: "Games already exist", count: existingGames.length });
      }
    } catch (error) {
      console.error("Error seeding games:", error);
      res.status(500).json({ error: "Failed to seed games" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
