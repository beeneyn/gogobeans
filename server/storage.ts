import { games, users, submissions, reviews, announcements, leaderboards, user_sessions, comments, user_favorites, votes, type Game, type InsertGame, type User, type PublicUser, type UpsertUser, type Submission, type InsertSubmission, type Review, type InsertReview, type Announcement, type InsertAnnouncement, type Leaderboard, type InsertLeaderboard, type UserSession, type InsertUserSession, type Comment, type InsertComment, type UserFavorite, type InsertUserFavorite, type Vote, type InsertVote } from "@shared/schema";
import { db } from "./db";
import { eq, sql, desc, and } from "drizzle-orm";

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
  createUser(user: any): Promise<User>;
  updateUser(id: string, user: Partial<User>): Promise<User | undefined>;
  deleteUser(id: string): Promise<boolean>;
  // IMPORTANT: Required for Replit Auth
  upsertUser(user: UpsertUser): Promise<User>;
  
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

  // Leaderboards
  getLeaderboard(gameName: string, limit?: number): Promise<(Leaderboard & { user: PublicUser })[]>;
  getUserLeaderboardEntry(userId: string, gameName: string): Promise<Leaderboard | undefined>;
  createLeaderboardEntry(entry: InsertLeaderboard): Promise<Leaderboard>;
  updateLeaderboardEntry(id: string, entry: Partial<InsertLeaderboard>): Promise<Leaderboard | undefined>;
  
  // User Sessions (legacy)
  getUserSession(userId: string): Promise<UserSession | undefined>;
  createUserSession(session: InsertUserSession): Promise<UserSession>;
  deleteUserSession(id: string): Promise<boolean>;
  deleteExpiredUserSessions(): Promise<number>;
  
  // Comments
  getGameComments(gameId: string): Promise<(Comment & { user: PublicUser })[]>;
  createComment(comment: InsertComment): Promise<Comment>;
  deleteComment(id: string): Promise<boolean>;
  updateComment(id: string, content: string): Promise<Comment | undefined>;
  
  // User Favorites
  getUserFavorites(userId: string): Promise<(UserFavorite & { game: Game })[]>;
  createUserFavorite(favorite: InsertUserFavorite): Promise<UserFavorite>;
  deleteUserFavorite(userId: string, gameId: string): Promise<boolean>;
  isGameFavorited(userId: string, gameId: string): Promise<boolean>;
  
  // Editor Picks and New Arrivals
  getEditorPicks(): Promise<Game[]>;
  getNewArrivals(limit?: number): Promise<Game[]>;
  toggleEditorPick(gameId: string): Promise<Game | undefined>;
  
  // Votes
  createVote(vote: InsertVote): Promise<Vote>;
  getUserVoteForWeek(userId: string, weekIdentifier: string): Promise<Vote | undefined>;
  getWeeklyVoteLeader(weekIdentifier: string): Promise<{game: Game, voteCount: number} | undefined>;
  getWeeklyVotes(weekIdentifier: string): Promise<{game: Game, voteCount: number}[]>;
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

  // IMPORTANT: Required for Replit Auth
  async upsertUser(userData: UpsertUser): Promise<User> {
    // Try to insert new user, if ID conflict, update existing user with that ID
    try {
      const [user] = await db
        .insert(users)
        .values(userData)
        .onConflictDoUpdate({
          target: users.id,
          set: {
            email: userData.email,
            firstName: userData.firstName,
            lastName: userData.lastName,
            profileImageUrl: userData.profileImageUrl,
            updatedAt: new Date(),
          },
        })
        .returning();
      return user;
    } catch (error: any) {
      // If email uniqueness conflict, find existing user by email and update
      if (error?.code === '23505' && error?.constraint === 'users_email_unique') {
        const existingUser = await this.getUserByEmail(userData.email!);
        if (existingUser) {
          // Update the existing user found by email, preserving their ID
          const [updatedUser] = await db
            .update(users)
            .set({
              firstName: userData.firstName,
              lastName: userData.lastName,
              profileImageUrl: userData.profileImageUrl,
              updatedAt: new Date(),
            })
            .where(eq(users.email, userData.email!))
            .returning();
          return updatedUser;
        }
      }
      throw error;
    }
  }

  async createUser(insertUser: any): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async updateUser(id: string, updateData: Partial<User>): Promise<User | undefined> {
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

  // Leaderboards
  async getLeaderboard(gameName: string, limit: number = 10): Promise<(Leaderboard & { user: PublicUser })[]> {
    const leaderboardEntries = await db
      .select({
        id: leaderboards.id,
        user_id: leaderboards.user_id,
        game_name: leaderboards.game_name,
        score: leaderboards.score,
        level: leaderboards.level,
        achieved_at: leaderboards.achieved_at,
        user: {
          id: users.id,
          email: users.email,
          firstName: users.firstName,
          lastName: users.lastName,
          profileImageUrl: users.profileImageUrl,
          username: users.username,
          is_admin: users.is_admin,
          createdAt: users.createdAt,
          updatedAt: users.updatedAt,
        }
      })
      .from(leaderboards)
      .innerJoin(users, eq(leaderboards.user_id, users.id))
      .where(eq(leaderboards.game_name, gameName))
      .orderBy(desc(leaderboards.score))
      .limit(limit);
    return leaderboardEntries;
  }

  async getUserLeaderboardEntry(userId: string, gameName: string): Promise<Leaderboard | undefined> {
    const [entry] = await db
      .select()
      .from(leaderboards)
      .where(and(eq(leaderboards.user_id, userId), eq(leaderboards.game_name, gameName)))
      .orderBy(desc(leaderboards.score))
      .limit(1);
    return entry || undefined;
  }

  async createLeaderboardEntry(insertEntry: InsertLeaderboard): Promise<Leaderboard> {
    const [entry] = await db
      .insert(leaderboards)
      .values(insertEntry)
      .returning();
    return entry;
  }

  async updateLeaderboardEntry(id: string, updateData: Partial<InsertLeaderboard>): Promise<Leaderboard | undefined> {
    const [entry] = await db
      .update(leaderboards)
      .set(updateData)
      .where(eq(leaderboards.id, id))
      .returning();
    return entry || undefined;
  }

  // User Sessions (legacy)
  async getUserSession(userId: string): Promise<UserSession | undefined> {
    const [session] = await db
      .select()
      .from(user_sessions)
      .where(and(eq(user_sessions.user_id, userId), sql`${user_sessions.expires_at} > NOW()`))
      .orderBy(desc(user_sessions.created_at))
      .limit(1);
    return session || undefined;
  }

  async createUserSession(insertSession: InsertUserSession): Promise<UserSession> {
    const [session] = await db
      .insert(user_sessions)
      .values(insertSession)
      .returning();
    return session;
  }

  async deleteUserSession(id: string): Promise<boolean> {
    const result = await db
      .delete(user_sessions)
      .where(eq(user_sessions.id, id))
      .returning({ id: user_sessions.id });
    return result.length > 0;
  }

  async deleteExpiredUserSessions(): Promise<number> {
    const result = await db
      .delete(user_sessions)
      .where(sql`${user_sessions.expires_at} <= NOW()`)
      .returning({ id: user_sessions.id });
    return result.length;
  }

  // Comments
  async getGameComments(gameId: string): Promise<(Comment & { user: PublicUser })[]> {
    const gameComments = await db
      .select({
        id: comments.id,
        game_id: comments.game_id,
        user_id: comments.user_id,
        content: comments.content,
        created_at: comments.created_at,
        updated_at: comments.updated_at,
        user: {
          id: users.id,
          email: users.email,
          firstName: users.firstName,
          lastName: users.lastName,
          profileImageUrl: users.profileImageUrl,
          username: users.username,
          is_admin: users.is_admin,
          createdAt: users.createdAt,
          updatedAt: users.updatedAt,
        }
      })
      .from(comments)
      .innerJoin(users, eq(comments.user_id, users.id))
      .where(eq(comments.game_id, gameId))
      .orderBy(desc(comments.created_at));
    return gameComments;
  }

  async createComment(insertComment: InsertComment): Promise<Comment> {
    const [comment] = await db
      .insert(comments)
      .values(insertComment)
      .returning();
    return comment;
  }

  async deleteComment(id: string): Promise<boolean> {
    const result = await db
      .delete(comments)
      .where(eq(comments.id, id))
      .returning({ id: comments.id });
    return result.length > 0;
  }

  async updateComment(id: string, content: string): Promise<Comment | undefined> {
    const [comment] = await db
      .update(comments)
      .set({ content, updated_at: new Date() })
      .where(eq(comments.id, id))
      .returning();
    return comment || undefined;
  }

  // User Favorites
  async getUserFavorites(userId: string): Promise<(UserFavorite & { game: Game })[]> {
    const userFavorites = await db
      .select({
        id: user_favorites.id,
        user_id: user_favorites.user_id,
        game_id: user_favorites.game_id,
        created_at: user_favorites.created_at,
        game: {
          id: games.id,
          title: games.title,
          urls: games.urls,
          description: games.description,
          thumbnail: games.thumbnail,
          screenshot: games.screenshot,
          tags: games.tags,
          click_count: games.click_count,
          favorites_count: games.favorites_count,
          created_at: games.created_at,
          editor_pick: games.editor_pick,
        }
      })
      .from(user_favorites)
      .innerJoin(games, eq(user_favorites.game_id, games.id))
      .where(eq(user_favorites.user_id, userId))
      .orderBy(desc(user_favorites.created_at));
    return userFavorites;
  }

  async createUserFavorite(insertFavorite: InsertUserFavorite): Promise<UserFavorite> {
    const [favorite] = await db
      .insert(user_favorites)
      .values(insertFavorite)
      .returning();
    return favorite;
  }

  async deleteUserFavorite(userId: string, gameId: string): Promise<boolean> {
    const result = await db
      .delete(user_favorites)
      .where(and(eq(user_favorites.user_id, userId), eq(user_favorites.game_id, gameId)))
      .returning({ id: user_favorites.id });
    return result.length > 0;
  }

  async isGameFavorited(userId: string, gameId: string): Promise<boolean> {
    const [favorite] = await db
      .select({ id: user_favorites.id })
      .from(user_favorites)
      .where(and(eq(user_favorites.user_id, userId), eq(user_favorites.game_id, gameId)))
      .limit(1);
    return !!favorite;
  }

  // Editor Picks and New Arrivals
  async getEditorPicks(): Promise<Game[]> {
    return await db
      .select()
      .from(games)
      .where(eq(games.editor_pick, true));
  }

  async getNewArrivals(limit: number = 6): Promise<Game[]> {
    return await db
      .select()
      .from(games)
      .orderBy(desc(games.created_at))
      .limit(limit);
  }

  async toggleEditorPick(gameId: string): Promise<Game | undefined> {
    const [game] = await db
      .update(games)
      .set({ editor_pick: sql`NOT ${games.editor_pick}` })
      .where(eq(games.id, gameId))
      .returning();
    return game || undefined;
  }

  // Votes
  async createVote(insertVote: InsertVote): Promise<Vote> {
    const [vote] = await db
      .insert(votes)
      .values(insertVote)
      .returning();
    return vote;
  }

  async getUserVoteForWeek(userId: string, weekIdentifier: string): Promise<Vote | undefined> {
    const [vote] = await db
      .select()
      .from(votes)
      .where(and(eq(votes.user_id, userId), eq(votes.week_identifier, weekIdentifier)))
      .limit(1);
    return vote || undefined;
  }

  async getWeeklyVoteLeader(weekIdentifier: string): Promise<{game: Game, voteCount: number} | undefined> {
    const results = await db
      .select({
        game: {
          id: games.id,
          title: games.title,
          urls: games.urls,
          description: games.description,
          thumbnail: games.thumbnail,
          screenshot: games.screenshot,
          tags: games.tags,
          click_count: games.click_count,
          favorites_count: games.favorites_count,
          created_at: games.created_at,
          editor_pick: games.editor_pick,
        },
        voteCount: sql<number>`COUNT(${votes.id})::int`,
      })
      .from(votes)
      .innerJoin(games, eq(votes.game_id, games.id))
      .where(eq(votes.week_identifier, weekIdentifier))
      .groupBy(games.id)
      .orderBy(desc(sql`COUNT(${votes.id})`))  
      .limit(1);
    
    return results[0] || undefined;
  }

  async getWeeklyVotes(weekIdentifier: string): Promise<{game: Game, voteCount: number}[]> {
    const results = await db
      .select({
        game: {
          id: games.id,
          title: games.title,
          urls: games.urls,
          description: games.description,
          thumbnail: games.thumbnail,
          screenshot: games.screenshot,
          tags: games.tags,
          click_count: games.click_count,
          favorites_count: games.favorites_count,
          created_at: games.created_at,
          editor_pick: games.editor_pick,
        },
        voteCount: sql<number>`COUNT(${votes.id})::int`,
      })
      .from(votes)
      .innerJoin(games, eq(votes.game_id, games.id))
      .where(eq(votes.week_identifier, weekIdentifier))
      .groupBy(games.id)
      .orderBy(desc(sql`COUNT(${votes.id})`));
    
    return results;
  }
}

export const storage = new DatabaseStorage();