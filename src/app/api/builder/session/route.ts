import { cookies } from "next/headers";
import { HOST_COOKIE, clientSession, cookieOptions, readSession, sealSession } from "@/lib/builder/auth";
import { audit, canManageOrg, createAccount, hashPassword, readOnly, updateDb, verifyPassword } from "@/lib/builder/db";
import { fail, ok } from "@/lib/builder/http";
import type { Role } from "@/lib/builder/types";

export const runtime = "nodejs";

export async function GET() {
  const session = await readSession();
  if (!session) return fail("Sign in required.", 401);
  const notifications = await readOnly((db) => db.notifications.filter((item) => item.orgId === session.org.id).slice(0, 20));
  return ok({ ...clientSession(session), notifications });
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return fail("Invalid request.");
  const action = String(body.action || "login");

  if (action === "signup" || action === "login") {
    try {
      const email = String(body.email || "").trim().toLowerCase();
      const password = String(body.password || "");
      const result = await updateDb((db) => {
        if (action === "signup") {
          return createAccount(db, {
            name: String(body.name || ""),
            email,
            password,
            organization: String(body.organization || ""),
          });
        }
        const user = db.users.find((item) => item.email === email);
        const org = user ? db.organizations.find((item) => item.id === user.orgId) : undefined;
        if (!user || !org || !verifyPassword(password, user.passwordHash)) throw new Error("Email or password is incorrect.");
        audit(db, org.id, user.id, "account.login", user.email);
        return { user, org };
      });
      const response = ok(clientSession(result));
      response.cookies.set(HOST_COOKIE, await sealSession(result.user.id), cookieOptions());
      return response;
    } catch (error) {
      return fail(error, 401);
    }
  }

  const session = await readSession();
  if (!session) return fail("Sign in required.", 401);

  try {
    if (action === "read") {
      await updateDb((db) => {
        db.notifications.forEach((item) => {
          if (item.orgId === session.org.id) item.read = true;
        });
      });
      return ok();
    }
    if (action === "profile") {
      const updated = await updateDb((db) => {
        const user = db.users.find((item) => item.id === session.user.id);
        const org = db.organizations.find((item) => item.id === session.org.id);
        if (!user || !org) throw new Error("Account not found.");
        if (body.name) user.name = String(body.name).trim().slice(0, 80);
        if (body.organization) {
          if (!canManageOrg(user.role)) throw new Error("Only the owner can rename the organization.");
          org.name = String(body.organization).trim().slice(0, 80);
        }
        if (body.retentionDays != null) {
          if (!canManageOrg(user.role)) throw new Error("Only the owner can change document retention.");
          const days = Number(body.retentionDays);
          if (!Number.isFinite(days) || days < 7 || days > 3650) throw new Error("Retention must be between 7 and 3650 days.");
          org.retentionDays = Math.round(days);
        }
        if (body.newPassword) {
          if (!verifyPassword(String(body.currentPassword || ""), user.passwordHash)) throw new Error("Current password is incorrect.");
          if (String(body.newPassword).length < 8) throw new Error("Use at least 8 characters for the new password.");
          user.passwordHash = hashPassword(String(body.newPassword));
        }
        audit(db, org.id, user.id, "account.update", user.email);
        return { user, org };
      });
      return ok(clientSession(updated));
    }
    if (action === "invite") {
      if (!canManageOrg(session.user.role)) return fail("Only the owner can add team members.", 403);
      const role = String(body.role || "staff") as Role;
      if (role !== "manager" && role !== "staff") return fail("Choose manager or staff.");
      await updateDb((db) => {
        const email = String(body.email || "").trim().toLowerCase();
        const name = String(body.name || "").trim();
        const password = String(body.password || "");
        if (!name || !email.includes("@")) throw new Error("Name and email are required.");
        if (password.length < 8) throw new Error("Temporary password must be at least 8 characters.");
        if (db.users.some((user) => user.email === email)) throw new Error("That email is already in use.");
        db.users.push({
          id: `usr_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`,
          orgId: session.org.id,
          name,
          email,
          passwordHash: hashPassword(password),
          role,
          createdAt: new Date().toISOString(),
        });
        audit(db, session.org.id, session.user.id, "account.invite", `${email}:${role}`);
      });
      return ok();
    }
    return fail("Unknown action.");
  } catch (error) {
    return fail(error);
  }
}

export async function DELETE() {
  const jar = await cookies();
  jar.delete(HOST_COOKIE);
  const response = ok();
  response.cookies.set(HOST_COOKIE, "", { ...cookieOptions(), maxAge: 0 });
  return response;
}
