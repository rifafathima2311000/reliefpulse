import { Router } from "express";
import { db, donationsTable, ngosTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  ListDonationsQueryParams,
  CreateDonationBody,
  GetDonationParams,
} from "@workspace/api-zod";

const router = Router();

async function enrich(d: typeof donationsTable.$inferSelect) {
  let ngoName: string | null = null;
  if (d.ngoId) {
    const [ngo] = await db.select({ name: ngosTable.name }).from(ngosTable).where(eq(ngosTable.id, d.ngoId));
    ngoName = ngo?.name ?? null;
  }
  return { ...d, ngoName, createdAt: d.createdAt.toISOString() };
}

router.get("/donations", async (req, res) => {
  const q = ListDonationsQueryParams.safeParse(req.query);
  let rows = await db.select().from(donationsTable).orderBy(donationsTable.createdAt);
  if (q.success) {
    if (q.data.type) rows = rows.filter(d => d.type === q.data.type);
    if (q.data.ngoId) rows = rows.filter(d => d.ngoId === q.data.ngoId);
  }
  res.json(await Promise.all(rows.map(enrich)));
});

router.post("/donations", async (req, res) => {
  const body = CreateDonationBody.safeParse(req.body);
  if (!body.success) { res.status(400).json({ error: "Invalid input" }); return; }
  const [d] = await db.insert(donationsTable).values(body.data).returning();
  res.status(201).json(await enrich(d));
});

router.get("/donations/:id", async (req, res) => {
  const params = GetDonationParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) { res.status(400).json({ error: "Invalid id" }); return; }
  const [d] = await db.select().from(donationsTable).where(eq(donationsTable.id, params.data.id));
  if (!d) { res.status(404).json({ error: "Not found" }); return; }
  res.json(await enrich(d));
});

export default router;
