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

  // GET /api/games/random - Get a random game
  app.get("/api/games/random", async (req, res) => {
    try {
      const game = await storage.getRandomGame();
      
      if (!game) {
        return res.status(404).json({ error: "No games found" });
      }
      
      res.json(game);
    } catch (error) {
      console.error("Error fetching random game:", error);
      res.status(500).json({ error: "Failed to fetch random game" });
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

  // PATCH /api/games/:id - Update a game
  app.patch("/api/games/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updateSchema = insertGameSchema.partial().strict();
      const result = updateSchema.safeParse(req.body);
      
      if (!result.success) {
        const validationError = fromZodError(result.error);
        return res.status(400).json({ error: validationError.message });
      }

      // Check if payload has any fields to update
      if (Object.keys(result.data).length === 0) {
        return res.status(400).json({ error: "No fields to update" });
      }

      // Pre-check game existence to disambiguate errors
      const existingGame = await storage.getGame(id);
      if (!existingGame) {
        return res.status(404).json({ error: "Game not found" });
      }

      const game = await storage.updateGame(id, result.data);
      
      if (!game) {
        return res.status(500).json({ error: "Failed to update game" });
      }
      
      res.json(game);
    } catch (error) {
      console.error("Error updating game:", error);
      res.status(500).json({ error: "Failed to update game" });
    }
  });

  // DELETE /api/games/:id - Delete a game
  app.delete("/api/games/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteGame(id);
      
      if (!deleted) {
        return res.status(404).json({ error: "Game not found" });
      }
      
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting game:", error);
      res.status(500).json({ error: "Failed to delete game" });
    }
  });

  // POST /api/games/:id/click - Track a game click
  app.post("/api/games/:id/click", async (req, res) => {
    try {
      const { id } = req.params;
      
      // Check if game exists first
      const existingGame = await storage.getGame(id);
      if (!existingGame) {
        return res.status(404).json({ error: "Game not found" });
      }
      
      const updatedGame = await storage.incrementGameClicks(id);
      
      if (!updatedGame) {
        return res.status(500).json({ error: "Failed to track click" });
      }
      
      res.json({ success: true, click_count: updatedGame.click_count });
    } catch (error) {
      console.error("Error tracking game click:", error);
      res.status(500).json({ error: "Failed to track click" });
    }
  });

  // POST /api/games/:id/favorite - Track a favorite
  app.post("/api/games/:id/favorite", async (req, res) => {
    try {
      const { id } = req.params;
      
      // Check if game exists first
      const existingGame = await storage.getGame(id);
      if (!existingGame) {
        return res.status(404).json({ error: "Game not found" });
      }
      
      const updatedGame = await storage.incrementGameFavorites(id);
      
      if (!updatedGame) {
        return res.status(500).json({ error: "Failed to track favorite" });
      }
      
      res.json({ success: true, favorites_count: updatedGame.favorites_count });
    } catch (error) {
      console.error("Error tracking game favorite:", error);
      res.status(500).json({ error: "Failed to track favorite" });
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
            urls: ["https://www.coolmathgames.com/"],
            description: "Fun educational games that make learning math enjoyable",
            thumbnail: null,
          },
          {
            title: "Kongregate", 
            urls: ["https://www.kongregate.com/"],
            description: "Thousands of free online games from indie developers",
            thumbnail: null,
          },
          {
            title: "Itch.io",
            urls: ["https://itch.io/"],
            description: "Platform for independent digital creators with a focus of games",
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
