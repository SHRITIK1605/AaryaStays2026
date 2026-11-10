import { NextResponse } from "next/server";
import { readOnly, safeEqual, sessionSecret, sign, updateDb } from "@/lib/builder/db";
import { fail, ok } from "@/lib/builder/http";
import { applyCalculated, pruneAnswers } from "@/lib/builder/logic";
import { collectFileIds, summarize, validateForm } from "@/lib/builder/validate";
import { uid } from "@/lib/builder/factory";
import type { PublicForm } from "@/lib/builder/types";

export const runtime = "nodejs";

async function accessOk(formId: string, secure: boolean, booking: string, key: string) {
  if (!secure) return true;
  if (!booking || !key) return false;
  const expected = sign(`${formId}:${booking}`, await sessionSecret()).slice(0, 32);
  return key.length === expected.length && safeEqual(key, expected);
}

export async function GET(request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  const url = new URL(request.url);
  const booking = url.searchParams.get("b") || "";
  const key = url.searchParams.get("k") || "";
  const resume = url.searchParams.get("resume") || "";
  try {
    const payload = await readOnly((db) => {
      const form = db.forms.find((item) => item.slug === slug);
      if (!form || form.status !== "published" || !form.published) return null;
      const property = db.properties.find((item) => item.id === form.propertyId);
      const draft = resume ? db.drafts.find((item) => item.token === resume && item.formId === form.id) || null : null;
      return { form, property, draft };
    });
    if (!payload) return fail("This check-in form is not available.", 404);
    const allowed = await accessOk(payload.form.id, payload.form.published!.settings.secureLinks, booking || payload.draft?.bookingId || "", key);
    if (!allowed) return fail("This check-in link is not valid. Ask your host for a new link.", 403);
    const published = payload.form.published!;
    const property = payload.property;
    const publicForm: PublicForm = {
      id: payload.form.id,
      slug: payload.form.slug,
      propertyName: property?.name || "Property",
      propertyAddress: [property?.address, property?.city].filter(Boolean).join(", "),
      version: published.version,
      title: published.title,
      welcome: published.welcome,
      sections: published.sections,
      rules: published.rules,
      theme: published.theme,
      settings: published.settings,
    };
    const version = payload.draft ? payload.form.versions.find((item) => item.version === payload.draft?.version) || published : published;
    if (payload.draft && version !== published) {
      publicForm.version = version.version;
      publicForm.title = version.title;
      publicForm.welcome = version.welcome;
      publicForm.sections = version.sections;
      publicForm.rules = version.rules;
      publicForm.theme = version.theme;
      publicForm.settings = version.settings;
    }
    return ok({ form: publicForm, draft: payload.draft ? { token: payload.draft.token, answers: payload.draft.answers, step: payload.draft.step, version: payload.draft.version } : null });
  } catch (error) {
    return fail(error);
  }
}

export async function POST(request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  const body = (await request.json().catch(() => null)) as {
    action?: "draft" | "submit";
    token?: string;
    answers?: Record<string, unknown>;
    step?: number;
    version?: number;
    bookingId?: string;
    accessKey?: string;
  } | null;
  if (!body?.token || !/^gst_[a-zA-Z0-9_-]{8,80}$/.test(body.token)) return fail("Check-in session is missing.");
  if (!body.answers || typeof body.answers !== "object" || Array.isArray(body.answers)) return fail("Answers are missing.");
  if (JSON.stringify(body.answers).length > 1_000_000) return fail("This check-in is too large.");
  try {
    const result = await updateDb(async (db) => {
      const form = db.forms.find((item) => item.slug === slug);
      if (!form || form.status !== "published" || !form.published) throw new Error("This check-in form is not available.");
      const booking = (body.bookingId || "").trim().slice(0, 80);
      const allowed = await accessOk(form.id, form.published.settings.secureLinks, booking, body.accessKey || "");
      if (!allowed) throw new Error("This check-in link is not valid.");
      const version = form.versions.find((item) => item.version === body.version) || form.published;
      const answers = applyCalculated(version.sections, body.answers || {});
      if (body.action === "draft") {
        if (!version.settings.allowSave) throw new Error("Saving progress is turned off for this form.");
        const existing = db.drafts.find((item) => item.token === body.token);
        const draft = existing || {
          token: body.token!,
          formId: form.id,
          orgId: form.orgId,
          version: version.version,
          answers,
          step: 0,
          bookingId: booking,
          updatedAt: new Date().toISOString(),
        };
        draft.answers = answers;
        draft.step = Number(body.step) || 0;
        draft.version = version.version;
        draft.bookingId = booking;
        draft.updatedAt = new Date().toISOString();
        if (!existing) db.drafts.unshift(draft);
        return { draft: true as const, id: draft.token };
      }
      const pruned = pruneAnswers(version.sections, version.rules, answers);
      const issues = validateForm(version.sections, version.rules, pruned);
      if (issues.length) return { draft: false as const, issues };
      const fileIds = [...collectFileIds(pruned)];
      fileIds.forEach((fileId) => {
        const upload = db.uploads.find((item) => item.id === fileId && item.formId === form.id && item.ownerToken === body.token);
        if (!upload) throw new Error("One of the uploaded files is missing. Please add it again.");
      });
      const summary = summarize(version.sections, pruned);
      const bookingId = booking || summary.bookingId;
      if (version.settings.preventDuplicate && bookingId) {
        const duplicate = db.submissions.find((item) => item.formId === form.id && item.bookingId.toLowerCase() === bookingId.toLowerCase());
        if (duplicate) throw new Error("This booking has already been checked in.");
      }
      const now = new Date().toISOString();
      const accepted = version.sections.some((section) => section.fields.some((field) => (field.type === "terms" || field.type === "consent") && pruned[field.id] === true));
      const submission = {
        id: uid("sub"),
        orgId: form.orgId,
        formId: form.id,
        propertyId: form.propertyId,
        status: "pending" as const,
        verification: "unverified" as const,
        answers: pruned,
        guestName: summary.guestName,
        bookingId,
        checkIn: summary.checkIn,
        checkOut: summary.checkOut,
        guestCount: summary.guestCount,
        email: summary.email,
        version: version.version,
        createdAt: now,
        updatedAt: now,
        termsAcceptedAt: accepted ? now : null,
        termsVersion: `v${version.version}`,
        note: "",
      };
      db.submissions.unshift(submission);
      db.drafts = db.drafts.filter((item) => item.token !== body.token);
      db.notifications.unshift({
        id: uid("ntf"),
        orgId: form.orgId,
        title: "New check-in",
        body: `${submission.guestName || "A guest"} submitted ${form.title}.`,
        href: `/host/submissions?open=${submission.id}`,
        read: false,
        at: now,
      });
      db.audit.unshift({ id: uid("aud"), orgId: form.orgId, actorId: "guest", action: "submission.create", target: submission.id, at: now });
      return { draft: false as const, id: submission.id };
    });
    if (!result.draft && "issues" in result && result.issues) return NextResponse.json({ ok: false, error: "Please correct the highlighted fields.", issues: result.issues }, { status: 422 });
    return ok({ id: result.id });
  } catch (error) {
    return fail(error);
  }
}
