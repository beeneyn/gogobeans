import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer } from "drizzle-orm/pg-core";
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
