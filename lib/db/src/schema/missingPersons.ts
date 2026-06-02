import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const missingPersonsTable = pgTable("missing_persons", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  age: integer("age").notNull(),
  gender: text("gender").notNull(),
  lastSeenLocation: text("last_seen_location").notNull(),
  description: text("description"),
  photoUrl: text("photo_url"),
  status: text("status").notNull().default("missing"),
  disasterId: integer("disaster_id"),
  reportedById: integer("reported_by_id").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertMissingPersonSchema = createInsertSchema(missingPersonsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertMissingPerson = z.infer<typeof insertMissingPersonSchema>;
export type MissingPerson = typeof missingPersonsTable.$inferSelect;
