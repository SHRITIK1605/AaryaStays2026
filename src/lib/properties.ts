import { cloneSeed } from "./seed";
import { getSupabase } from "./supabase";
import type { Property } from "./types";

export async function loadProperties(): Promise<{
  properties: Property[];
  setupRequired: boolean;
  error?: string;
}> {
  const fallback = cloneSeed();
  const supabase = getSupabase();
  if (!supabase) {
    return { properties: fallback, setupRequired: true, error: "Supabase is not configured." };
  }

  const { data, error } = await supabase.from("properties").select("slug,data");
  if (error) {
    const setupRequired =
      error.code === "PGRST205" ||
      error.message.toLowerCase().includes("schema") ||
      error.message.toLowerCase().includes("relation");
    return { properties: fallback, setupRequired, error: error.message };
  }

  if (!data?.length) return { properties: fallback, setupRequired: false };

  const bySlug = new Map(fallback.map((property) => [property.slug, property]));
  for (const row of data) {
    if (row.data && typeof row.data === "object") {
      bySlug.set(row.slug, row.data as Property);
    }
  }
  const ordered = [...bySlug.values()];
  return { properties: ordered, setupRequired: false };
}
