import { saveMedia } from "@/lib/properties-admin";
import { isWebcheckinAdmin } from "@/lib/webcheckin/auth";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!(await isWebcheckinAdmin())) {
    return Response.json({ ok: false, error: "Please log in to the admin first." }, { status: 401 });
  }
  const body = (await request.json()) as { filename?: string; dataUrl?: string };
  const match = body.dataUrl?.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/);
  if (!match) return Response.json({ ok: false, error: "Choose a JPEG, PNG or WebP image." }, { status: 400 });
  try {
    const url = await saveMedia(match[1], match[2]);
    return Response.json({ ok: true, stored: true, url });
  } catch (error) {
    return Response.json({ ok: false, error: (error as Error).message }, { status: 500 });
  }
}
