import { pgTable, text, serial, timestamp, integer, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const requestsTable = pgTable("requests", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  disasterId: integer("disaster_id").notNull(),
  resourceType: text("resource_type").notNull(),
  quantity: integer("quantity").notNull().default(1),
  priority: text("priority").notNull().default("medium"),
  status: text("status").notNull().default("pending"),
  location: text("location").notNull(),
  description: text("description"),
  aiScore: real("ai_score"),
  assignedVolunteerId: integer("assigned_volunteer_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertRequestSchema = createInsertSchema(requestsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertRequest = z.infer<typeof insertRequestSchema>;
export type Request = typeof requestsTable.$inferSelect;
