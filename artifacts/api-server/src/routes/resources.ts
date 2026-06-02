import { Router } from "express";
import { db, resourcesTable, reliefCentersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  ListResourcesQueryParams,
  CreateResourceBody,
  GetResourceParams,
  UpdateResourceParams,
  UpdateResourceBody,
  DeleteResourceParams,
} from "@workspace/api-zod";

const router = Router();

async function enrich(r: typeof resourcesTable.$inferSelect) {
  const [center] = await db.select({ name: reliefCentersTable.name }).from(reliefCentersTable).where(eq(reliefCentersTable.id, r.centerId));
  return { ...r, centerName: center?.name ?? null, createdAt: r.createdAt.toISOString() };
}

router.get("/resources", async (req, res) => {
  const q = ListResourcesQueryParams.safeParse(req.query);
  let rows = await db.select().from(resourcesTable).orderBy(resourcesTable.createdAt);
  if (q.success) {
    if (q.data.category) rows = rows.filter(r => r.category === q.data.category);
    if (q.data.centerId) rows = rows.filter(r => r.centerId === q.data.centerId);
  }
  res.json(await Promise.all(rows.map(enrich)));
});

router.post("/resources", async (req, res) => {
  const body = CreateResourceBody.safeParse(req.body);
  if (!body.success) { res.status(400).json({ error: "Invalid input" }); return; }
  const [r] = await db.insert(resourcesTable).values(body.data).returning();
  res.status(201).json(await enrich(r));
});

router.get("/resources/:id", async (req, res) => {
  const params = GetResourceParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) { res.status(400).json({ error: "Invalid id" }); return; }
  const [r] = await db.select().from(resourcesTable).where(eq(resourcesTable.id, params.data.id));
  if (!r) { res.status(404).json({ error: "Not found" }); return; }
  res.json(await enrich(r));
});

router.patch("/resources/:id", async (req, res) => {
  const params = UpdateResourceParams.safeParse({ id: Number(req.params.id) });
  const body = UpdateResourceBody.safeParse(req.body);
  if (!params.success || !body.success) { res.status(400).json({ error: "Invalid input" }); return; }
  const [r] = await db.update(resourcesTable).set(body.data).where(eq(resourcesTable.id, params.data.id)).returning();
  if (!r) { res.status(404).json({ error: "Not found" }); return; }
  res.json(await enrich(r));
});

router.delete("/resources/:id", async (req, res) => {
  const params = DeleteResourceParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) { res.status(400).json({ error: "Invalid id" }); return; }
  await db.delete(resourcesTable).where(eq(resourcesTable.id, params.data.id));
  res.status(204).send();
});

export default router;
