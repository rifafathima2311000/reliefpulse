import { Router } from "express";
import { db, chatLogsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

const RESPONSES: Record<string, { message: string; suggestions: string[] }> = {
  help: {
    message: "I'm the ReliefPulse AI Emergency Assistant. I can help you submit emergency requests, find relief centers, check resource availability, locate missing persons, and provide first aid guidance. What do you need?",
    suggestions: ["Submit emergency request", "Find nearest relief center", "Check resource availability", "Report missing person"],
  },
  food: {
    message: "For food assistance: The nearest relief centers have food kits available. Go to Relief Centers section to find one near you, or I can submit an emergency food request on your behalf. Do you need help submitting a request?",
    suggestions: ["Submit food request", "Find relief center", "Report urgent need"],
  },
  water: {
    message: "Clean drinking water is critical. Emergency water stations are active at designated relief centers. If you have no access to clean water, this is a critical emergency. Should I prioritize your water request?",
    suggestions: ["Submit water request", "Find water station", "Emergency contact"],
  },
  medical: {
    message: "For medical emergencies: Call emergency services immediately. Medical camps are operating near disaster zones. I can help you locate the nearest medical camp or submit an urgent medicine request.",
    suggestions: ["Locate medical camp", "Request medicines", "First aid guidance"],
  },
  shelter: {
    message: "Relief shelters are available. Current capacity across 20 centers shows availability. I can help you register at a shelter. Do you need shelter for yourself or your family?",
    suggestions: ["Find nearest shelter", "Register for shelter", "Check capacity"],
  },
  volunteer: {
    message: "Thank you for wanting to help! You can register as a volunteer in the Volunteer Portal. Skills needed: medical, logistics, communication, search & rescue. Your help saves lives.",
    suggestions: ["Register as volunteer", "View open missions", "Contact NGO"],
  },
  donate: {
    message: "Donations are urgently needed. You can donate money or physical resources through the Donation Center. All contributions go directly to verified NGOs and relief centers.",
    suggestions: ["Make monetary donation", "Donate resources", "View NGO campaigns"],
  },
  missing: {
    message: "To report a missing person, go to the Missing Person Center. Provide name, age, last seen location, and a photo if available. Our system will immediately alert authorities.",
    suggestions: ["Report missing person", "Search missing persons", "Contact authorities"],
  },
  firstaid: {
    message: "Basic first aid: 1) Ensure scene safety first. 2) Call emergency services. 3) For bleeding - apply pressure with clean cloth. 4) For burns - cool with running water. 5) CPR: 30 compressions, 2 breaths. Stay calm and keep the person still.",
    suggestions: ["More first aid tips", "Find medical camp", "Emergency numbers"],
  },
};

function getResponse(message: string): { message: string; suggestions: string[]; urgencyLevel: string | null } {
  const lower = message.toLowerCase();
  let urgencyLevel: string | null = null;

  if (lower.includes("dying") || lower.includes("critical") || lower.includes("emergency") || lower.includes("urgent")) {
    urgencyLevel = "critical";
  } else if (lower.includes("help") || lower.includes("need") || lower.includes("please")) {
    urgencyLevel = "high";
  }

  for (const [key, val] of Object.entries(RESPONSES)) {
    if (lower.includes(key)) return { ...val, urgencyLevel };
  }

  if (lower.includes("disaster") || lower.includes("flood") || lower.includes("earthquake") || lower.includes("cyclone")) {
    return {
      message: "I see you're in a disaster situation. Your safety is the priority. Please move to higher ground if flooding, stay away from damaged buildings, and head to the nearest relief center. How can I assist you further?",
      suggestions: ["Find relief center", "Submit emergency request", "Report situation"],
      urgencyLevel: "high",
    };
  }

  return {
    message: "I understand you need assistance. ReliefPulse is here to help connect you with resources, relief centers, volunteers, and emergency services. Please tell me more about your specific need — food, water, shelter, medical help, or something else?",
    suggestions: ["Food assistance", "Water assistance", "Medical help", "Shelter", "Report missing person"],
    urgencyLevel,
  };
}

router.post("/chatbot/message", async (req, res) => {
  const { message, sessionId, userId } = req.body;
  if (!message || !sessionId) { res.status(400).json({ error: "message and sessionId required" }); return; }

  await db.insert(chatLogsTable).values({
    sessionId,
    userId: userId ?? null,
    role: "user",
    content: message,
  });

  const response = getResponse(message);

  await db.insert(chatLogsTable).values({
    sessionId,
    userId: null,
    role: "assistant",
    content: response.message,
  });

  res.json({
    message: response.message,
    sessionId,
    timestamp: new Date().toISOString(),
    suggestions: response.suggestions,
    urgencyLevel: response.urgencyLevel,
  });
});

router.get("/chatbot/history", async (req, res) => {
  const sessionId = req.query.sessionId as string;
  if (!sessionId) { res.status(400).json({ error: "sessionId required" }); return; }
  const rows = await db.select().from(chatLogsTable).where(eq(chatLogsTable.sessionId, sessionId)).orderBy(chatLogsTable.timestamp);
  res.json(rows.map(r => ({ ...r, timestamp: r.timestamp.toISOString() })));
});

export default router;
