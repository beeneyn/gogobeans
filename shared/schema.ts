import { sql } from "drizzle-orm";
import { pgTable, text, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const games = pgTable("games", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  url: text("url").notNull(),
  description: text("description"),
  thumbnail: text("thumbnail"),
});

export const insertGameSchema = createInsertSchema(games).pick({
  title: true,
  url: true,
  description: true,
  thumbnail: true,
}).extend({
  url: z.string().url("Please provide a valid URL"),
  thumbnail: z.string().url("Please provide a valid thumbnail URL").optional().or(z.literal(null)),
});

export type InsertGame = z.infer<typeof insertGameSchema>;
export type Game = typeof games.$inferSelect;
