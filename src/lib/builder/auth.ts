import { cookies } from "next/headers";
import { publicUser, readOnly, safeEqual, sessionSecret, sign } from "./db";
import type { Organization, User } from "./types";

export const HOST_COOKIE = "aarya_host_session";

export function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  };
}

export async function sealSession(userId: string) {
  const secret = await sessionSecret();
  const body = Buffer.from(JSON.stringify({ uid: userId, exp: Date.now() + 14 * 24 * 60 * 60 * 1000 })).toString("base64url");
  return `${body}.${sign(body, secret)}`;
}

export async function readSession(): Promise<{ user: User; org: Organization } | null> {
  const jar = await cookies();
  const token = jar.get(HOST_COOKIE)?.value || "";
  const [body, mac] = token.split(".");
  if (!body || !mac) return null;
  const secret = await sessionSecret();
  if (!safeEqual(mac, sign(body, secret))) return null;
  let payload: { uid?: string; exp?: number };
  try {
    payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as { uid?: string; exp?: number };
  } catch {
    return null;
  }
  if (!payload.uid || !payload.exp || payload.exp < Date.now()) return null;
  return readOnly((db) => {
    const user = db.users.find((item) => item.id === payload.uid);
    const org = user ? db.organizations.find((item) => item.id === user.orgId) : undefined;
    if (!user || !org) return null;
    return { user, org };
  });
}

export function clientSession(session: { user: User; org: Organization }) {
  return { user: publicUser(session.user), org: { id: session.org.id, name: session.org.name, retentionDays: session.org.retentionDays } };
}
