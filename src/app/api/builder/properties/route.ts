import { readSession } from "@/lib/builder/auth";
import { audit, canEdit, readOnly, updateDb } from "@/lib/builder/db";
import { slugify, uid } from "@/lib/builder/factory";
import { fail, ok } from "@/lib/builder/http";

export const runtime = "nodejs";

export async function GET() {
  const session = await readSession();
  if (!session) return fail("Sign in required.", 401);
  const properties = await readOnly((db) => db.properties.filter((item) => item.orgId === session.org.id));
  return ok({ properties });
}

export async function POST(request: Request) {
  const session = await readSession();
  if (!session) return fail("Sign in required.", 401);
  if (!canEdit(session.user.role)) return fail("You do not have permission to add properties.", 403);
  const body = (await request.json().catch(() => null)) as { name?: string; address?: string; city?: string } | null;
  if (!body?.name?.trim()) return fail("Property name is required.");
  try {
    const property = await updateDb((db) => {
      const base = slugify(body.name || "property");
      let slug = base;
      let index = 2;
      while (db.properties.some((item) => item.orgId === session.org.id && item.slug === slug)) {
        slug = `${base}-${index}`;
        index += 1;
      }
      const created = {
        id: uid("prp"),
        orgId: session.org.id,
        name: body.name!.trim().slice(0, 120),
        slug,
        address: (body.address || "").trim().slice(0, 200),
        city: (body.city || "").trim().slice(0, 80),
        logoUrl: "",
        createdAt: new Date().toISOString(),
      };
      db.properties.unshift(created);
      audit(db, session.org.id, session.user.id, "property.create", created.id);
      return created;
    });
    return ok({ property }, 201);
  } catch (error) {
    return fail(error);
  }
}
