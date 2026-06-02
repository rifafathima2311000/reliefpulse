import { pgTable, text, serial, timestamp, integer, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const donationsTable = pgTable("donations", {
  id: serial("id").primaryKey(),
  donorName: text("donor_name").notNull(),
  donorEmail: text("donor_email"),
  type: text("type").notNull().default("money"),
  amount: real("amount").notNull().default(0),
  resourceType: text("resource_type"),
  resourceQuantity: integer("resource_quantity"),
  ngoId: integer("ngo_id"),
  disasterId: integer("disaster_id"),
  status: text("status").notNull().default("received"),
  message: text("message"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertDonationSchema = createInsertSchema(donationsTable).omit({ id: true, createdAt: true });
export type InsertDonation = z.infer<typeof insertDonationSchema>;
export type Donation = typeof donationsTable.$inferSelect;
