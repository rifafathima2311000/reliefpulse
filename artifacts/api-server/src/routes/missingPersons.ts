import { Router } from "express";
import { db, missingPersonsTable, disastersTable, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  ListMissingPersonsQueryParams,
  CreateMissingPersonBody,
  GetMissingPersonParams,
  UpdateMissingPersonParams,
  UpdateMissingPersonBody,
} from "@workspace/api-zod";

const router = Router();

async function enrich(m: typeof missingPersonsTable.$inferSelect) {
  let disasterName: string | null = null;
  let reporterName: string | null = null;
  if (m.disasterId) {
    const [d] = await db.select({ name: disastersTable.name }).from(disastersTable).where(eq(disastersTable.id, m.disasterId));
    disasterName = d?.name ?? null;
  }
  const [u] = await db.select({ name: usersTable.name }).from(usersTable).where(eq(usersTable.id, m.reportedById));
  reporterName = u?.name ?? null;
  return { ...m, disasterName, reporterName, createdAt: m.createdAt.toISOString() };
}

router.get("/missing-persons", async (req, res) => {
  const q = ListMissingPersonsQueryParams.safeParse(req.query);
  let rows = await db.select().from(missingPersonsTable).orderBy(missingPersonsTable.createdAt);
  if (q.success) {
    if (q.data.status) rows = rows.filter(m => m.status === q.data.status);
    if (q.data.disasterId) rows = rows.filter(m => m.disasterId === q.data.disasterId);
  }
  res.json(await Promise.all(rows.map(enrich)));
});

router.post("/missing-persons", async (req, res) => {
  const body = CreateMissingPersonBody.safeParse(req.body);
  if (!body.success) { res.status(400).json({ error: "Invalid input" }); return; }
  const [m] = await db.insert(missingPersonsTable).values(body.data).returning();
  res.status(201).json(await enrich(m));
});

router.get("/missing-persons/:id", async (req, res) => {
  const params = GetMissingPersonParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) { res.status(400).json({ error: "Invalid id" }); return; }
  const [m] = await db.select().from(missingPersonsTable).where(eq(missingPersonsTable.id, params.data.id));
  if (!m) { res.status(404).json({ error: "Not found" }); return; }
  res.json(await enrich(m));
});

router.patch("/missing-persons/:id", async (req, res) => {
  const params = UpdateMissingPersonParams.safeParse({ id: Number(req.params.id) });
  const body = UpdateMissingPersonBody.safeParse(req.body);
  if (!params.success || !body.success) { res.status(400).json({ error: "Invalid input" }); return; }
  const [m] = await db.update(missingPersonsTable).set(body.data).where(eq(missingPersonsTable.id, params.data.id)).returning();
  if (!m) { res.status(404).json({ error: "Not found" }); return; }
  res.json(await enrich(m));
});

export default router;
