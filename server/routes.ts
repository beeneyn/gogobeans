import type { Express, Request } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertGameSchema, insertSubmissionSchema, insertReviewSchema, insertAnnouncementSchema, insertLeaderboardSchema, insertCommentSchema, insertUserFavoriteSchema, type User, type PublicUser } from "@shared/schema";
import { fromZodError } from "zod-validation-error";
import bcrypt from "bcrypt";
import { z } from "zod";

// Extend Request type to include session
interface AuthenticatedRequest extends Request {
  session: any;
}

// Safe user mapping function to exclude sensitive fields
function toPublicUser(user: User): PublicUser {
  const { password_hash, ...publicUser } = user;
  return publicUser;
}

// Middleware for admin authentication
const requireAdmin = async (req: AuthenticatedRequest, res: any, next: any) => {
  if (!req.session?.user?.is_admin) {
    return res.status(403).json({ error: "Admin access required" });
  }
  next();
};

// Middleware for user authentication
const requireAuth = async (req: AuthenticatedRequest, res: any, next: any) => {
  if (!req.session?.user) {
    return res.status(401).json({ error: "Authentication required" });
  }
  next();
};

// Login schema
const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

// Register schema  
const registerSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  adminKey: z.string().min(1, "Admin key is required for registration"),
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      // Use toPublicUser to exclude sensitive fields like password_hash
      res.json(toPublicUser(user));
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Legacy authentication routes (keeping for backward compatibility)
  
  // POST /api/auth/register - Register a new user
  app.post("/api/auth/register", async (req, res) => {
    try {
      const result = registerSchema.safeParse(req.body);
      
      if (!result.success) {
        const validationError = fromZodError(result.error);
        return res.status(400).json({ error: validationError.message });
      }

      const { username, email, password, adminKey } = result.data;

      // Check if username already exists
      const existingUser = await storage.getUserByUsername(username);
      if (existingUser) {
        return res.status(400).json({ error: "Username already exists" });
      }

      // Check if email already exists
      const existingEmail = await storage.getUserByEmail(email);
      if (existingEmail) {
        return res.status(400).json({ error: "Email already exists" });
      }

      // Hash password
      const password_hash = await bcrypt.hash(password, 10);
      
      // Check if admin key is provided and valid
      const is_admin = Boolean(adminKey && adminKey === process.env.ADMIN_KEY);

      const user = await storage.createUser({
        username,
        email,
        password_hash,
        is_admin,
      });

      // Don't return password hash
      const { password_hash: _, ...safeUser } = user;
      res.status(201).json({ user: safeUser });
    } catch (error) {
      console.error("Error registering user:", error);
      res.status(500).json({ error: "Failed to register user" });
    }
  });

  // POST /api/auth/login - Login user
  app.post("/api/auth/login", async (req, res) => {
    try {
      const result = loginSchema.safeParse(req.body);
      
      if (!result.success) {
        const validationError = fromZodError(result.error);
        return res.status(400).json({ error: validationError.message });
      }

      const { username, password } = result.data;

      const user = await storage.getUserByUsername(username);
      if (!user || !user.password_hash) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const passwordMatch = await bcrypt.compare(password, user.password_hash);
      if (!passwordMatch) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      // Store user in session
      (req as AuthenticatedRequest).session.user = {
        id: user.id,
        username: user.username,
        email: user.email,
        is_admin: user.is_admin,
      };

      const { password_hash: _, ...safeUser } = user;
      res.json({ user: safeUser });
    } catch (error) {
      console.error("Error logging in:", error);
      res.status(500).json({ error: "Failed to login" });
    }
  });

  // POST /api/auth/logout - Logout user
  app.post("/api/auth/logout", (req, res) => {
    (req as AuthenticatedRequest).session?.destroy((err: any) => {
      if (err) {
        return res.status(500).json({ error: "Failed to logout" });
      }
      res.json({ success: true });
    });
  });

  // GET /api/auth/me - Get current user
  app.get("/api/auth/me", (req, res) => {
    const authReq = req as AuthenticatedRequest;
    if (!authReq.session?.user) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    res.json({ user: authReq.session.user });
  });

  // Leaderboards API routes
  
  // GET /api/leaderboards/:gameName - Get leaderboard for a specific game
  app.get("/api/leaderboards/:gameName", async (req, res) => {
    try {
      const { gameName } = req.params;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
      
      const leaderboard = await storage.getLeaderboard(gameName, limit);
      
      // Sanitize response to remove sensitive user data
      const sanitizedLeaderboard = leaderboard.map(entry => ({
        id: entry.id,
        user_id: entry.user_id,
        game_name: entry.game_name,
        score: entry.score,
        level: entry.level,
        achieved_at: entry.achieved_at,
        user: {
          id: entry.user.id,
          username: entry.user.username
          // Remove password_hash, email, and other sensitive fields
        }
      }));
      
      res.json(sanitizedLeaderboard);
    } catch (error) {
      console.error("Error fetching leaderboard:", error);
      res.status(500).json({ error: "Failed to fetch leaderboard" });
    }
  });

  // POST /api/leaderboards - Submit a new score
  app.post("/api/leaderboards", requireAuth, async (req, res) => {
    try {
      const result = insertLeaderboardSchema.safeParse({
        ...req.body,
        user_id: (req as AuthenticatedRequest).session.user.id
      });
      
      if (!result.success) {
        const validationError = fromZodError(result.error);
        return res.status(400).json({ error: validationError.message });
      }

      // Check if user already has a score for this game
      const existingEntry = await storage.getUserLeaderboardEntry(result.data.user_id, result.data.game_name);
      
      if (existingEntry) {
        // Only update if new score is higher
        if (result.data.score > existingEntry.score) {
          const updatedEntry = await storage.updateLeaderboardEntry(existingEntry.id, {
            score: result.data.score,
            level: result.data.level,
          });
          res.json(updatedEntry);
        } else {
          res.json({ message: "Score not high enough to update leaderboard", current_best: existingEntry.score });
        }
      } else {
        // Create new entry
        const entry = await storage.createLeaderboardEntry(result.data);
        res.status(201).json(entry);
      }
    } catch (error) {
      console.error("Error submitting score:", error);
      res.status(500).json({ error: "Failed to submit score" });
    }
  });

  // Comments API routes
  
  // GET /api/games/:gameId/comments - Get comments for a specific game
  app.get("/api/games/:gameId/comments", async (req, res) => {
    try {
      const { gameId } = req.params;
      const comments = await storage.getGameComments(gameId);
      res.json(comments);
    } catch (error) {
      console.error("Error fetching comments:", error);
      res.status(500).json({ error: "Failed to fetch comments" });
    }
  });

  // POST /api/games/:gameId/comments - Add a comment to a game
  app.post("/api/games/:gameId/comments", requireAuth, async (req, res) => {
    try {
      const { gameId } = req.params;
      const result = insertCommentSchema.safeParse({
        ...req.body,
        game_id: gameId,
        user_id: (req as AuthenticatedRequest).session.user.id
      });
      
      if (!result.success) {
        const validationError = fromZodError(result.error);
        return res.status(400).json({ error: validationError.message });
      }

      const comment = await storage.createComment(result.data);
      
      // Get the comment with user info
      const comments = await storage.getGameComments(gameId);
      const newComment = comments.find(c => c.id === comment.id);
      
      res.status(201).json(newComment);
    } catch (error) {
      console.error("Error creating comment:", error);
      res.status(500).json({ error: "Failed to create comment" });
    }
  });

  // DELETE /api/comments/:id - Delete a comment
  app.delete("/api/comments/:id", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const authReq = req as AuthenticatedRequest;
      
      // Check if user owns the comment or is admin
      const comments = await storage.getGameComments(''); // We'll need to modify this
      const comment = comments.find(c => c.id === id);
      
      if (!comment) {
        return res.status(404).json({ error: "Comment not found" });
      }
      
      if (comment.user_id !== authReq.session.user.id && !authReq.session.user.is_admin) {
        return res.status(403).json({ error: "You can only delete your own comments" });
      }
      
      const success = await storage.deleteComment(id);
      if (success) {
        res.json({ success: true });
      } else {
        res.status(404).json({ error: "Comment not found" });
      }
    } catch (error) {
      console.error("Error deleting comment:", error);
      res.status(500).json({ error: "Failed to delete comment" });
    }
  });

  // User Favorites API routes
  
  // GET /api/user/favorites - Get user's favorite games
  app.get("/api/user/favorites", requireAuth, async (req, res) => {
    try {
      const authReq = req as AuthenticatedRequest;
      const favorites = await storage.getUserFavorites(authReq.session.user.id);
      res.json(favorites);
    } catch (error) {
      console.error("Error fetching user favorites:", error);
      res.status(500).json({ error: "Failed to fetch favorites" });
    }
  });

  // POST /api/games/:gameId/favorite - Add game to favorites
  app.post("/api/games/:gameId/favorite", requireAuth, async (req, res) => {
    try {
      const { gameId } = req.params;
      const authReq = req as AuthenticatedRequest;
      
      // Check if already favorited
      const isFavorited = await storage.isGameFavorited(authReq.session.user.id, gameId);
      if (isFavorited) {
        return res.status(400).json({ error: "Game already in favorites" });
      }
      
      const favorite = await storage.createUserFavorite({
        user_id: authReq.session.user.id,
        game_id: gameId
      });
      
      // Update game favorites count
      await storage.incrementGameFavorites(gameId);
      
      res.status(201).json(favorite);
    } catch (error) {
      console.error("Error adding to favorites:", error);
      res.status(500).json({ error: "Failed to add to favorites" });
    }
  });

  // DELETE /api/games/:gameId/favorite - Remove game from favorites
  app.delete("/api/games/:gameId/favorite", requireAuth, async (req, res) => {
    try {
      const { gameId } = req.params;
      const authReq = req as AuthenticatedRequest;
      
      const success = await storage.deleteUserFavorite(authReq.session.user.id, gameId);
      if (success) {
        res.json({ success: true });
      } else {
        res.status(404).json({ error: "Favorite not found" });
      }
    } catch (error) {
      console.error("Error removing from favorites:", error);
      res.status(500).json({ error: "Failed to remove from favorites" });
    }
  });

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

  // GET /api/games/:id/reviews - Get reviews for a specific game
  app.get("/api/games/:id/reviews", async (req, res) => {
    try {
      const { id } = req.params;
      
      // Check if game exists first
      const existingGame = await storage.getGame(id);
      if (!existingGame) {
        return res.status(404).json({ error: "Game not found" });
      }
      
      const reviews = await storage.getGameReviews(id);
      res.json(reviews);
    } catch (error) {
      console.error("Error fetching game reviews:", error);
      res.status(500).json({ error: "Failed to fetch reviews" });
    }
  });

  // POST /api/games/:id/reviews - Submit a review for a game
  app.post("/api/games/:id/reviews", async (req, res) => {
    try {
      const { id } = req.params;
      
      // Check if game exists first
      const existingGame = await storage.getGame(id);
      if (!existingGame) {
        return res.status(404).json({ error: "Game not found" });
      }
      
      // Validate review data
      const result = insertReviewSchema.safeParse({ ...req.body, game_id: id });
      
      if (!result.success) {
        const validationError = fromZodError(result.error);
        return res.status(400).json({ error: validationError.message });
      }

      const review = await storage.createReview(result.data);
      res.status(201).json(review);
    } catch (error) {
      console.error("Error creating review:", error);
      res.status(500).json({ error: "Failed to create review" });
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

  // Submission routes
  
  // POST /api/submissions - Submit a new game
  app.post("/api/submissions", async (req, res) => {
    try {
      const result = insertSubmissionSchema.safeParse(req.body);
      
      if (!result.success) {
        const validationError = fromZodError(result.error);
        return res.status(400).json({ error: validationError.message });
      }

      const submission = await storage.createSubmission(result.data);
      res.status(201).json(submission);
    } catch (error) {
      console.error("Error creating submission:", error);
      res.status(500).json({ error: "Failed to create submission" });
    }
  });

  // Admin routes (require admin authentication)
  
  // GET /api/admin/submissions - Get all submissions (admin only)
  app.get("/api/admin/submissions", requireAdmin, async (req, res) => {
    try {
      const submissions = await storage.getAllSubmissions();
      res.json(submissions);
    } catch (error) {
      console.error("Error fetching submissions:", error);
      res.status(500).json({ error: "Failed to fetch submissions" });
    }
  });

  // GET /api/admin/submissions/pending - Get pending submissions (admin only)
  app.get("/api/admin/submissions/pending", requireAdmin, async (req, res) => {
    try {
      const submissions = await storage.getPendingSubmissions();
      res.json(submissions);
    } catch (error) {
      console.error("Error fetching pending submissions:", error);
      res.status(500).json({ error: "Failed to fetch pending submissions" });
    }
  });

  // POST /api/admin/submissions/:id/approve - Approve submission (admin only)
  app.post("/api/admin/submissions/:id/approve", requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const reviewerId = (req as AuthenticatedRequest).session.user.id;
      
      const submission = await storage.getSubmission(id);
      if (!submission) {
        return res.status(404).json({ error: "Submission not found" });
      }

      // Approve submission and convert to game
      const approvedSubmission = await storage.approveSubmission(id, reviewerId);
      if (!approvedSubmission) {
        return res.status(500).json({ error: "Failed to approve submission" });
      }

      // Create game from submission
      const gameData = {
        title: submission.title,
        urls: submission.urls,
        description: submission.description,
        thumbnail: submission.thumbnail,
        screenshot: submission.screenshot,
        tags: submission.tags || [],
      };

      const game = await storage.createGame(gameData);
      
      res.json({ submission: approvedSubmission, game });
    } catch (error) {
      console.error("Error approving submission:", error);
      res.status(500).json({ error: "Failed to approve submission" });
    }
  });

  // POST /api/admin/submissions/:id/reject - Reject submission (admin only)
  app.post("/api/admin/submissions/:id/reject", requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const reviewerId = (req as AuthenticatedRequest).session.user.id;
      
      const submission = await storage.getSubmission(id);
      if (!submission) {
        return res.status(404).json({ error: "Submission not found" });
      }

      const rejectedSubmission = await storage.rejectSubmission(id, reviewerId);
      if (!rejectedSubmission) {
        return res.status(500).json({ error: "Failed to reject submission" });
      }
      
      res.json(rejectedSubmission);
    } catch (error) {
      console.error("Error rejecting submission:", error);
      res.status(500).json({ error: "Failed to reject submission" });
    }
  });

  // DELETE /api/admin/games/:id - Delete game (admin only)  
  app.delete("/api/admin/games/:id", requireAdmin, async (req, res) => {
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

  // PATCH /api/admin/games/:id - Update game (admin only)
  app.patch("/api/admin/games/:id", requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const updateSchema = insertGameSchema.partial().strict();
      const result = updateSchema.safeParse(req.body);
      
      if (!result.success) {
        const validationError = fromZodError(result.error);
        return res.status(400).json({ error: validationError.message });
      }

      if (Object.keys(result.data).length === 0) {
        return res.status(400).json({ error: "No fields to update" });
      }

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

  // Announcement API routes
  
  // GET /api/announcements/active - Get active announcement (public)
  app.get("/api/announcements/active", async (req, res) => {
    try {
      const announcement = await storage.getActiveAnnouncement();
      res.json(announcement || null);
    } catch (error) {
      console.error("Error fetching active announcement:", error);
      res.status(500).json({ error: "Failed to fetch announcement" });
    }
  });

  // GET /api/admin/announcements - Get all announcements (admin only)
  app.get("/api/admin/announcements", requireAdmin, async (req, res) => {
    try {
      const announcements = await storage.getAllAnnouncements();
      res.json(announcements);
    } catch (error) {
      console.error("Error fetching announcements:", error);
      res.status(500).json({ error: "Failed to fetch announcements" });
    }
  });

  // POST /api/admin/announcements - Create new announcement (admin only)
  app.post("/api/admin/announcements", requireAdmin, async (req, res) => {
    try {
      const result = insertAnnouncementSchema.safeParse(req.body);
      
      if (!result.success) {
        const validationError = fromZodError(result.error);
        return res.status(400).json({ error: validationError.message });
      }

      const announcement = await storage.createAnnouncement(result.data);
      res.status(201).json(announcement);
    } catch (error) {
      console.error("Error creating announcement:", error);
      res.status(500).json({ error: "Failed to create announcement" });
    }
  });

  // PATCH /api/admin/announcements/:id - Update announcement (admin only)
  app.patch("/api/admin/announcements/:id", requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const result = insertAnnouncementSchema.partial().safeParse(req.body);
      
      if (!result.success) {
        const validationError = fromZodError(result.error);
        return res.status(400).json({ error: validationError.message });
      }

      const announcement = await storage.updateAnnouncement(id, result.data);
      if (!announcement) {
        return res.status(404).json({ error: "Announcement not found" });
      }
      
      res.json(announcement);
    } catch (error) {
      console.error("Error updating announcement:", error);
      res.status(500).json({ error: "Failed to update announcement" });
    }
  });

  // DELETE /api/admin/announcements/:id - Delete announcement (admin only)
  app.delete("/api/admin/announcements/:id", requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteAnnouncement(id);
      
      if (!deleted) {
        return res.status(404).json({ error: "Announcement not found" });
      }
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting announcement:", error);
      res.status(500).json({ error: "Failed to delete announcement" });
    }
  });

  // Developer API routes (public read-only access)
  
  // GET /api/public/games - Public games API for developers
  app.get("/api/public/games", async (req, res) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = Math.min(parseInt(req.query.limit as string) || 50, 100);
      const search = req.query.search as string;
      const tags = req.query.tags as string;
      const sortBy = req.query.sortBy as string || 'title';

      const games = await storage.getAllGames();
      
      // Filter games
      let filteredGames = games;
      
      if (search) {
        const searchLower = search.toLowerCase();
        filteredGames = filteredGames.filter(game => 
          game.title.toLowerCase().includes(searchLower) ||
          game.description?.toLowerCase().includes(searchLower)
        );
      }
      
      if (tags) {
        const tagList = tags.split(',').map(tag => tag.trim());
        filteredGames = filteredGames.filter(game =>
          tagList.some(tag => game.tags?.includes(tag))
        );
      }
      
      // Sort games
      switch (sortBy) {
        case 'popular':
          filteredGames.sort((a, b) => (b.click_count || 0) - (a.click_count || 0));
          break;
        case 'favorites':
          filteredGames.sort((a, b) => (b.favorites_count || 0) - (a.favorites_count || 0));
          break;
        case 'title':
        default:
          filteredGames.sort((a, b) => a.title.localeCompare(b.title));
          break;
      }
      
      // Paginate
      const startIndex = (page - 1) * limit;
      const endIndex = startIndex + limit;
      const paginatedGames = filteredGames.slice(startIndex, endIndex);
      
      res.json({
        games: paginatedGames,
        pagination: {
          page,
          limit,
          total: filteredGames.length,
          totalPages: Math.ceil(filteredGames.length / limit),
          hasNext: endIndex < filteredGames.length,
          hasPrev: page > 1,
        }
      });
    } catch (error) {
      console.error("Error fetching public games:", error);
      res.status(500).json({ error: "Failed to fetch games" });
    }
  });

  // GET /api/public/stats - Public statistics API
  app.get("/api/public/stats", async (req, res) => {
    try {
      const games = await storage.getAllGames();
      const submissions = await storage.getAllSubmissions();
      
      const stats = {
        totalGames: games.length,
        totalClicks: games.reduce((sum, game) => sum + (game.click_count || 0), 0),
        totalFavorites: games.reduce((sum, game) => sum + (game.favorites_count || 0), 0),
        totalSubmissions: submissions.length,
        pendingSubmissions: submissions.filter(s => s.status === 'pending').length,
        mostPopularGame: games.reduce((max, game) => 
          (game.click_count || 0) > (max.click_count || 0) ? game : max, games[0]
        ),
        tags: Array.from(new Set(games.flatMap(game => game.tags || []))).sort(),
      };
      
      res.json(stats);
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ error: "Failed to fetch stats" });
    }
  });

  // ROM Proxy API - Download and serve ROMs from ccported
  app.get("/api/roms/:core/:filename", async (req, res) => {
    try {
      const { core, filename } = req.params;
      
      // Construct the ccported ROM URL
      const romUrl = `https://ccported.github.io/roms/${core}/${encodeURIComponent(filename)}`;
      
      console.log(`Fetching ROM: ${romUrl}`);
      
      // Fetch the ROM file from ccported
      const response = await fetch(romUrl);
      
      if (!response.ok) {
        console.error(`Failed to fetch ROM: ${response.status} ${response.statusText}`);
        return res.status(404).json({ error: "ROM not found" });
      }
      
      // Get the content type from the response
      const contentType = response.headers.get("content-type") || "application/octet-stream";
      
      // Stream the ROM file to the client
      res.setHeader("Content-Type", contentType);
      res.setHeader("Cache-Control", "public, max-age=31536000"); // Cache for 1 year
      
      // Convert the response to a buffer and send it
      const buffer = await response.arrayBuffer();
      res.send(Buffer.from(buffer));
    } catch (error) {
      console.error("Error fetching ROM:", error);
      res.status(500).json({ error: "Failed to fetch ROM" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
