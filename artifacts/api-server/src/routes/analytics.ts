import { Router } from "express";
import { db, disastersTable, requestsTable, volunteersTable, reliefCentersTable, ngosTable, donationsTable, missingPersonsTable, inventoryTable, resourcesTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router = Router();

router.get("/analytics/dashboard", async (_req, res) => {
  const [disasterCounts] = await db.select({
    total: sql<number>`count(*)`,
    active: sql<number>`sum(case when status = 'active' then 1 else 0 end)`,
  }).from(disastersTable);

  const [requestCounts] = await db.select({
    total: sql<number>`count(*)`,
    pending: sql<number>`sum(case when status = 'pending' then 1 else 0 end)`,
    fulfilled: sql<number>`sum(case when status = 'fulfilled' then 1 else 0 end)`,
  }).from(requestsTable);

  const [volCounts] = await db.select({
    total: sql<number>`count(*)`,
    active: sql<number>`sum(case when status = 'assigned' then 1 else 0 end)`,
  }).from(volunteersTable);

  const [centerCount] = await db.select({ total: sql<number>`count(*)` }).from(reliefCentersTable);
  const [ngoCount] = await db.select({ total: sql<number>`count(*)` }).from(ngosTable);
  const [donationSum] = await db.select({ total: sql<number>`sum(amount)` }).from(donationsTable);
  const [missingCount] = await db.select({ total: sql<number>`count(*)` }).from(missingPersonsTable).where(eq(missingPersonsTable.status, "missing"));
  const [resourceCount] = await db.select({ total: sql<number>`sum(quantity)` }).from(inventoryTable);

  const affectedRes = await db.select({ count: disastersTable.affectedCount }).from(disastersTable);
  const totalBeneficiaries = affectedRes.reduce((s, r) => s + (r.count ?? 0), 0);

  res.json({
    totalDisasters: Number(disasterCounts.total ?? 0),
    activeDisasters: Number(disasterCounts.active ?? 0),
    totalRequests: Number(requestCounts.total ?? 0),
    pendingRequests: Number(requestCounts.pending ?? 0),
    fulfilledRequests: Number(requestCounts.fulfilled ?? 0),
    totalVolunteers: Number(volCounts.total ?? 0),
    activeVolunteers: Number(volCounts.active ?? 0),
    totalReliefCenters: Number(centerCount.total ?? 0),
    totalNgos: Number(ngoCount.total ?? 0),
    totalDonations: Number(donationSum.total ?? 0),
    totalBeneficiaries,
    resourcesDeployed: Number(resourceCount.total ?? 0),
    missingPersons: Number(missingCount.total ?? 0),
    criticalAlerts: 0,
  });
});

router.get("/analytics/requests-by-type", async (_req, res) => {
  const rows = await db.select({
    type: requestsTable.resourceType,
    count: sql<number>`count(*)`,
  }).from(requestsTable).groupBy(requestsTable.resourceType);
  res.json(rows.map(r => ({ type: r.type, count: Number(r.count) })));
});

router.get("/analytics/resources-by-center", async (_req, res) => {
  const centers = await db.select().from(reliefCentersTable);
  const result = await Promise.all(centers.map(async c => {
    const [rc] = await db.select({ count: sql<number>`count(*)`, total: sql<number>`sum(quantity)` })
      .from(inventoryTable).where(eq(inventoryTable.centerId, c.id));
    return {
      centerId: c.id,
      centerName: c.name,
      resourceCount: Number(rc?.count ?? 0),
      totalQuantity: Number(rc?.total ?? 0),
    };
  }));
  res.json(result);
});

router.get("/analytics/disaster-timeline", async (_req, res) => {
  const months: string[] = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    months.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
  }

  const disasters = await db.select().from(disastersTable);
  const requests = await db.select().from(requestsTable);
  const donations = await db.select().from(donationsTable);

  res.json(months.map(m => ({
    date: m,
    disasters: disasters.filter(d => d.createdAt.toISOString().startsWith(m)).length,
    requests: requests.filter(r => r.createdAt.toISOString().startsWith(m)).length,
    donations: donations.filter(d => d.createdAt.toISOString().startsWith(m)).length,
  })));
});

router.get("/analytics/volunteer-performance", async (_req, res) => {
  const rows = await db.select().from(volunteersTable).orderBy(volunteersTable.missionsCompleted).limit(10);
  res.json(rows.map(v => ({
    volunteerId: v.id,
    name: v.name,
    missionsCompleted: v.missionsCompleted,
    rating: v.rating ?? 4.0,
  })));
});

router.get("/analytics/donation-summary", async (_req, res) => {
  const all = await db.select().from(donationsTable);
  const totalAmount = all.reduce((s, d) => s + d.amount, 0);

  const byTypeMap: Record<string, number> = {};
  for (const d of all) {
    byTypeMap[d.type] = (byTypeMap[d.type] ?? 0) + 1;
  }

  const months: string[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    months.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
  }

  res.json({
    totalAmount,
    totalCount: all.length,
    byType: Object.entries(byTypeMap).map(([type, count]) => ({ type, count })),
    byMonth: months.map(m => ({
      date: m,
      disasters: 0,
      requests: 0,
      donations: all.filter(d => d.createdAt.toISOString().startsWith(m)).length,
    })),
  });
});

router.get("/analytics/ai-predictions", async (_req, res) => {
  const inventory = await db.select().from(inventoryTable);
  const resources = await db.select().from(resourcesTable);

  const resourceMap: Record<number, string> = {};
  for (const r of resources) resourceMap[r.id] = r.category;

  const categoryStock: Record<string, number> = {};
  for (const i of inventory) {
    const cat = resourceMap[i.resourceId] ?? "unknown";
    categoryStock[cat] = (categoryStock[cat] ?? 0) + i.quantity;
  }

  const allCategories = ["food_kit", "water", "medicines", "clothes", "blankets", "shelter_kit", "medical_supplies"];
  const shortageAlerts = allCategories.map(cat => {
    const stock = categoryStock[cat] ?? 0;
    const demand = Math.floor(Math.random() * 200 + 100);
    const days = stock > 0 ? Math.floor(stock / (demand / 30)) : 0;
    return {
      resourceType: cat,
      currentStock: stock,
      predictedDemand: demand,
      daysUntilShortage: days,
      severity: days < 7 ? "critical" : days < 14 ? "high" : days < 30 ? "medium" : "low",
    };
  }).sort((a, b) => a.daysUntilShortage - b.daysUntilShortage);

  const criticalRequests = await db.select().from(requestsTable)
    .where(eq(requestsTable.status, "pending"))
    .limit(5);

  res.json({
    shortageAlerts,
    priorityRequests: criticalRequests.map(r => ({
      ...r,
      userName: null,
      disasterName: null,
      aiScore: r.aiScore ?? 0.8,
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
    })),
    recommendations: [
      "Increase food kit stock at centers with <50 units",
      "Deploy 15 additional volunteers to flood-affected zones",
      "Prioritize medicine distribution to north-eastern regions",
      "Activate emergency water purification units",
      "Alert NGOs for additional blanket donations",
    ],
    riskScore: 0.72,
  });
});

export default router;
