import { Router } from "express";
import { db, ngosTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  CreateNgoBody,
  GetNgoParams,
  UpdateNgoParams,
  UpdateNgoBody,
  DeleteNgoParams,
} from "@workspace/api-zod";

const router = Router();

function fmt(n: typeof ngosTable.$inferSelect) {
  return { ...n, createdAt: n.createdAt.toISOString() };
}

router.get("/ngos", async (_req, res) => {
  const rows = await db.select().from(ngosTable).orderBy(ngosTable.createdAt);
  res.json(rows.map(fmt));
});

router.post("/ngos", async (req, res) => {
  const body = CreateNgoBody.safeParse(req.body);
  if (!body.success) { res.status(400).json({ error: "Invalid input" }); return; }
  const [n] = await db.insert(ngosTable).values(body.data).returning();
  res.status(201).json(fmt(n));
});

router.get("/ngos/:id", async (req, res) => {
  const params = GetNgoParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) { res.status(400).json({ error: "Invalid id" }); return; }
  const [n] = await db.select().from(ngosTable).where(eq(ngosTable.id, params.data.id));
  if (!n) { res.status(404).json({ error: "Not found" }); return; }
  res.json(fmt(n));
});

router.patch("/ngos/:id", async (req, res) => {
  const params = UpdateNgoParams.safeParse({ id: Number(req.params.id) });
  const body = UpdateNgoBody.safeParse(req.body);
  if (!params.success || !body.success) { res.status(400).json({ error: "Invalid input" }); return; }
  const [n] = await db.update(ngosTable).set(body.data).where(eq(ngosTable.id, params.data.id)).returning();
  if (!n) { res.status(404).json({ error: "Not found" }); return; }
  res.json(fmt(n));
});

router.delete("/ngos/:id", async (req, res) => {
  const params = DeleteNgoParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) { res.status(400).json({ error: "Invalid id" }); return; }
  await db.delete(ngosTable).where(eq(ngosTable.id, params.data.id));
  res.status(204).send();
});

export default router;
