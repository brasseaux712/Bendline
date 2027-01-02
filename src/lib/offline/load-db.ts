import type { BendlineOfflineDB } from "./db";

export async function loadOfflineDb(): Promise<BendlineOfflineDB | null> {
  if (typeof window === "undefined") return null;
  const { getOfflineDb } = await import("./db");
  return getOfflineDb();
}
