import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, rename, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { emptySettings, emptyTheme, guestCheckInTemplate, slugify, uid } from "./factory";
import type { AuditEvent, Database, FormRecord, FormSnapshot, Organization, User } from "./types";

const root = path.join(process.cwd(), "data", "builder");
const dbPath = path.join(root, "db.json");
const secretPath = path.join(root, "secret");

const empty = (): Database => ({
  users: [],
  organizations: [],
  properties: [],
  forms: [],
  submissions: [],
  drafts: [],
  uploads: [],
  audit: [],
  notifications: [],
});

let queue: Promise<unknown> = Promise.resolve();
let secretCache = "";

async function ensure() {
  await mkdir(root, { recursive: true });
  await mkdir(path.join(root, "files"), { recursive: true });
}

export async function sessionSecret() {
  if (process.env.HOST_SESSION_SECRET) return process.env.HOST_SESSION_SECRET;
  if (secretCache) return secretCache;
  await ensure();
  try {
    secretCache = (await readFile(secretPath, "utf8")).trim();
  } catch {
    secretCache = randomBytes(32).toString("hex");
    await writeFile(secretPath, secretCache, { mode: 0o600 });
  }
  return secretCache;
}

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 32).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const actual = scryptSync(password, salt, 32);
  const expected = Buffer.from(hash, "hex");
  if (actual.length !== expected.length) return false;
  return timingSafeEqual(actual, expected);
}

export function sign(value: string, secret: string) {
  return createHmac("sha256", secret).update(value).digest("hex");
}

async function readDb(): Promise<Database> {
  await ensure();
  try {
    const parsed = JSON.parse(await readFile(dbPath, "utf8")) as Database;
    return { ...empty(), ...parsed };
  } catch {
    return empty();
  }
}

async function writeDb(db: Database) {
  await ensure();
  const temporary = `${dbPath}.${process.pid}.tmp`;
  await writeFile(temporary, JSON.stringify(db));
  await rename(temporary, dbPath);
}

export function updateDb<T>(mutator: (db: Database) => T | Promise<T>): Promise<T> {
  const run = queue.then(async () => {
    const db = await readDb();
    await purgeExpired(db);
    const result = await mutator(db);
    await writeDb(db);
    return result;
  });
  queue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

export function readOnly<T>(reader: (db: Database) => T): Promise<T> {
  return queue.then(async () => reader(await readDb()));
}

async function purgeExpired(db: Database) {
  const now = Date.now();
  db.organizations.forEach((org) => {
    const days = Math.max(1, org.retentionDays || 365);
    const cutoff = now - days * 24 * 60 * 60 * 1000;
    db.submissions = db.submissions.filter((item) => item.orgId !== org.id || new Date(item.createdAt).getTime() >= cutoff);
  });
  const draftCutoff = now - 30 * 24 * 60 * 60 * 1000;
  db.drafts = db.drafts.filter((draft) => new Date(draft.updatedAt).getTime() > draftCutoff);
  const uploadCutoff = now - 2 * 24 * 60 * 60 * 1000;
  const referenced = new Set<string>();
  const collect = (value: unknown) => {
    if (!value || typeof value !== "object") return;
    if (Array.isArray(value)) {
      value.forEach(collect);
      return;
    }
    const record = value as Record<string, unknown>;
    if (typeof record.id === "string" && typeof record.contentType === "string" && typeof record.name === "string") referenced.add(record.id);
    Object.values(record).forEach(collect);
  };
  db.submissions.forEach((item) => collect(item.answers));
  db.drafts.forEach((item) => collect(item.answers));
  db.forms.forEach((form) => {
    collect(form.theme);
    collect(form.published?.theme);
    form.versions.forEach((version) => collect(version.theme));
  });
  db.properties.forEach((property) => {
    const id = property.logoUrl.split("/").pop();
    if (id) referenced.add(id);
  });
  const removed = db.uploads.filter((upload) => !referenced.has(upload.id) && !upload.public && new Date(upload.createdAt).getTime() <= uploadCutoff);
  db.uploads = db.uploads.filter((upload) => !removed.some((item) => item.id === upload.id));
  await Promise.all(removed.map((upload) => unlink(path.join(root, "files", upload.id)).catch(() => undefined)));
}

export function audit(db: Database, orgId: string, actorId: string, action: string, target: string) {
  const event: AuditEvent = { id: uid("aud"), orgId, actorId, action, target, at: new Date().toISOString() };
  db.audit.unshift(event);
  db.audit = db.audit.slice(0, 500);
}

export function notify(db: Database, orgId: string, title: string, body: string, href: string) {
  db.notifications.unshift({ id: uid("ntf"), orgId, title, body, href, read: false, at: new Date().toISOString() });
  db.notifications = db.notifications.slice(0, 100);
}

export function publicUser(user: User) {
  return { id: user.id, orgId: user.orgId, name: user.name, email: user.email, role: user.role, createdAt: user.createdAt };
}

export function canEdit(role: User["role"]) {
  return role === "owner" || role === "manager";
}

export function canManageOrg(role: User["role"]) {
  return role === "owner";
}

export function snapshotOf(form: FormRecord): FormSnapshot {
  return {
    version: (form.published?.version || 0) + 1,
    title: form.title,
    welcome: form.welcome,
    sections: structuredClone(form.sections),
    rules: structuredClone(form.rules),
    theme: structuredClone(form.theme),
    settings: structuredClone(form.settings),
    publishedAt: new Date().toISOString(),
  };
}

export function createAccount(db: Database, input: { name: string; email: string; password: string; organization: string }) {
  const email = input.email.trim().toLowerCase();
  if (db.users.some((user) => user.email === email)) throw new Error("An account with this email already exists.");
  if (input.password.length < 8) throw new Error("Use at least 8 characters for the password.");
  const org: Organization = { id: uid("org"), name: input.organization.trim() || "My stays", retentionDays: 365, createdAt: new Date().toISOString() };
  const user: User = {
    id: uid("usr"),
    orgId: org.id,
    name: input.name.trim(),
    email,
    passwordHash: hashPassword(input.password),
    role: "owner",
    createdAt: new Date().toISOString(),
  };
  db.organizations.push(org);
  db.users.push(user);
  audit(db, org.id, user.id, "account.create", user.email);
  return { user, org };
}

export function createFormRecord(db: Database, orgId: string, propertyId: string, title: string, template: "checkin" | "blank"): FormRecord {
  const parts = template === "checkin" ? guestCheckInTemplate() : { sections: [{ id: uid("sec"), title: "First section", description: "", hidden: false, fields: [] }], rules: [], welcome: "Welcome. Please complete this form." };
  const base = slugify(title);
  let slug = base;
  let index = 2;
  while (db.forms.some((form) => form.slug === slug)) {
    slug = `${base}-${index}`;
    index += 1;
  }
  const now = new Date().toISOString();
  const form: FormRecord = {
    id: uid("frm"),
    orgId,
    propertyId,
    title: title.trim() || "Guest check-in",
    slug,
    welcome: parts.welcome,
    status: "draft",
    sections: parts.sections,
    rules: parts.rules,
    theme: emptyTheme(),
    settings: emptySettings(),
    published: null,
    versions: [],
    updatedAt: now,
    createdAt: now,
  };
  db.forms.unshift(form);
  return form;
}

export function formVersion(form: FormRecord, version: number) {
  if (form.published?.version === version) return form.published;
  return form.versions.find((item) => item.version === version) || form.published;
}

export function filesDir() {
  return path.join(root, "files");
}

export function safeEqual(left: string, right: string) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}
