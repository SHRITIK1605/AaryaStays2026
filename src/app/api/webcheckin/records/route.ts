import { isWebcheckinAdmin } from "@/lib/webcheckin/auth";
import { filtersFromSearchParams } from "@/lib/webcheckin/query";
import { queryCheckIns } from "@/lib/webcheckin/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!(await isWebcheckinAdmin())) {
    return Response.json({ ok: false, error: "Sign in to view check-ins." }, { status: 401 });
  }
  const url = new URL(request.url);
  const page = Number(url.searchParams.get("page") || "1");
  try {
    const result = await queryCheckIns(filtersFromSearchParams(url.searchParams), page);
    return Response.json({ ok: true, ...result });
  } catch (error) {
    const name = error instanceof Error ? error.name : "Error";
    console.error("webcheckin list failed", name);
    return Response.json({ ok: false, error: "Could not load check-ins from storage." }, { status: 500 });
  }
}
