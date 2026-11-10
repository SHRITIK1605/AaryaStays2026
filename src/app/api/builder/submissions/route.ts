import { readSession } from "@/lib/builder/auth";
import { audit, readOnly, updateDb } from "@/lib/builder/db";
import { csvCell } from "@/lib/builder/export-doc";
import { fail } from "@/lib/builder/http";
import { presentAnswers } from "@/lib/builder/present";
import { submissionRows, type SubmissionRow } from "@/lib/builder/rows";
import { formVersion } from "@/lib/builder/db";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

function matches(row: SubmissionRow, url: URL) {
  const q = (url.searchParams.get("q") || "").trim().toLowerCase();
  const status = url.searchParams.get("status") || "";
  const propertyId = url.searchParams.get("propertyId") || "";
  const from = url.searchParams.get("from") || "";
  const to = url.searchParams.get("to") || "";
  const on = url.searchParams.get("on") || "";
  if (status && row.status !== status) return false;
  if (propertyId && row.propertyId !== propertyId) return false;
  if (on && row.checkIn !== on) return false;
  if (from && (!row.checkIn || row.checkIn < from)) return false;
  if (to && (!row.checkIn || row.checkIn > to)) return false;
  if (!q) return true;
  return [row.guestName, row.bookingId, row.propertyName, row.email, row.formTitle].join(" ").toLowerCase().includes(q);
}

export async function GET(request: Request) {
  const session = await readSession();
  if (!session) return fail("Sign in required.", 401);
  const url = new URL(request.url);
  const page = Math.max(1, Number(url.searchParams.get("page") || "1") || 1);
  const pageSize = Math.min(50, Math.max(1, Number(url.searchParams.get("pageSize") || "8") || 8));
  const packed = await readOnly((db) => {
    const { rows, stats } = submissionRows(db, session.org.id);
    const filtered = rows.filter((row) => matches(row, url));
    return { rows: filtered, stats };
  });

  if (url.searchParams.get("view") === "analytics") {
    const days = Array.from({ length: 14 }, (_item, index) => {
      const date = new Date();
      date.setDate(date.getDate() - (13 - index));
      return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
    });
    const byDay = days.map((day) => ({ day, count: packed.rows.filter((row) => row.kind === "submission" && row.createdAt.slice(0, 10) === day).length }));
    const byPropertyMap = new Map<string, number>();
    packed.rows.forEach((row) => {
      if (row.kind !== "submission") return;
      byPropertyMap.set(row.propertyName, (byPropertyMap.get(row.propertyName) || 0) + 1);
    });
    return NextResponse.json({ ok: true, stats: packed.stats, byDay, byProperty: [...byPropertyMap.entries()].map(([name, count]) => ({ name, count })) });
  }

  if (url.searchParams.get("format") === "csv") {
    await updateDb((db) => audit(db, session.org.id, session.user.id, "submission.export", `csv:${packed.rows.length}`));
    const lines = [["Guest name", "Booking ID", "Property", "Form", "Check-in", "Check-out", "Guests", "Email", "Submitted", "Status", "Details"].map(csvCell).join(",")];
    const detailDb = await readOnly((db) => ({ submissions: db.submissions, forms: db.forms }));
    packed.rows.forEach((row) => {
      let details = "";
      if (row.kind === "submission") {
        const submission = detailDb.submissions.find((item) => item.id === row.id);
        const form = detailDb.forms.find((item) => item.id === row.formId);
        const version = form && submission ? formVersion(form, submission.version) : null;
        if (version && submission) details = presentAnswers(version.sections, submission.answers).map((item) => `${item.label}: ${item.value}`).join(" | ");
      }
      lines.push([row.guestName, row.bookingId, row.propertyName, row.formTitle, row.checkIn, row.checkOut, row.guestCount, row.email, row.createdAt, row.status, details].map(csvCell).join(","));
    });
    return new NextResponse(lines.join("\n"), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="guest-checkins.csv"',
      },
    });
  }

  const start = (page - 1) * pageSize;
  return NextResponse.json({
    ok: true,
    stats: packed.stats,
    page,
    pageSize,
    total: packed.rows.length,
    rows: packed.rows.slice(start, start + pageSize),
  });
}
