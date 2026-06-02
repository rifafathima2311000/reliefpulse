import { Router } from "express";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  LoginBody,
  RegisterBody,
} from "@workspace/api-zod";

const router = Router();

function hashPassword(password: string): string {
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  return `hash_${Math.abs(hash)}_${password.length}`;
}

function checkPassword(password: string, hash: string): boolean {
  return hash === hashPassword(password);
}

function makeToken(userId: number, role: string): string {
  return Buffer.from(JSON.stringify({ userId, role, exp: Date.now() + 86400000 })).toString("base64");
}

router.post("/auth/login", async (req, res) => {
  const parsed = LoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const { email, password } = parsed.data;
  const user = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
  if (!user[0] || !checkPassword(password, user[0].passwordHash)) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }
  const { passwordHash: _, ...safeUser } = user[0];
  res.json({
    user: { ...safeUser, createdAt: safeUser.createdAt.toISOString() },
    token: makeToken(user[0].id, user[0].role),
  });
});

router.post("/auth/register", async (req, res) => {
  const parsed = RegisterBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const { name, email, password, role, phone, location } = parsed.data;
  const existing = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
  if (existing[0]) {
    res.status(400).json({ error: "Email already registered" });
    return;
  }
  const [user] = await db.insert(usersTable).values({
    name,
    email,
    passwordHash: hashPassword(password),
    role: role ?? "victim",
    phone: phone ?? null,
    location: location ?? null,
  }).returning();
  const { passwordHash: _, ...safeUser } = user;
  res.status(201).json({
    user: { ...safeUser, createdAt: safeUser.createdAt.toISOString() },
    token: makeToken(user.id, user.role),
  });
});

router.post("/auth/logout", (_req, res) => {
  res.json({ success: true });
});

router.get("/auth/me", async (req, res) => {
  const auth = req.headers.authorization;
  if (!auth) { res.status(401).json({ error: "Not authenticated" }); return; }
  try {
    const token = auth.replace("Bearer ", "");
    const payload = JSON.parse(Buffer.from(token, "base64").toString());
    const user = await db.select().from(usersTable).where(eq(usersTable.id, payload.userId)).limit(1);
    if (!user[0]) { res.status(401).json({ error: "User not found" }); return; }
    const { passwordHash: _, ...safeUser } = user[0];
    res.json({ ...safeUser, createdAt: safeUser.createdAt.toISOString() });
  } catch {
    res.status(401).json({ error: "Invalid token" });
  }
});

export default router;
