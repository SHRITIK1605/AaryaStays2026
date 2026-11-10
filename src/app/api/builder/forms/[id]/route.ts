import QRCode from "qrcode";
import { readSession } from "@/lib/builder/auth";
import { audit, canEdit, formVersion, readOnly, sessionSecret, sign, snapshotOf, updateDb } from "@/lib/builder/db";
import { CATALOG } from "@/lib/builder/catalog";
import { slugify, uid } from "@/lib/builder/factory";
import { fail, ok } from "@/lib/builder/http";
import type { FormRecord, FormSection, FormSettings, FormTheme, LogicRule } from "@/lib/builder/types";

export const runtime = "nodejs";

const TYPES = new Set(CATALOG.map((item) => item.type));

function assertConfig(sections: FormSection[], rules: LogicRule[]) {
  if (!Array.isArray(sections) || sections.length < 1 || sections.length > 40) throw new Error("Use between 1 and 40 sections.");
  const raw = JSON.stringify({ sections, rules });
  if (raw.length > 1_500_000) throw new Error("This form is too large to save.");
  sections.forEach((section) => {
    if (!section?.id || typeof section.title !== "string" || !Array.isArray(section.fields)) throw new Error("A section is incomplete.");
    if (section.fields.length > 80) throw new Error("A section has too many fields.");
    section.fields.forEach((field) => {
      if (!field?.id || !TYPES.has(field.type)) throw new Error("A field type is not supported.");
    });
  });
  if (!Array.isArray(rules) || rules.length > 200) throw new Error("Too many logic rules.");
}

function view(form: FormRecord) {
  return {
    id: form.id,
    orgId: form.orgId,
    propertyId: form.propertyId,
    title: form.title,
    slug: form.slug,
    welcome: form.welcome,
    status: form.status,
    sections: form.sections,
    rules: form.rules,
    theme: form.theme,
    settings: form.settings,
    publishedAt: form.published?.publishedAt || null,
    publishedVersion: form.published?.version || 0,
    updatedAt: form.updatedAt,
    createdAt: form.createdAt,
  };
}

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const session = await readSession();
  if (!session) return fail("Sign in required.", 401);
  const { id } = await context.params;
  const form = await readOnly((db) => db.forms.find((item) => item.id === id && item.orgId === session.org.id));
  if (!form) return fail("Form not found.", 404);
  return ok({ form: view(form) });
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const session = await readSession();
  if (!session) return fail("Sign in required.", 401);
  if (!canEdit(session.user.role)) return fail("You do not have permission to edit forms.", 403);
  const { id } = await context.params;
  const body = (await request.json().catch(() => null)) as Partial<FormRecord> | null;
  if (!body) return fail("Invalid request.");
  try {
    const form = await updateDb((db) => {
      const current = db.forms.find((item) => item.id === id && item.orgId === session.org.id);
      if (!current) throw new Error("Form not found.");
      if (body.sections || body.rules) assertConfig(body.sections || current.sections, body.rules || current.rules);
      if (typeof body.title === "string" && body.title.trim()) current.title = body.title.trim().slice(0, 140);
      if (typeof body.welcome === "string") current.welcome = body.welcome.slice(0, 800);
      if (typeof body.slug === "string" && body.slug.trim()) {
        const slug = slugify(body.slug);
        if (db.forms.some((item) => item.slug === slug && item.id !== current.id)) throw new Error("That form URL is already used.");
        current.slug = slug;
      }
      if (typeof body.propertyId === "string") {
        const property = db.properties.find((item) => item.id === body.propertyId && item.orgId === session.org.id);
        if (!property) throw new Error("Property not found.");
        current.propertyId = property.id;
      }
      if (body.sections) current.sections = body.sections;
      if (body.rules) current.rules = body.rules;
      if (body.theme) current.theme = { ...current.theme, ...body.theme } as FormTheme;
      if (body.settings) current.settings = { ...current.settings, ...body.settings } as FormSettings;
      current.updatedAt = new Date().toISOString();
      return current;
    });
    return ok({ form: view(form) });
  } catch (error) {
    return fail(error);
  }
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const session = await readSession();
  if (!session) return fail("Sign in required.", 401);
  if (!canEdit(session.user.role)) return fail("You do not have permission to delete forms.", 403);
  const { id } = await context.params;
  try {
    await updateDb((db) => {
      const current = db.forms.find((item) => item.id === id && item.orgId === session.org.id);
      if (!current) throw new Error("Form not found.");
      db.forms = db.forms.filter((item) => item.id !== current.id);
      db.submissions = db.submissions.filter((item) => item.formId !== current.id);
      db.drafts = db.drafts.filter((item) => item.formId !== current.id);
      audit(db, session.org.id, session.user.id, "form.delete", current.id);
    });
    return ok();
  } catch (error) {
    return fail(error);
  }
}

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const session = await readSession();
  if (!session) return fail("Sign in required.", 401);
  const { id } = await context.params;
  const body = (await request.json().catch(() => null)) as { action?: string; bookingId?: string } | null;
  const action = body?.action || "";
  try {
    if (action === "publish" || action === "unpublish" || action === "duplicate") {
      if (!canEdit(session.user.role)) return fail("You do not have permission to change this form.", 403);
      const form = await updateDb((db) => {
        const current = db.forms.find((item) => item.id === id && item.orgId === session.org.id);
        if (!current) throw new Error("Form not found.");
        if (action === "publish") {
          assertConfig(current.sections, current.rules);
          const snap = snapshotOf(current);
          current.published = snap;
          current.versions = [snap, ...current.versions].slice(0, 15);
          current.status = "published";
          audit(db, session.org.id, session.user.id, "form.publish", `${current.id}:v${snap.version}`);
        } else if (action === "unpublish") {
          current.status = "draft";
          audit(db, session.org.id, session.user.id, "form.unpublish", current.id);
        } else {
          const copy = structuredClone(current);
          copy.id = uid("frm");
          copy.title = `${current.title} copy`;
          copy.slug = `${current.slug}-copy`;
          let index = 2;
          while (db.forms.some((item) => item.slug === copy.slug)) {
            copy.slug = `${current.slug}-copy-${index}`;
            index += 1;
          }
          copy.status = "draft";
          copy.published = null;
          copy.versions = [];
          copy.createdAt = new Date().toISOString();
          copy.updatedAt = copy.createdAt;
          db.forms.unshift(copy);
          audit(db, session.org.id, session.user.id, "form.duplicate", copy.id);
          return copy;
        }
        current.updatedAt = new Date().toISOString();
        return current;
      });
      return ok({ form: view(form) });
    }

    if (action === "share") {
      const packed = await readOnly((db) => {
        const form = db.forms.find((item) => item.id === id && item.orgId === session.org.id);
        if (!form) return null;
        return form;
      });
      if (!packed) return fail("Form not found.", 404);
      if (packed.status !== "published" || !packed.published) return fail("Publish the form before sharing it.");
      const booking = (body?.bookingId || "").trim();
      const origin = new URL(request.url).origin;
      let url = `${origin}/checkin/${packed.slug}`;
      if (booking) {
        const key = sign(`${packed.id}:${booking}`, await sessionSecret()).slice(0, 32);
        url += `?b=${encodeURIComponent(booking)}&k=${key}`;
      } else if (packed.settings.secureLinks) {
        return fail("This form uses secure links. Enter a booking ID to generate one.");
      }
      const qr = await QRCode.toDataURL(url, { margin: 1, width: 280 });
      const whatsapp = `https://wa.me/?text=${encodeURIComponent(`Please complete your check-in: ${url}`)}`;
      const version = formVersion(packed, packed.published.version);
      return ok({ url, qr, whatsapp, version: version?.version || packed.published.version });
    }
    return fail("Unknown action.");
  } catch (error) {
    return fail(error);
  }
}
