import { ADMIN_COOKIE, adminCookieOptions, adminCookieValue, adminPassword, isWebcheckinAdmin, passwordsMatch } from "@/lib/webcheckin/auth";
import { cookies } from "next/headers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json({ ok: await isWebcheckinAdmin() });
}

export async function POST(request: Request) {
  const password = adminPassword();
  if (!password) {
    return Response.json({ ok: false, error: "The admin password is not configured." }, { status: 503 });
  }
  let body: { password?: string };
  try {
    body = (await request.json()) as { password?: string };
  } catch {
    return Response.json({ ok: false, error: "Enter the admin password." }, { status: 400 });
  }
  if (!body.password || !passwordsMatch(body.password, password)) {
    return Response.json({ ok: false, error: "That password is not right." }, { status: 401 });
  }
  const jar = await cookies();
  jar.set(ADMIN_COOKIE, adminCookieValue(password), adminCookieOptions());
  return Response.json({ ok: true });
}

export async function DELETE() {
  const jar = await cookies();
  jar.set(ADMIN_COOKIE, "", { ...adminCookieOptions(), maxAge: 0 });
  return Response.json({ ok: true });
}
