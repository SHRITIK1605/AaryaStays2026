import { readSession } from "@/lib/builder/auth";
import { readOnly, safeEqual, sessionSecret, sign } from "@/lib/builder/db";
import { readUpload } from "@/lib/builder/files";
import { fail } from "@/lib/builder/http";

export const runtime = "nodejs";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const url = new URL(request.url);
  const token = url.searchParams.get("token") || "";
  const exp = url.searchParams.get("exp") || "";
  const mac = url.searchParams.get("sig") || "";
  const upload = await readOnly((db) => db.uploads.find((item) => item.id === id));
  if (!upload) return fail("File not found.", 404);
  const session = await readSession();
  let allowed = upload.public || (session?.user.orgId === upload.orgId);
  if (!allowed && token && token === upload.ownerToken) allowed = true;
  if (!allowed && exp && mac) {
    const secret = await sessionSecret();
    const expected = sign(`${id}:${exp}`, secret);
    if (Number(exp) > Date.now() && safeEqual(mac, expected)) allowed = true;
  }
  if (!allowed) return fail("You do not have access to this file.", 403);
  try {
    const bytes = await readUpload(id);
    return new Response(bytes, {
      headers: {
        "Content-Type": upload.contentType,
        "Content-Disposition": `inline; filename="${upload.name.replace(/"/g, "")}"`,
        "Cache-Control": "private, max-age=60",
      },
    });
  } catch {
    return fail("File not found.", 404);
  }
}
