import { games, users, submissions, reviews, announcements, type Game, type InsertGame, type User, type InsertUser, type Submission, type InsertSubmission, type Review, type InsertReview, type Announcement, type InsertAnnouncement } from "@shared/schema";
import { db } from "./db";
import { eq, sql, desc } from "drizzle-orm";

// modify the interface with any CRUD methods
// you might need

export interface IStorage {
  // Games
  getGame(id: string): Promise<Game | undefined>;
  getAllGames(): Promise<Game[]>;
  getRandomGame(): Promise<Game | undefined>;
  createGame(game: InsertGame): Promise<Game>;
  updateGame(id: string, game: Partial<InsertGame>): Promise<Game | undefined>;
  deleteGame(id: string): Promise<boolean>;
  incrementGameClicks(id: string): Promise<Game | undefined>;
  incrementGameFavorites(id: string): Promise<Game | undefined>;
  
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, user: Partial<InsertUser>): Promise<User | undefined>;
  deleteUser(id: string): Promise<boolean>;
  
  // Submissions
  getSubmission(id: string): Promise<Submission | undefined>;
  getAllSubmissions(): Promise<Submission[]>;
  getPendingSubmissions(): Promise<Submission[]>;
  createSubmission(submission: InsertSubmission): Promise<Submission>;
  updateSubmission(id: string, submission: Partial<Submission>): Promise<Submission | undefined>;
  deleteSubmission(id: string): Promise<boolean>;
  approveSubmission(id: string, reviewerId: string): Promise<Submission | undefined>;
  rejectSubmission(id: string, reviewerId: string): Promise<Submission | undefined>;

  // Reviews
  getReview(id: string): Promise<Review | undefined>;
  getGameReviews(gameId: string): Promise<Review[]>;
  createReview(review: InsertReview): Promise<Review>;
  deleteReview(id: string): Promise<boolean>;
  
  // Announcements
  getActiveAnnouncement(): Promise<Announcement | undefined>;
  getAllAnnouncements(): Promise<Announcement[]>;
  createAnnouncement(announcement: InsertAnnouncement): Promise<Announcement>;
  updateAnnouncement(id: string, announcement: Partial<InsertAnnouncement>): Promise<Announcement | undefined>;
  deleteAnnouncement(id: string): Promise<boolean>;
}

// rewrite MemStorage to DatabaseStorage
export class DatabaseStorage implements IStorage {
  async getGame(id: string): Promise<Game | undefined> {
    const [game] = await db.select().from(games).where(eq(games.id, id));
    return game || undefined;
  }

  async getAllGames(): Promise<Game[]> {
    const allGames = await db.select().from(games);
    return allGames;
  }

  async getRandomGame(): Promise<Game | undefined> {
    const [game] = await db
      .select()
      .from(games)
      .orderBy(sql`RANDOM()`)
      .limit(1);
    return game || undefined;
  }

  async createGame(insertGame: InsertGame): Promise<Game> {
    const [game] = await db
      .insert(games)
      .values(insertGame)
      .returning();
    return game;
  }

  async updateGame(id: string, updateData: Partial<InsertGame>): Promise<Game | undefined> {
    const [game] = await db
      .update(games)
      .set(updateData)
      .where(eq(games.id, id))
      .returning();
    return game || undefined;
  }

  async deleteGame(id: string): Promise<boolean> {
    const result = await db
      .delete(games)
      .where(eq(games.id, id))
      .returning({ id: games.id });
    return result.length > 0;
  }

  async incrementGameClicks(id: string): Promise<Game | undefined> {
    const [game] = await db
      .update(games)
      .set({ click_count: sql`${games.click_count} + 1` })
      .where(eq(games.id, id))
      .returning();
    return game || undefined;
  }

  async incrementGameFavorites(id: string): Promise<Game | undefined> {
    const [game] = await db
      .update(games)
      .set({ favorites_count: sql`${games.favorites_count} + 1` })
      .where(eq(games.id, id))
      .returning();
    return game || undefined;
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async updateUser(id: string, updateData: Partial<InsertUser>): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set(updateData)
      .where(eq(users.id, id))
      .returning();
    return user || undefined;
  }

  async deleteUser(id: string): Promise<boolean> {
    const result = await db
      .delete(users)
      .where(eq(users.id, id))
      .returning({ id: users.id });
    return result.length > 0;
  }

  // Submission methods
  async getSubmission(id: string): Promise<Submission | undefined> {
    const [submission] = await db.select().from(submissions).where(eq(submissions.id, id));
    return submission || undefined;
  }

  async getAllSubmissions(): Promise<Submission[]> {
    return await db.select().from(submissions).orderBy(desc(submissions.created_at));
  }

  async getPendingSubmissions(): Promise<Submission[]> {
    return await db.select().from(submissions).where(eq(submissions.status, 'pending')).orderBy(desc(submissions.created_at));
  }

  async createSubmission(insertSubmission: InsertSubmission): Promise<Submission> {
    const [submission] = await db
      .insert(submissions)
      .values(insertSubmission)
      .returning();
    return submission;
  }

  async updateSubmission(id: string, updateData: Partial<Submission>): Promise<Submission | undefined> {
    const [submission] = await db
      .update(submissions)
      .set(updateData)
      .where(eq(submissions.id, id))
      .returning();
    return submission || undefined;
  }

  async deleteSubmission(id: string): Promise<boolean> {
    const result = await db
      .delete(submissions)
      .where(eq(submissions.id, id))
      .returning({ id: submissions.id });
    return result.length > 0;
  }

  async approveSubmission(id: string, reviewerId: string): Promise<Submission | undefined> {
    const [submission] = await db
      .update(submissions)
      .set({ 
        status: 'approved',
        reviewed_by: reviewerId,
        reviewed_at: new Date()
      })
      .where(eq(submissions.id, id))
      .returning();
    return submission || undefined;
  }

  async rejectSubmission(id: string, reviewerId: string): Promise<Submission | undefined> {
    const [submission] = await db
      .update(submissions)
      .set({ 
        status: 'rejected',
        reviewed_by: reviewerId,
        reviewed_at: new Date()
      })
      .where(eq(submissions.id, id))
      .returning();
    return submission || undefined;
  }

  // Reviews
  async getReview(id: string): Promise<Review | undefined> {
    const [review] = await db.select().from(reviews).where(eq(reviews.id, id));
    return review || undefined;
  }

  async getGameReviews(gameId: string): Promise<Review[]> {
    const gameReviews = await db
      .select()
      .from(reviews)
      .where(eq(reviews.game_id, gameId))
      .orderBy(desc(reviews.created_at));
    return gameReviews;
  }

  async createReview(insertReview: InsertReview): Promise<Review> {
    const [review] = await db
      .insert(reviews)
      .values(insertReview)
      .returning();
    return review;
  }

  async deleteReview(id: string): Promise<boolean> {
    const result = await db
      .delete(reviews)
      .where(eq(reviews.id, id))
      .returning({ id: reviews.id });
    return result.length > 0;
  }

  // Announcements
  async getActiveAnnouncement(): Promise<Announcement | undefined> {
    const [announcement] = await db
      .select()
      .from(announcements)
      .where(eq(announcements.is_active, true))
      .orderBy(desc(announcements.updated_at))
      .limit(1);
    return announcement || undefined;
  }

  async getAllAnnouncements(): Promise<Announcement[]> {
    return await db.select().from(announcements).orderBy(desc(announcements.updated_at));
  }

  async createAnnouncement(insertAnnouncement: InsertAnnouncement): Promise<Announcement> {
    // First, deactivate all existing announcements if this one is active
    if (insertAnnouncement.is_active) {
      await db.update(announcements).set({ is_active: false });
    }
    
    const [announcement] = await db
      .insert(announcements)
      .values(insertAnnouncement)
      .returning();
    return announcement;
  }

  async updateAnnouncement(id: string, updateData: Partial<InsertAnnouncement>): Promise<Announcement | undefined> {
    // If making this announcement active, deactivate all others first
    if (updateData.is_active === true) {
      await db.update(announcements).set({ is_active: false });
    }
    
    const [announcement] = await db
      .update(announcements)
      .set({ ...updateData, updated_at: new Date() })
      .where(eq(announcements.id, id))
      .returning();
    return announcement || undefined;
  }

  async deleteAnnouncement(id: string): Promise<boolean> {
    const result = await db
      .delete(announcements)
      .where(eq(announcements.id, id))
      .returning({ id: announcements.id });
    return result.length > 0;
  }
}

export const storage = new DatabaseStorage();