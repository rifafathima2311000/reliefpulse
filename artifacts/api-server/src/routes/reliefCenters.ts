import { Router } from "express";
import { db, reliefCentersTable, resourcesTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import {
  CreateReliefCenterBody,
  GetReliefCenterParams,
  UpdateReliefCenterParams,
  UpdateReliefCenterBody,
  DeleteReliefCenterParams,
} from "@workspace/api-zod";

const router = Router();

async function enrich(c: typeof reliefCentersTable.$inferSelect) {
  const countRes = await db.select({ count: sql<number>`count(*)` }).from(resourcesTable).where(eq(resourcesTable.centerId, c.id));
  return {
    ...c,
    resourceCount: Number(countRes[0]?.count ?? 0),
    createdAt: c.createdAt.toISOString(),
  };
}

router.get("/relief-centers", async (_req, res) => {
  const rows = await db.select().from(reliefCentersTable).orderBy(reliefCentersTable.createdAt);
  res.json(await Promise.all(rows.map(enrich)));
});

router.post("/relief-centers", async (req, res) => {
  const body = CreateReliefCenterBody.safeParse(req.body);
  if (!body.success) { res.status(400).json({ error: "Invalid input" }); return; }
  const [c] = await db.insert(reliefCentersTable).values(body.data).returning();
  res.status(201).json(await enrich(c));
});

router.get("/relief-centers/:id", async (req, res) => {
  const params = GetReliefCenterParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) { res.status(400).json({ error: "Invalid id" }); return; }
  const [c] = await db.select().from(reliefCentersTable).where(eq(reliefCentersTable.id, params.data.id));
  if (!c) { res.status(404).json({ error: "Not found" }); return; }
  res.json(await enrich(c));
});

router.patch("/relief-centers/:id", async (req, res) => {
  const params = UpdateReliefCenterParams.safeParse({ id: Number(req.params.id) });
  const body = UpdateReliefCenterBody.safeParse(req.body);
  if (!params.success || !body.success) { res.status(400).json({ error: "Invalid input" }); return; }
  const [c] = await db.update(reliefCentersTable).set(body.data).where(eq(reliefCentersTable.id, params.data.id)).returning();
  if (!c) { res.status(404).json({ error: "Not found" }); return; }
  res.json(await enrich(c));
});

router.delete("/relief-centers/:id", async (req, res) => {
  const params = DeleteReliefCenterParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) { res.status(400).json({ error: "Invalid id" }); return; }
  await db.delete(reliefCentersTable).where(eq(reliefCentersTable.id, params.data.id));
  res.status(204).send();
});

export default router;
