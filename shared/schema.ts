import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp } from "drizzle-orm/pg-core";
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

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password_hash: text("password_hash").notNull(),
  is_admin: boolean("is_admin").default(false).notNull(),
  created_at: timestamp("created_at").defaultNow().notNull(),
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

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  email: true,
  password_hash: true,
  is_admin: true,
});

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

export type InsertReview = z.infer<typeof insertReviewSchema>;
export type Review = typeof reviews.$inferSelect;
export type InsertAnnouncement = z.infer<typeof insertAnnouncementSchema>;
export type Announcement = typeof announcements.$inferSelect;
