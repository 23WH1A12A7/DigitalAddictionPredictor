import { pgTable, varchar, integer, boolean, timestamp, jsonb, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./auth";

export const checkinsTable = pgTable("checkins", {
  id: varchar("id").primaryKey().default("gen_random_uuid()"),
  userId: varchar("user_id").notNull().references(() => usersTable.id),
  date: varchar("date").notNull(), // YYYY-MM-DD
  // Behavioral inputs (stored as 0-1 scale / boolean)
  highScreenTime: boolean("high_screen_time").notNull().default(false),
  heavySocialMedia: boolean("heavy_social_media").notNull().default(false),
  gaming: boolean("gaming").notNull().default(false),
  poorSleep: boolean("poor_sleep").notNull().default(false),
  nightPhoneChecks: boolean("night_phone_checks").notNull().default(false),
  compulsiveChecking: boolean("compulsive_checking").notNull().default(false),
  lateNightUsage: boolean("late_night_usage").notNull().default(false),
  highNotifications: boolean("high_notifications").notNull().default(false),
  heavyStreaming: boolean("heavy_streaming").notNull().default(false),
  // ML result
  addictionLevel: varchar("addiction_level").notNull(),
  riskScore: real("risk_score").notNull(),
  predictionResult: jsonb("prediction_result"),
  // Points earned for this checkin
  pointsEarned: integer("points_earned").notNull().default(10),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const streaksTable = pgTable("streaks", {
  userId: varchar("user_id").primaryKey().references(() => usersTable.id),
  currentStreak: integer("current_streak").notNull().default(0),
  longestStreak: integer("longest_streak").notNull().default(0),
  lastCheckinDate: varchar("last_checkin_date"),
  totalPoints: integer("total_points").notNull().default(0),
  totalCheckins: integer("total_checkins").notNull().default(0),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertCheckinSchema = createInsertSchema(checkinsTable).omit({ id: true, createdAt: true });
export type InsertCheckin = z.infer<typeof insertCheckinSchema>;
export type Checkin = typeof checkinsTable.$inferSelect;
export type Streak = typeof streaksTable.$inferSelect;
