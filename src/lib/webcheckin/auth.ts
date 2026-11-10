import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "aarya_webcheckin_admin";

function digest(value: string) {
  return createHash("sha256").update(value).digest();
}

export function adminPassword() {
  return process.env.CHECKIN_ADMIN_PASSWORD || "";
}

export function passwordsMatch(input: string, expected: string) {
  const left = digest(input);
  const right = digest(expected);
  return timingSafeEqual(left, right);
}

export function adminCookieValue(password: string) {
  return createHmac("sha256", password).update("aarya-webcheckin-admin-v1").digest("hex");
}

export async function isWebcheckinAdmin() {
  const password = adminPassword();
  if (!password) return false;
  const jar = await cookies();
  const given = jar.get(ADMIN_COOKIE)?.value || "";
  const expected = adminCookieValue(password);
  if (given.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(given), Buffer.from(expected));
}

export function adminCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  };
}
