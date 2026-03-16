import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatRiskScore(score: number) {
  if (score < 25) return { color: "text-success", bg: "bg-success", hex: "hsl(var(--success))" };
  if (score < 50) return { color: "text-warning", bg: "bg-warning", hex: "hsl(var(--warning))" };
  if (score < 75) return { color: "text-orange-500", bg: "bg-orange-500", hex: "#f97316" };
  return { color: "text-destructive", bg: "bg-destructive", hex: "hsl(var(--destructive))" };
}
