import { getSafetyPage } from "@/config/safetyPageContent";
import { getIndonesiaRepairPage } from "@/config/indonesiaRepairContent";

export const PROCUREMENT_FAQ_KEYS = ["leadTime", "customDesign", "safety", "warranty", "installation", "budget", "shipping", "materials"] as const;

export function reviewedProcurementAnswer(key: string, language: string, fallback: string): string {
  const safety = getSafetyPage(language);
  if (key === "safety") return `${safety.framework[0]?.desc ?? ""} ${safety.framework[1]?.desc ?? ""}`;
  if (key === "materials") return safety.framework[2]?.desc ?? fallback;
  if (key === "installation") return safety.framework[3]?.desc ?? fallback;
  if (key === "shipping") return getIndonesiaRepairPage(language).framework[2]?.desc ?? fallback;
  return fallback;
}
