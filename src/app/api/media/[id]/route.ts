import { getSupabase } from "@/lib/supabase";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) return new Response("Not found", { status: 404 });
  const supabase = getSupabase();
  if (!supabase) return new Response("Not found", { status: 404 });
  const { data, error } = await supabase.rpc("get_media", { p_id: id });
  const row = Array.isArray(data) ? (data[0] as { content_type: string; b64: string } | undefined) : undefined;
  if (error || !row) return new Response("Not found", { status: 404 });
  return new Response(Buffer.from(row.b64, "base64"), {
    headers: {
      "Content-Type": row.content_type,
      // Uploaded photos never change (a new upload gets a new id).
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
