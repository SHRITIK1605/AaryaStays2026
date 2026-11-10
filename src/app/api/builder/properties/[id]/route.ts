import { readSession } from "@/lib/builder/auth";
import { audit, canEdit, updateDb } from "@/lib/builder/db";
import { fail, ok } from "@/lib/builder/http";

export const runtime = "nodejs";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const session = await readSession();
  if (!session) return fail("Sign in required.", 401);
  if (!canEdit(session.user.role)) return fail("You do not have permission to edit properties.", 403);
  const { id } = await context.params;
  const body = (await request.json().catch(() => null)) as { name?: string; address?: string; city?: string; logoUrl?: string } | null;
  if (!body) return fail("Invalid request.");
  try {
    const property = await updateDb((db) => {
      const current = db.properties.find((item) => item.id === id && item.orgId === session.org.id);
      if (!current) throw new Error("Property not found.");
      if (body.name?.trim()) current.name = body.name.trim().slice(0, 120);
      if (body.address != null) current.address = body.address.trim().slice(0, 200);
      if (body.city != null) current.city = body.city.trim().slice(0, 80);
      if (body.logoUrl != null) current.logoUrl = body.logoUrl.slice(0, 300);
      audit(db, session.org.id, session.user.id, "property.update", current.id);
      return current;
    });
    return ok({ property });
  } catch (error) {
    return fail(error, 404);
  }
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const session = await readSession();
  if (!session) return fail("Sign in required.", 401);
  if (!canEdit(session.user.role)) return fail("You do not have permission to delete properties.", 403);
  const { id } = await context.params;
  try {
    await updateDb((db) => {
      const current = db.properties.find((item) => item.id === id && item.orgId === session.org.id);
      if (!current) throw new Error("Property not found.");
      if (db.forms.some((form) => form.propertyId === current.id)) throw new Error("Delete or move this property's forms first.");
      db.properties = db.properties.filter((item) => item.id !== current.id);
      audit(db, session.org.id, session.user.id, "property.delete", current.id);
    });
    return ok();
  } catch (error) {
    return fail(error);
  }
}
