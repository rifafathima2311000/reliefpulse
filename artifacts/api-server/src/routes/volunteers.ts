import { Router } from "express";
import { db, volunteersTable, ngosTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  ListVolunteersQueryParams,
  CreateVolunteerBody,
  GetVolunteerParams,
  UpdateVolunteerParams,
  UpdateVolunteerBody,
} from "@workspace/api-zod";

const router = Router();

async function enrich(v: typeof volunteersTable.$inferSelect) {
  let ngoName: string | null = null;
  if (v.ngoId) {
    const [ngo] = await db.select({ name: ngosTable.name }).from(ngosTable).where(eq(ngosTable.id, v.ngoId));
    ngoName = ngo?.name ?? null;
  }
  return { ...v, ngoName, createdAt: v.createdAt.toISOString() };
}

router.get("/volunteers", async (req, res) => {
  const q = ListVolunteersQueryParams.safeParse(req.query);
  let rows = await db.select().from(volunteersTable).orderBy(volunteersTable.createdAt);
  if (q.success) {
    if (q.data.status) rows = rows.filter(v => v.status === q.data.status);
  }
  res.json(await Promise.all(rows.map(enrich)));
});

router.post("/volunteers", async (req, res) => {
  const body = CreateVolunteerBody.safeParse(req.body);
  if (!body.success) { res.status(400).json({ error: "Invalid input" }); return; }
  const [v] = await db.insert(volunteersTable).values({
    name: body.data.name,
    userId: body.data.userId,
    skills: body.data.skills,
    location: body.data.location,
    ngoId: body.data.ngoId,
  }).returning();

router.get("/volunteers/:id", async (req, res) => {
  const params = GetVolunteerParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) { res.status(400).json({ error: "Invalid id" }); return; }
  const [v] = await db.select().from(volunteersTable).where(eq(volunteersTable.id, params.data.id));
  if (!v) { res.status(404).json({ error: "Not found" }); return; }
  res.json(await enrich(v));
});

router.patch("/volunteers/:id", async (req, res) => {
  const params = UpdateVolunteerParams.safeParse({ id: Number(req.params.id) });
  const body = UpdateVolunteerBody.safeParse(req.body);
  if (!params.success || !body.success) { res.status(400).json({ error: "Invalid input" }); return; }
  const [v] = await db.update(volunteersTable).set(body.data).where(eq(volunteersTable.id, params.data.id)).returning();
  if (!v) { res.status(404).json({ error: "Not found" }); return; }
  res.json(await enrich(v));
});

export default router;
