import { games, type Game, type InsertGame } from "@shared/schema";
import { db } from "./db";
import { eq, sql } from "drizzle-orm";

// modify the interface with any CRUD methods
// you might need

export interface IStorage {
  getGame(id: string): Promise<Game | undefined>;
  getAllGames(): Promise<Game[]>;
  getRandomGame(): Promise<Game | undefined>;
  createGame(game: InsertGame): Promise<Game>;
  updateGame(id: string, game: Partial<InsertGame>): Promise<Game | undefined>;
  deleteGame(id: string): Promise<boolean>;
  incrementGameClicks(id: string): Promise<Game | undefined>;
  incrementGameFavorites(id: string): Promise<Game | undefined>;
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
}

export const storage = new DatabaseStorage();