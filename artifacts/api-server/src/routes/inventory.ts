import { Router } from "express";
import { db, inventoryTable, resourcesTable, reliefCentersTable } from "@workspace/db";
import { eq, lte } from "drizzle-orm";
import {
  ListInventoryQueryParams,
  CreateInventoryItemBody,
  UpdateInventoryItemParams,
  UpdateInventoryItemBody,
  DeleteInventoryItemParams,
} from "@workspace/api-zod";

const router = Router();

async function enrich(i: typeof inventoryTable.$inferSelect) {
  const [resource] = await db.select({ name: resourcesTable.name, category: resourcesTable.category }).from(resourcesTable).where(eq(resourcesTable.id, i.resourceId));
  const [center] = await db.select({ name: reliefCentersTable.name }).from(reliefCentersTable).where(eq(reliefCentersTable.id, i.centerId));
  return {
    ...i,
    resourceName: resource?.name ?? null,
    category: resource?.category ?? null,
    centerName: center?.name ?? null,
    lastUpdated: i.lastUpdated.toISOString(),
    createdAt: i.createdAt.toISOString(),
  };
}

router.get("/inventory", async (req, res) => {
  const q = ListInventoryQueryParams.safeParse(req.query);
  let rows = await db.select().from(inventoryTable).orderBy(inventoryTable.createdAt);
  if (q.success) {
    if (q.data.centerId) rows = rows.filter(i => i.centerId === q.data.centerId);
    if (q.data.lowStock) rows = rows.filter(i => i.quantity <= i.minThreshold);
  }
  res.json(await Promise.all(rows.map(enrich)));
});

router.post("/inventory", async (req, res) => {
  const body = CreateInventoryItemBody.safeParse(req.body);
  if (!body.success) { res.status(400).json({ error: "Invalid input" }); return; }
  const [i] = await db.insert(inventoryTable).values({ ...body.data, damagedCount: body.data.damagedCount ?? 0, expiredCount: body.data.expiredCount ?? 0 }).returning();
  res.status(201).json(await enrich(i));
});

router.patch("/inventory/:id", async (req, res) => {
  const params = UpdateInventoryItemParams.safeParse({ id: Number(req.params.id) });
  const body = UpdateInventoryItemBody.safeParse(req.body);
  if (!params.success || !body.success) { res.status(400).json({ error: "Invalid input" }); return; }
  const [i] = await db.update(inventoryTable).set({ ...body.data, lastUpdated: new Date() }).where(eq(inventoryTable.id, params.data.id)).returning();
  if (!i) { res.status(404).json({ error: "Not found" }); return; }
  res.json(await enrich(i));
});

router.delete("/inventory/:id", async (req, res) => {
  const params = DeleteInventoryItemParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) { res.status(400).json({ error: "Invalid id" }); return; }
  await db.delete(inventoryTable).where(eq(inventoryTable.id, params.data.id));
  res.status(204).send();
});

export default router;
