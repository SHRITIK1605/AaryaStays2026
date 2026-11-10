import { NextResponse } from "next/server";
import { readSession } from "@/lib/builder/auth";
import { audit, formVersion, updateDb } from "@/lib/builder/db";
import { buildPdf, buildZip } from "@/lib/builder/export-doc";
import { deleteUpload, readUpload } from "@/lib/builder/files";
import { fail, ok } from "@/lib/builder/http";
import { presentAnswers } from "@/lib/builder/present";
import { collectFileIds } from "@/lib/builder/validate";
import type { FormSnapshot } from "@/lib/builder/types";

export const runtime = "nodejs";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const session = await readSession();
  if (!session) return fail("Sign in required.", 401);
  const { id } = await context.params;
  const format = new URL(request.url).searchParams.get("format") || "";
  try {
    const detail = await updateDb((db) => {
      const submission = db.submissions.find((item) => item.id === id && item.orgId === session.org.id);
      const draft = db.drafts.find((item) => item.token === id && item.orgId === session.org.id);
      const form = db.forms.find((item) => item.id === (submission?.formId || draft?.formId) && item.orgId === session.org.id);
      if (!form || (!submission && !draft)) throw new Error("Record not found.");
      const version: FormSnapshot | null = submission ? formVersion(form, submission.version) : formVersion(form, draft!.version);
      if (!version) throw new Error("Form version not found.");
      const answers = submission?.answers || draft!.answers;
      const property = db.properties.find((item) => item.id === form.propertyId);
      if (format) audit(db, session.org.id, session.user.id, "submission.download", `${id}:${format}`);
      return {
        kind: submission ? "submission" : "draft",
        submission: submission || null,
        draft: draft ? { token: draft.token, step: draft.step, updatedAt: draft.updatedAt, answers: draft.answers } : null,
        form: { id: form.id, title: version.title, slug: form.slug },
        property: property ? { id: property.id, name: property.name } : null,
        version,
        answers,
        presented: presentAnswers(version.sections, answers),
      };
    });
    if (format === "pdf") {
      const lines = [
        detail.property?.name || "",
        `Submitted ${detail.submission?.createdAt || detail.draft?.updatedAt || ""}`,
        `Status ${detail.submission?.verification || "incomplete"}`,
        "",
        ...detail.presented.map((item) => `${item.label}: ${item.value || "—"}`),
      ];
      const pdf = buildPdf(detail.form.title, lines);
      return new NextResponse(pdf, {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="${detail.form.slug}.pdf"`,
        },
      });
    }
    if (format === "zip") {
      const files: { name: string; data: Buffer }[] = [];
      const lines = detail.presented.map((item) => `${item.label}: ${item.value || "—"}`);
      files.push({ name: "check-in.txt", data: Buffer.from(lines.join("\n")) });
      let index = 1;
      for (const fileId of collectFileIds(detail.answers)) {
        const meta = await updateDb((db) => db.uploads.find((item) => item.id === fileId && item.orgId === session.org.id));
        if (!meta) continue;
        const bytes = await readUpload(fileId).catch(() => null);
        if (!bytes) continue;
        files.push({ name: `${index}-${meta.name}`, data: bytes });
        index += 1;
      }
      const zip = buildZip(files);
      return new NextResponse(zip, {
        headers: {
          "Content-Type": "application/zip",
          "Content-Disposition": `attachment; filename="${detail.form.slug}-documents.zip"`,
        },
      });
    }
    return ok(detail as unknown as Record<string, unknown>);
  } catch (error) {
    return fail(error, 404);
  }
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const session = await readSession();
  if (!session) return fail("Sign in required.", 401);
  const { id } = await context.params;
  const body = (await request.json().catch(() => null)) as { action?: string; note?: string } | null;
  try {
    const submission = await updateDb((db) => {
      const current = db.submissions.find((item) => item.id === id && item.orgId === session.org.id);
      if (!current) throw new Error("Submission not found.");
      if (body?.action === "verify") {
        current.verification = "verified";
        current.status = "completed";
      } else if (body?.action === "request") {
        const note = (body.note || "").trim();
        if (!note) throw new Error("Write what you still need from the guest.");
        current.verification = "info_requested";
        current.status = "pending";
        current.note = note.slice(0, 1000);
      } else if (body?.note != null) {
        current.note = body.note.trim().slice(0, 1000);
      } else throw new Error("Unknown action.");
      current.updatedAt = new Date().toISOString();
      audit(db, session.org.id, session.user.id, "submission.update", `${current.id}:${body?.action || "note"}`);
      return current;
    });
    return ok({ submission });
  } catch (error) {
    return fail(error);
  }
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const session = await readSession();
  if (!session) return fail("Sign in required.", 401);
  const { id } = await context.params;
  try {
    const fileIds = await updateDb(async (db) => {
      const submission = db.submissions.find((item) => item.id === id && item.orgId === session.org.id);
      const draft = db.drafts.find((item) => item.token === id && item.orgId === session.org.id);
      if (!submission && !draft) throw new Error("Record not found.");
      const ids = [...collectFileIds(submission?.answers || draft?.answers)];
      db.submissions = db.submissions.filter((item) => item.id !== id);
      db.drafts = db.drafts.filter((item) => item.token !== id);
      db.uploads = db.uploads.filter((item) => !ids.includes(item.id));
      audit(db, session.org.id, session.user.id, "submission.delete", id);
      return ids;
    });
    await Promise.all(fileIds.map((fileId) => deleteUpload(fileId)));
    return ok();
  } catch (error) {
    return fail(error);
  }
}
