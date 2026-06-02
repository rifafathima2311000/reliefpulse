import { pgTable, text, serial, timestamp, integer, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const reliefCentersTable = pgTable("relief_centers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  location: text("location").notNull(),
  latitude: real("latitude"),
  longitude: real("longitude"),
  capacity: integer("capacity").notNull().default(0),
  currentOccupancy: integer("current_occupancy").notNull().default(0),
  status: text("status").notNull().default("active"),
  contactName: text("contact_name"),
  contactPhone: text("contact_phone"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertReliefCenterSchema = createInsertSchema(reliefCentersTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertReliefCenter = z.infer<typeof insertReliefCenterSchema>;
export type ReliefCenter = typeof reliefCentersTable.$inferSelect;
