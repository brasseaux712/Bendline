"use client";

import type { SupabaseClient } from "@supabase/supabase-js";
import { isSupabaseConfigured } from "./config";

export async function loadBrowserSupabaseClient(): Promise<SupabaseClient | null> {
  if (!isSupabaseConfigured()) return null;
  const { createBrowserSupabaseClient } = await import("./client");
  return createBrowserSupabaseClient();
}
