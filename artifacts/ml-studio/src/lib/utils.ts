import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatRiskScore(score: number): { label: string; color: string; hex: string } {
  if (score < 30) return { label: "Low", color: "text-success", hex: "#22c55e" };
  if (score < 50) return { label: "Moderate", color: "text-warning", hex: "#eab308" };
  if (score < 70) return { label: "High", color: "text-orange-500", hex: "#f97316" };
  return { label: "Severe", color: "text-destructive", hex: "#ef4444" };
}
