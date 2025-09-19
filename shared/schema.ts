import { sql } from "drizzle-orm";
import { pgTable, text, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const games = pgTable("games", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  urls: text("urls").array().notNull(),
  description: text("description"),
  thumbnail: text("thumbnail"),
  screenshot: text("screenshot"),
});

export const insertGameSchema = createInsertSchema(games).pick({
  title: true,
  urls: true,
  description: true,
  thumbnail: true,
  screenshot: true,
}).extend({
  urls: z.array(z.string().url("Please provide a valid URL")).min(1, "At least one URL is required"),
  thumbnail: z.string().url("Please provide a valid thumbnail URL").optional().or(z.literal(null)),
  screenshot: z.string().url("Please provide a valid screenshot URL").optional().or(z.literal(null)),
});

export type InsertGame = z.infer<typeof insertGameSchema>;
export type Game = typeof games.$inferSelect;
