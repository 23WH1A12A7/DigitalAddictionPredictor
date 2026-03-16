import { Router, type IRouter } from "express";
import { spawn } from "child_process";
import path from "path";
import { fileURLToPath } from "url";
import { db } from "@workspace/db";
import { checkinsTable, streaksTable } from "@workspace/db/schema";
import { eq, desc } from "drizzle-orm";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WORKSPACE_ROOT = path.resolve(__dirname, "..", "..", "..", "..");
const ML_DIR = path.resolve(__dirname, "..", "ml");

const router: IRouter = Router();

function getTodayDate(): string {
  return new Date().toISOString().split("T")[0]!;
}

function runPythonPredict(inputData: unknown): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const pythonBin = path.resolve(WORKSPACE_ROOT, ".pythonlibs", "bin", "python3");
    const scriptPath = path.join(ML_DIR, "predict.py");

    const proc = spawn(pythonBin, [scriptPath]);
    let stdout = "";
    let stderr = "";

    proc.stdin.write(JSON.stringify(inputData));
    proc.stdin.end();
    proc.stdout.on("data", (c: Buffer) => { stdout += c.toString(); });
    proc.stderr.on("data", (c: Buffer) => { stderr += c.toString(); });
    proc.on("close", (code) => {
      if (code !== 0) { reject(new Error(`ML failed: ${stderr}`)); return; }
      try { resolve(JSON.parse(stdout)); }
      catch { reject(new Error(`Parse failed: ${stdout}`)); }
    });
    proc.on("error", (e) => reject(new Error(`Spawn failed: ${e.message}`)));
  });
}

function computeLevel(points: number): { level: string; levelProgress: number; nextLevelPoints: number } {
  const levels = [
    { name: "Newcomer", min: 0, max: 100 },
    { name: "Aware", min: 100, max: 300 },
    { name: "Mindful", min: 300, max: 600 },
    { name: "Disciplined", min: 600, max: 1000 },
    { name: "Balanced", min: 1000, max: 1500 },
    { name: "Champion", min: 1500, max: Infinity },
  ];
  const current = levels.findLast((l) => points >= l.min) ?? levels[0]!;
  const next = levels.find((l) => l.min > points);
  const nextPoints = next?.min ?? current.min;
  const progress = next ? (points - current.min) / (next.min - current.min) : 1;
  return { level: current.name, levelProgress: Math.min(progress, 1), nextLevelPoints: nextPoints };
}

function computeAchievements(streak: typeof streaksTable.$inferSelect, checkins: typeof checkinsTable.$inferSelect[]) {
  const lowRiskDays = checkins.filter((c) => c.addictionLevel === "low").length;
  return [
    {
      id: "first_checkin", title: "First Step", description: "Complete your first daily check-in",
      icon: "🌱", earned: (streak.totalCheckins ?? 0) >= 1, earnedAt: null,
    },
    {
      id: "streak_3", title: "3-Day Streak", description: "Check in 3 days in a row",
      icon: "🔥", earned: (streak.longestStreak ?? 0) >= 3, earnedAt: null,
    },
    {
      id: "streak_7", title: "Week Warrior", description: "Check in 7 days in a row",
      icon: "⚡", earned: (streak.longestStreak ?? 0) >= 7, earnedAt: null,
    },
    {
      id: "streak_30", title: "Month Master", description: "Check in 30 days in a row",
      icon: "🏆", earned: (streak.longestStreak ?? 0) >= 30, earnedAt: null,
    },
    {
      id: "low_risk", title: "Digital Mindful", description: "Achieve 'Low Risk' on any check-in",
      icon: "🌟", earned: lowRiskDays >= 1, earnedAt: null,
    },
    {
      id: "low_risk_5", title: "Consistency King", description: "Achieve 'Low Risk' 5 times",
      icon: "👑", earned: lowRiskDays >= 5, earnedAt: null,
    },
    {
      id: "checkins_10", title: "Dedicated", description: "Complete 10 total check-ins",
      icon: "💎", earned: (streak.totalCheckins ?? 0) >= 10, earnedAt: null,
    },
    {
      id: "points_500", title: "Point Collector", description: "Earn 500 total points",
      icon: "💰", earned: (streak.totalPoints ?? 0) >= 500, earnedAt: null,
    },
  ];
}

// POST /api/checkin
router.post("/checkin", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const userId = req.user.id;
  const today = getTodayDate();

  const existing = await db.select().from(checkinsTable)
    .where(eq(checkinsTable.userId, userId))
    .orderBy(desc(checkinsTable.date))
    .limit(1);

  if (existing.length > 0 && existing[0]?.date === today) {
    res.status(400).json({ error: "Already checked in today. Come back tomorrow!" });
    return;
  }

  const input = req.body as {
    highScreenTime: boolean; heavySocialMedia: boolean; gaming: boolean;
    poorSleep: boolean; nightPhoneChecks: boolean; compulsiveChecking: boolean;
    lateNightUsage: boolean; highNotifications: boolean; heavyStreaming: boolean;
    age: number;
  };

  let prediction: Record<string, unknown>;
  try {
    prediction = (await runPythonPredict(input)) as Record<string, unknown>;
  } catch (e) {
    res.status(500).json({ error: "ML prediction failed", details: String(e) });
    return;
  }

  const addictionLevel = String(prediction.addictionLevel ?? "low");
  const riskScore = Number(prediction.riskScore ?? 0);

  // Points calculation
  let basePoints = 10;
  let bonusPoints = 0;
  if (addictionLevel === "low") bonusPoints += 15;
  else if (addictionLevel === "moderate") bonusPoints += 5;

  // Get/update streak
  const streakRows = await db.select().from(streaksTable).where(eq(streaksTable.userId, userId));
  let streak = streakRows[0] ?? {
    userId, currentStreak: 0, longestStreak: 0,
    lastCheckinDate: null, totalPoints: 0, totalCheckins: 0, updatedAt: new Date(),
  };

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split("T")[0]!;

  let newStreak = 1;
  let streakBonus = false;

  if (streak.lastCheckinDate === yesterdayStr) {
    newStreak = (streak.currentStreak ?? 0) + 1;
    if (newStreak % 7 === 0) { bonusPoints += 50; streakBonus = true; }
    else if (newStreak % 3 === 0) { bonusPoints += 20; streakBonus = true; }
  }

  const totalEarned = basePoints + bonusPoints;
  const newTotalPoints = (streak.totalPoints ?? 0) + totalEarned;
  const newLongest = Math.max(streak.longestStreak ?? 0, newStreak);
  const newTotalCheckins = (streak.totalCheckins ?? 0) + 1;

  // Save checkin
  const [inserted] = await db.insert(checkinsTable).values({
    userId,
    date: today,
    highScreenTime: input.highScreenTime,
    heavySocialMedia: input.heavySocialMedia,
    gaming: input.gaming,
    poorSleep: input.poorSleep,
    nightPhoneChecks: input.nightPhoneChecks,
    compulsiveChecking: input.compulsiveChecking,
    lateNightUsage: input.lateNightUsage,
    highNotifications: input.highNotifications,
    heavyStreaming: input.heavyStreaming,
    addictionLevel,
    riskScore,
    predictionResult: prediction as Record<string, unknown>,
    pointsEarned: totalEarned,
  }).returning();

  // Upsert streak
  await db.insert(streaksTable).values({
    userId, currentStreak: newStreak, longestStreak: newLongest,
    lastCheckinDate: today, totalPoints: newTotalPoints,
    totalCheckins: newTotalCheckins, updatedAt: new Date(),
  }).onConflictDoUpdate({
    target: streaksTable.userId,
    set: {
      currentStreak: newStreak, longestStreak: newLongest,
      lastCheckinDate: today, totalPoints: newTotalPoints,
      totalCheckins: newTotalCheckins, updatedAt: new Date(),
    }
  });

  const recs = (prediction.recommendations as string[]) ?? [];
  const message = addictionLevel === "low"
    ? `🌟 Excellent! Low risk score. Keep building those healthy habits!`
    : addictionLevel === "moderate"
    ? `💪 Moderate risk detected. You earned ${totalEarned} points — keep working on it!`
    : addictionLevel === "high"
    ? `⚠️ High risk. Take action today. ${totalEarned} points earned for checking in.`
    : `🚨 Severe risk detected. Please consider seeking support. Stay committed to change.`;

  res.json({
    checkinId: inserted?.id ?? "",
    pointsEarned: basePoints,
    bonusPoints,
    totalPoints: newTotalPoints,
    currentStreak: newStreak,
    longestStreak: newLongest,
    streakBonus,
    addictionLevel,
    riskScore,
    message,
    recommendations: recs.slice(0, 4),
  });
});

// GET /api/checkin/history
router.get("/checkin/history", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const limit = Math.min(Number(req.query["limit"] ?? 30), 90);
  const rows = await db.select().from(checkinsTable)
    .where(eq(checkinsTable.userId, req.user.id))
    .orderBy(desc(checkinsTable.createdAt))
    .limit(limit);

  res.json({
    checkins: rows.map((c) => ({
      id: c.id, date: c.date, addictionLevel: c.addictionLevel,
      riskScore: c.riskScore, pointsEarned: c.pointsEarned,
      createdAt: c.createdAt.toISOString(),
    })),
    totalCount: rows.length,
  });
});

// GET /api/dashboard
router.get("/dashboard", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const userId = req.user.id;
  const today = getTodayDate();

  const [streakRows, recentCheckins] = await Promise.all([
    db.select().from(streaksTable).where(eq(streaksTable.userId, userId)),
    db.select().from(checkinsTable).where(eq(checkinsTable.userId, userId))
      .orderBy(desc(checkinsTable.createdAt)).limit(30),
  ]);

  const streak = streakRows[0] ?? {
    userId, currentStreak: 0, longestStreak: 0,
    lastCheckinDate: null, totalPoints: 0, totalCheckins: 0, updatedAt: new Date(),
  };

  const levelInfo = computeLevel(streak.totalPoints ?? 0);
  const achievements = computeAchievements(streak as typeof streaksTable.$inferSelect, recentCheckins);
  const todayCheckinDone = recentCheckins.some((c) => c.date === today);

  const riskTrend = recentCheckins.slice(0, 14).reverse().map((c) => ({
    date: c.date, riskScore: c.riskScore, addictionLevel: c.addictionLevel,
  }));

  let weeklyImprovement: number | null = null;
  if (recentCheckins.length >= 7) {
    const lastWeek = recentCheckins.slice(0, 7);
    const prevWeek = recentCheckins.slice(7, 14);
    if (prevWeek.length > 0) {
      const avgLast = lastWeek.reduce((s, c) => s + c.riskScore, 0) / lastWeek.length;
      const avgPrev = prevWeek.reduce((s, c) => s + c.riskScore, 0) / prevWeek.length;
      weeklyImprovement = Math.round(avgPrev - avgLast);
    }
  }

  res.json({
    user: {
      id: req.user.id,
      email: req.user.email ?? null,
      firstName: req.user.firstName ?? null,
      lastName: req.user.lastName ?? null,
      profileImageUrl: req.user.profileImageUrl ?? null,
    },
    streak: {
      currentStreak: streak.currentStreak ?? 0,
      longestStreak: streak.longestStreak ?? 0,
      totalPoints: streak.totalPoints ?? 0,
      totalCheckins: streak.totalCheckins ?? 0,
      ...levelInfo,
    },
    recentCheckins: recentCheckins.slice(0, 10).map((c) => ({
      id: c.id, date: c.date, addictionLevel: c.addictionLevel,
      riskScore: c.riskScore, pointsEarned: c.pointsEarned,
      createdAt: c.createdAt.toISOString(),
    })),
    riskTrend,
    achievements,
    todayCheckinDone,
    weeklyImprovement: weeklyImprovement ?? null,
  });
});

export default router;
