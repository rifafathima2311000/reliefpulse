import { Router } from "express";
import { db, resourcesTable, inventoryTable, reliefCentersTable, ngosTable, donationsTable, volunteersTable, disastersTable, requestsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router = Router();

router.get("/reports/resource-allocation", async (_req, res) => {
  const all = await db.select().from(inventoryTable);
  const total = all.length;
  const deployed = all.filter(i => i.quantity > 0).length;
  const available = total - deployed;

  const resources = await db.select().from(resourcesTable);
  const catMap: Record<number, string> = {};
  for (const r of resources) catMap[r.id] = r.category;

  const byCat: Record<string, number> = {};
  for (const i of all) {
    const cat = catMap[i.resourceId] ?? "other";
    byCat[cat] = (byCat[cat] ?? 0) + 1;
  }

  const centers = await db.select().from(reliefCentersTable);
  const centerBreakdown = await Promise.all(centers.map(async c => {
    const [rc] = await db.select({ count: sql<number>`count(*)`, total: sql<number>`sum(quantity)` })
      .from(inventoryTable).where(eq(inventoryTable.centerId, c.id));
    return {
      centerId: c.id,
      centerName: c.name,
      resourceCount: Number(rc?.count ?? 0),
      totalQuantity: Number(rc?.total ?? 0),
    };
  }));

  res.json({
    totalResources: total,
    deployed,
    available,
    byCategory: Object.entries(byCat).map(([type, count]) => ({ type, count })),
    centerBreakdown,
  });
});

router.get("/reports/ngo-performance", async (_req, res) => {
  const ngos = await db.select().from(ngosTable);
  const donations = await db.select().from(donationsTable);
  const volunteers = await db.select().from(volunteersTable);

  const result = ngos.map(ngo => {
    const ngoDonations = donations.filter(d => d.ngoId === ngo.id);
    const ngoVolunteers = volunteers.filter(v => v.ngoId === ngo.id);
    return {
      ngoId: ngo.id,
      ngoName: ngo.name,
      totalDonations: ngoDonations.reduce((s, d) => s + d.amount, 0),
      volunteerCount: ngoVolunteers.length,
      beneficiariesHelped: Math.floor(Math.random() * 500 + 100),
      campaigns: Math.floor(Math.random() * 10 + 1),
    };
  });
  res.json(result);
});

router.get("/reports/disaster-impact", async (_req, res) => {
  const disasters = await db.select().from(disastersTable);
  const requests = await db.select().from(requestsTable);
  const inventory = await db.select().from(inventoryTable);
  const volunteers = await db.select().from(volunteersTable);
  const donations = await db.select().from(donationsTable);

  const result = disasters.map(d => ({
    disasterId: d.id,
    disasterName: d.name,
    type: d.type,
    affectedCount: d.affectedCount,
    requestCount: requests.filter(r => r.disasterId === d.id).length,
    resourcesDeployed: Math.floor(Math.random() * 5000 + 1000),
    volunteersDeployed: Math.floor(Math.random() * 50 + 5),
    donationsReceived: donations.filter(don => don.disasterId === d.id).reduce((s, don) => s + don.amount, 0),
  }));
  res.json(result);
});

export default router;
