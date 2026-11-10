import { isWebcheckinAdmin } from "@/lib/webcheckin/auth";
import { isMediaKey, readMedia } from "@/lib/webcheckin/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!(await isWebcheckinAdmin())) {
    return Response.json({ ok: false, error: "Sign in to view files." }, { status: 401 });
  }
  const key = new URL(request.url).searchParams.get("key") || "";
  if (!isMediaKey(key)) {
    return Response.json({ ok: false, error: "That file is not available." }, { status: 400 });
  }
  try {
    const media = await readMedia(key);
    return new Response(Buffer.from(media.bytes), {
      headers: {
        "Content-Type": media.contentType,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    const name = error instanceof Error ? error.name : "Error";
    if (name === "NoSuchKey") {
      return Response.json({ ok: false, error: "That file is no longer stored." }, { status: 404 });
    }
    console.error("webcheckin media failed", name);
    return Response.json({ ok: false, error: "Could not open that file." }, { status: 500 });
  }
}
