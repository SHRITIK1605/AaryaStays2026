import { readSession } from "@/lib/builder/auth";
import { publicUser, readOnly } from "@/lib/builder/db";
import { fail, ok } from "@/lib/builder/http";

export const runtime = "nodejs";

export async function GET() {
  const session = await readSession();
  if (!session) return fail("Sign in required.", 401);
  const data = await readOnly((db) => ({
    members: db.users.filter((user) => user.orgId === session.org.id).map(publicUser),
    audit: db.audit.filter((event) => event.orgId === session.org.id).slice(0, 40),
  }));
  return ok(data);
}
