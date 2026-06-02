import { pgTable, text, serial, timestamp, integer, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const disastersTable = pgTable("disasters", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(),
  severity: text("severity").notNull().default("medium"),
  status: text("status").notNull().default("active"),
  location: text("location").notNull(),
  latitude: real("latitude"),
  longitude: real("longitude"),
  affectedCount: integer("affected_count").notNull().default(0),
  description: text("description"),
  startDate: text("start_date").notNull(),
  endDate: text("end_date"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertDisasterSchema = createInsertSchema(disastersTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertDisaster = z.infer<typeof insertDisasterSchema>;
export type Disaster = typeof disastersTable.$inferSelect;
