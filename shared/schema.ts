import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, jsonb, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const games = pgTable("games", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  urls: text("urls").array().notNull(),
  description: text("description"),
  thumbnail: text("thumbnail"),
  screenshot: text("screenshot"),
  tags: text("tags").array().default(sql`'{}'`),
  click_count: integer("click_count").default(0).notNull(),
  favorites_count: integer("favorites_count").default(0).notNull(),
  created_at: timestamp("created_at").defaultNow(),
  editor_pick: boolean("editor_pick").default(false),
});

export const insertGameSchema = createInsertSchema(games).pick({
  title: true,
  urls: true,
  description: true,
  thumbnail: true,
  screenshot: true,
  tags: true,
}).extend({
  urls: z.array(z.string().url("Please provide a valid URL")).min(1, "At least one URL is required"),
  thumbnail: z.string().url("Please provide a valid thumbnail URL").optional().or(z.literal(null)),
  screenshot: z.string().url("Please provide a valid screenshot URL").optional().or(z.literal(null)),
  tags: z.array(z.string()).optional(),
});

export type InsertGame = z.infer<typeof insertGameSchema>;
export type Game = typeof games.$inferSelect;

// Session storage table for Replit Auth (IMPORTANT: mandatory for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table updated for Replit Auth (IMPORTANT: mandatory for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  // Keep existing fields for backward compatibility
  username: text("username").unique(),
  password_hash: text("password_hash"),
  is_admin: boolean("is_admin").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const submissions = pgTable("submissions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  urls: text("urls").array().notNull(),
  description: text("description"),
  thumbnail: text("thumbnail"),
  screenshot: text("screenshot"),
  tags: text("tags").array().default(sql`'{}'`),
  submitter_email: text("submitter_email"),
  submitter_name: text("submitter_name"),
  status: text("status").default('pending').notNull(), // pending, approved, rejected
  created_at: timestamp("created_at").defaultNow().notNull(),
  reviewed_by: varchar("reviewed_by").references(() => users.id),
  reviewed_at: timestamp("reviewed_at"),
});

// Remove old insertUserSchema that conflicts with Replit Auth requirements

export const insertSubmissionSchema = createInsertSchema(submissions).pick({
  title: true,
  urls: true,
  description: true,
  thumbnail: true,
  screenshot: true,
  tags: true,
  submitter_email: true,
  submitter_name: true,
}).extend({
  urls: z.array(z.string().url("Please provide a valid URL")).min(1, "At least one URL is required"),
  thumbnail: z.string().url("Please provide a valid thumbnail URL").optional().or(z.literal(null)),
  screenshot: z.string().url("Please provide a valid screenshot URL").optional().or(z.literal(null)),
  tags: z.array(z.string()).optional(),
  submitter_email: z.string().email("Please provide a valid email").optional(),
});

export const reviews = pgTable("reviews", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  game_id: varchar("game_id").references(() => games.id).notNull(),
  reviewer_name: text("reviewer_name").notNull(),
  rating: integer("rating").notNull(), // 1-5 stars
  comment: text("comment"),
  created_at: timestamp("created_at").defaultNow().notNull(),
  helpful_count: integer("helpful_count").default(0).notNull(),
});

export const insertReviewSchema = createInsertSchema(reviews).pick({
  game_id: true,
  reviewer_name: true,
  rating: true,
  comment: true,
}).extend({
  rating: z.number().min(1, "Rating must be at least 1").max(5, "Rating must be at most 5"),
  reviewer_name: z.string().min(1, "Reviewer name is required"),
  comment: z.string().optional(),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
// Safe user type for API responses - excludes sensitive fields
export type PublicUser = Omit<User, 'password_hash'>;
export type InsertSubmission = z.infer<typeof insertSubmissionSchema>;
export type Submission = typeof submissions.$inferSelect;
export const announcements = pgTable("announcements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  message: text("message").notNull(),
  is_active: boolean("is_active").default(true).notNull(),
  created_at: timestamp("created_at").defaultNow().notNull(),
  updated_at: timestamp("updated_at").defaultNow().notNull(),
});

export const insertAnnouncementSchema = createInsertSchema(announcements).pick({
  message: true,
  is_active: true,
}).extend({
  message: z.string().min(1, "Announcement message is required"),
});

// Leaderboards for local games
export const leaderboards = pgTable("leaderboards", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  user_id: varchar("user_id").references(() => users.id).notNull(),
  game_name: text("game_name").notNull(), // 'snake', '2048', 'tetris'
  score: integer("score").notNull(),
  level: integer("level").default(1), // for games with levels
  achieved_at: timestamp("achieved_at").defaultNow().notNull(),
});

// Legacy user sessions table - keeping for backward compatibility but renamed
export const user_sessions = pgTable("user_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  user_id: varchar("user_id").references(() => users.id).notNull(),
  expires_at: timestamp("expires_at").notNull(),
  created_at: timestamp("created_at").defaultNow().notNull(),
});

// Comments on games (separate from reviews)
export const comments = pgTable("comments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  game_id: varchar("game_id").references(() => games.id).notNull(),
  user_id: varchar("user_id").references(() => users.id).notNull(),
  content: text("content").notNull(),
  created_at: timestamp("created_at").defaultNow().notNull(),
  updated_at: timestamp("updated_at").defaultNow().notNull(),
});

// User favorites
export const user_favorites = pgTable("user_favorites", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  user_id: varchar("user_id").references(() => users.id).notNull(),
  game_id: varchar("game_id").references(() => games.id).notNull(),
  created_at: timestamp("created_at").defaultNow().notNull(),
});

// Votes table for weekly game voting
export const votes = pgTable("votes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  user_id: varchar("user_id").references(() => users.id).notNull(),
  game_id: varchar("game_id").references(() => games.id).notNull(),
  week_identifier: text("week_identifier").notNull(),
  created_at: timestamp("created_at").defaultNow().notNull(),
});

export const insertLeaderboardSchema = createInsertSchema(leaderboards).pick({
  user_id: true,
  game_name: true,
  score: true,
  level: true,
}).extend({
  game_name: z.enum(['snake', '2048', 'tetris', 'breakout', 'pong', 'frogger', 'asteroids', 'pacman', 'space-invaders']),
  score: z.number().min(0, "Score must be non-negative"),
  level: z.number().min(1, "Level must be at least 1").optional(),
});

// Add Replit Auth user schemas
export const insertUserSchema = createInsertSchema(users).pick({
  email: true,
  firstName: true,
  lastName: true,
  profileImageUrl: true,
});

export const insertUserSessionSchema = createInsertSchema(user_sessions).pick({
  user_id: true,
  expires_at: true,
});

export const insertCommentSchema = createInsertSchema(comments).pick({
  game_id: true,
  user_id: true,
  content: true,
}).extend({
  content: z.string().min(1, "Comment cannot be empty").max(1000, "Comment too long"),
});

export const insertUserFavoriteSchema = createInsertSchema(user_favorites).pick({
  user_id: true,
  game_id: true,
});

export const insertVoteSchema = createInsertSchema(votes).pick({
  user_id: true,
  game_id: true,
  week_identifier: true,
});

// Add UpsertUser type for Replit Auth
export type UpsertUser = typeof users.$inferInsert;

export type InsertLeaderboard = z.infer<typeof insertLeaderboardSchema>;
export type Leaderboard = typeof leaderboards.$inferSelect;
export type InsertUserSession = z.infer<typeof insertUserSessionSchema>;
export type UserSession = typeof user_sessions.$inferSelect;
export type InsertComment = z.infer<typeof insertCommentSchema>;
export type Comment = typeof comments.$inferSelect;
export type InsertUserFavorite = z.infer<typeof insertUserFavoriteSchema>;
export type UserFavorite = typeof user_favorites.$inferSelect;
export type InsertVote = z.infer<typeof insertVoteSchema>;
export type Vote = typeof votes.$inferSelect;

export type InsertReview = z.infer<typeof insertReviewSchema>;
export type Review = typeof reviews.$inferSelect;
export type InsertAnnouncement = z.infer<typeof insertAnnouncementSchema>;
export type Announcement = typeof announcements.$inferSelect;
