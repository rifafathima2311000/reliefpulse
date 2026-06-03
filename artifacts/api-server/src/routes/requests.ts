import { Router } from "express";
import { db, requestsTable, usersTable, disastersTable, volunteersTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import {
  ListRequestsQueryParams,
  CreateRequestBody,
  GetRequestParams,
  UpdateRequestParams,
  UpdateRequestBody,
} from "@workspace/api-zod";

const router = Router();

const PRIORITY_SCORE: Record<string, number> = {
  critical: 0.95,
  high: 0.75,
  medium: 0.50,
  low: 0.25,
};

async function enrichRequest(r: typeof requestsTable.$inferSelect) {
  const [user] = await db.select({ name: usersTable.name }).from(usersTable).where(eq(usersTable.id, r.userId));
  const [disaster] = await db.select({ name: disastersTable.name }).from(disastersTable).where(eq(disastersTable.id, r.disasterId));
  return {
    ...r,
    userName: user?.name ?? null,
    disasterName: disaster?.name ?? null,
    aiScore: r.aiScore ?? PRIORITY_SCORE[r.priority] ?? 0.5,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
  };
}

router.get("/requests", async (req, res) => {
  const q = ListRequestsQueryParams.safeParse(req.query);
  const page = q.success ? (q.data.page ?? 1) : 1;
  const limit = q.success ? (q.data.limit ?? 20) : 20;
  const offset = (page - 1) * limit;

  let rows = await db.select().from(requestsTable).orderBy(requestsTable.createdAt).limit(limit).offset(offset);
  if (q.success) {
    if (q.data.status) rows = rows.filter(r => r.status === q.data.status);
    if (q.data.priority) rows = rows.filter(r => r.priority === q.data.priority);
    if (q.data.disasterId) rows = rows.filter(r => r.disasterId === q.data.disasterId);
    if (q.data.userId) rows = rows.filter(r => r.userId === q.data.userId);
  }

  const totalRes = await db.select({ count: sql<number>`count(*)` }).from(requestsTable);
  const enriched = await Promise.all(rows.map(enrichRequest));
  res.json({
    data: enriched,
    total: Number(totalRes[0]?.count ?? 0),
    page,
    limit,
  });
});

router.post("/requests", async (req, res) => {
  const body = CreateRequestBody.safeParse(req.body);
  if (!body.success) { res.status(400).json({ error: "Invalid input" }); return; }

  const disaster = await db.select().from(disastersTable).where(eq(disastersTable.id, body.data.disasterId)).limit(1);
  const severity = disaster[0]?.severity ?? "medium";
  const severityScore: Record<string, number> = { critical: 0.9, high: 0.7, medium: 0.5, low: 0.3 };
  const aiScore = severityScore[severity] ?? 0.5;
  const priority = aiScore >= 0.8 ? "critical" : aiScore >= 0.6 ? "high" : aiScore >= 0.4 ? "medium" : "low";

  const [inserted] = await db.insert(requestsTable).values({
    userId: body.data.userId,
    disasterId: body.data.disasterId,
    resourceType: body.data.resourceType,
    quantity: body.data.quantity,
    location: body.data.location,
    description: body.data.description,
    priority,
    aiScore,
  }).returning();
  
router.get("/requests/:id", async (req, res) => {
  const params = GetRequestParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) { res.status(400).json({ error: "Invalid id" }); return; }
  const [r] = await db.select().from(requestsTable).where(eq(requestsTable.id, params.data.id));
  if (!r) { res.status(404).json({ error: "Not found" }); return; }
  res.json(await enrichRequest(r));
});

router.patch("/requests/:id", async (req, res) => {
  const params = UpdateRequestParams.safeParse({ id: Number(req.params.id) });
  const body = UpdateRequestBody.safeParse(req.body);
  if (!params.success || !body.success) { res.status(400).json({ error: "Invalid input" }); return; }
  const [r] = await db.update(requestsTable).set(body.data).where(eq(requestsTable.id, params.data.id)).returning();
  if (!r) { res.status(404).json({ error: "Not found" }); return; }
  res.json(await enrichRequest(r));
});

export default router;
