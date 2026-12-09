import { revalidatePath } from "next/cache";
import { getSupabase } from "./supabase";
import type { Property } from "./types";

/**
 * Writes go through token-checked Postgres functions (see supabase/schema.sql),
 * so the public publishable key alone can't change anything.
 */
function writeToken() {
  return process.env.PROPERTIES_WRITE_TOKEN || "";
}

export function writesConfigured() {
  return Boolean(getSupabase() && writeToken());
}

export async function saveProperty(property: Property) {
  const supabase = getSupabase();
  if (!supabase || !writeToken()) throw new Error("The stays database isn't connected.");
  const { error } = await supabase.rpc("admin_upsert_property", {
    p_token: writeToken(),
    p_slug: property.slug,
    p_data: property,
  });
  if (error) throw new Error(error.message);
  refreshPublicPages(property.slug);
}

export async function saveMedia(contentType: string, base64: string) {
  const supabase = getSupabase();
  if (!supabase || !writeToken()) throw new Error("The stays database isn't connected.");
  const { data, error } = await supabase.rpc("admin_add_media", {
    p_token: writeToken(),
    p_content_type: contentType,
    p_base64: base64,
  });
  if (error) throw new Error(error.message);
  return `/api/media/${data as string}`;
}

/** Rebuild the cached homepage, stay page and sitemap right away. */
export function refreshPublicPages(slug: string) {
  revalidatePath("/");
  revalidatePath(`/stay/${slug}`);
  revalidatePath("/sitemap.xml");
}
