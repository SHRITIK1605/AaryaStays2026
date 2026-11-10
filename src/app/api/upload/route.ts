import { getSupabase } from "@/lib/supabase";

export async function POST(request: Request) {
  const body = (await request.json()) as { filename?: string; dataUrl?: string };
  if (!body.dataUrl?.startsWith("data:image/")) {
    return Response.json({ ok: false, error: "Choose an image file." }, { status: 400 });
  }
  const match = body.dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) return Response.json({ ok: false, error: "Could not read that image." }, { status: 400 });

  const supabase = getSupabase();
  if (!supabase) return Response.json({ ok: false, stored: false });

  const bytes = Buffer.from(match[2], "base64");
  const ext = match[1].includes("png") ? "png" : "jpg";
  const path = `${Date.now()}-${(body.filename || "photo").replace(/[^\w.-]+/g, "")}.${ext}`;
  const { error } = await supabase.storage.from("property-media").upload(path, bytes, {
    contentType: match[1],
    upsert: false,
  });
  if (error) return Response.json({ ok: false, stored: false, error: error.message });

  const { data } = supabase.storage.from("property-media").getPublicUrl(path);
  return Response.json({ ok: true, stored: true, url: data.publicUrl });
}
