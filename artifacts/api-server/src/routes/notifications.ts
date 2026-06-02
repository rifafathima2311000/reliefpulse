import { Router } from "express";
import { db, notificationsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  ListNotificationsQueryParams,
} from "@workspace/api-zod";

const router = Router();

function fmt(n: typeof notificationsTable.$inferSelect) {
  return { ...n, createdAt: n.createdAt.toISOString() };
}

router.get("/notifications", async (req, res) => {
  const q = ListNotificationsQueryParams.safeParse(req.query);
  let rows = await db.select().from(notificationsTable).orderBy(notificationsTable.createdAt);
  if (q.success) {
    if (q.data.userId) rows = rows.filter(n => n.userId === q.data.userId);
    if (q.data.unread) rows = rows.filter(n => !n.isRead);
  }
  res.json(rows.map(fmt));
});

router.patch("/notifications/:id/read", async (req, res) => {
  const id = Number(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const [n] = await db.update(notificationsTable).set({ isRead: true }).where(eq(notificationsTable.id, id)).returning();
  if (!n) { res.status(404).json({ error: "Not found" }); return; }
  res.json(fmt(n));
});

export default router;
