import { readSession } from "@/lib/builder/auth";
import { audit, canEdit, createFormRecord, readOnly, updateDb } from "@/lib/builder/db";
import { fail, ok } from "@/lib/builder/http";

export const runtime = "nodejs";

export async function GET() {
  const session = await readSession();
  if (!session) return fail("Sign in required.", 401);
  const forms = await readOnly((db) =>
    db.forms
      .filter((form) => form.orgId === session.org.id)
      .map((form) => ({
        id: form.id,
        propertyId: form.propertyId,
        title: form.title,
        slug: form.slug,
        status: form.status,
        updatedAt: form.updatedAt,
        createdAt: form.createdAt,
        publishedAt: form.published?.publishedAt || null,
        version: form.published?.version || 0,
      })),
  );
  return ok({ forms });
}

export async function POST(request: Request) {
  const session = await readSession();
  if (!session) return fail("Sign in required.", 401);
  if (!canEdit(session.user.role)) return fail("You do not have permission to create forms.", 403);
  const body = (await request.json().catch(() => null)) as { propertyId?: string; title?: string; template?: "checkin" | "blank" } | null;
  if (!body?.propertyId) return fail("Choose a property.");
  try {
    const form = await updateDb((db) => {
      const property = db.properties.find((item) => item.id === body.propertyId && item.orgId === session.org.id);
      if (!property) throw new Error("Property not found.");
      const created = createFormRecord(db, session.org.id, property.id, body.title || `${property.name} check-in`, body.template === "blank" ? "blank" : "checkin");
      audit(db, session.org.id, session.user.id, "form.create", created.id);
      return created;
    });
    return ok({ form }, 201);
  } catch (error) {
    return fail(error);
  }
}
