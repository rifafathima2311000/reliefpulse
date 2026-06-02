import { Router } from "express";
import { db, disastersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  ListDisastersQueryParams,
  CreateDisasterBody,
  GetDisasterParams,
  UpdateDisasterParams,
  UpdateDisasterBody,
  DeleteDisasterParams,
} from "@workspace/api-zod";

const router = Router();

function fmt(d: typeof disastersTable.$inferSelect) {
  return {
    ...d,
    startDate: d.startDate,
    endDate: d.endDate ?? null,
    createdAt: d.createdAt.toISOString(),
  };
}

router.get("/disasters", async (req, res) => {
  const q = ListDisastersQueryParams.safeParse(req.query);
  let rows = await db.select().from(disastersTable).orderBy(disastersTable.createdAt);
  if (q.success) {
    if (q.data.status) rows = rows.filter(d => d.status === q.data.status);
    if (q.data.type) rows = rows.filter(d => d.type === q.data.type);
  }
  res.json(rows.map(fmt));
});

router.post("/disasters", async (req, res) => {
  const body = CreateDisasterBody.safeParse(req.body);
  if (!body.success) { res.status(400).json({ error: "Invalid input" }); return; }
  const [d] = await db.insert(disastersTable).values(body.data).returning();
  res.status(201).json(fmt(d));
});

router.get("/disasters/:id", async (req, res) => {
  const params = GetDisasterParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) { res.status(400).json({ error: "Invalid id" }); return; }
  const [d] = await db.select().from(disastersTable).where(eq(disastersTable.id, params.data.id));
  if (!d) { res.status(404).json({ error: "Not found" }); return; }
  res.json(fmt(d));
});

router.patch("/disasters/:id", async (req, res) => {
  const params = UpdateDisasterParams.safeParse({ id: Number(req.params.id) });
  const body = UpdateDisasterBody.safeParse(req.body);
  if (!params.success || !body.success) { res.status(400).json({ error: "Invalid input" }); return; }
  const [d] = await db.update(disastersTable).set(body.data).where(eq(disastersTable.id, params.data.id)).returning();
  if (!d) { res.status(404).json({ error: "Not found" }); return; }
  res.json(fmt(d));
});

router.delete("/disasters/:id", async (req, res) => {
  const params = DeleteDisasterParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) { res.status(400).json({ error: "Invalid id" }); return; }
  await db.delete(disastersTable).where(eq(disastersTable.id, params.data.id));
  res.status(204).send();
});

export default router;
