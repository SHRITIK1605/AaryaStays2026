import { cloneSeed } from "@/lib/seed";
import { getSupabase } from "@/lib/supabase";
import type { Property } from "@/lib/types";

export async function GET() {
  const fallback = cloneSeed();
  const supabase = getSupabase();
  if (!supabase) {
    return Response.json({ properties: fallback, setupRequired: true, source: "seed" });
  }
  const { data, error } = await supabase.from("properties").select("slug,data");
  if (error) {
    return Response.json({
      properties: fallback,
      setupRequired: true,
      source: "seed",
      error: error.message,
    });
  }
  if (!data?.length) {
    return Response.json({ properties: fallback, setupRequired: false, source: "seed" });
  }
  const bySlug = new Map(fallback.map((property) => [property.slug, property]));
  for (const row of data) {
    if (row.data) bySlug.set(row.slug, row.data as Property);
  }
  return Response.json({
    properties: [...bySlug.values()],
    setupRequired: false,
    source: "supabase",
  });
}

export async function PUT(request: Request) {
  const property = (await request.json()) as Property;
  if (!property?.slug || !property.title) {
    return Response.json({ ok: false, error: "A stay needs a title." }, { status: 400 });
  }
  const supabase = getSupabase();
  if (!supabase) {
    return Response.json({ ok: false, setupRequired: true, error: "Supabase is not configured." });
  }
  const { error } = await supabase.from("properties").upsert({
    slug: property.slug,
    data: property,
    updated_at: new Date().toISOString(),
  });
  if (error) {
    return Response.json({ ok: false, setupRequired: true, error: error.message });
  }
  return Response.json({ ok: true, setupRequired: false });
}
