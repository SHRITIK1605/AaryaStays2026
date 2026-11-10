import { formVersion } from "./db";
import { summarize } from "./validate";
import type { Database, GuestDraft, Submission } from "./types";

export type SubmissionRow = {
  id: string;
  kind: "submission" | "draft";
  formId: string;
  formTitle: string;
  propertyId: string;
  propertyName: string;
  guestName: string;
  bookingId: string;
  checkIn: string;
  checkOut: string;
  guestCount: number;
  email: string;
  createdAt: string;
  status: "incomplete" | "pending" | "completed" | "info_requested";
  verification: Submission["verification"] | "draft";
};

export function localDate(timeZone = "Asia/Kolkata") {
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

function statusOf(submission: Submission): SubmissionRow["status"] {
  if (submission.verification === "info_requested") return "info_requested";
  if (submission.verification === "verified") return "completed";
  return "pending";
}

export function submissionRows(db: Database, orgId: string) {
  const properties = new Map(db.properties.filter((item) => item.orgId === orgId).map((item) => [item.id, item.name]));
  const forms = db.forms.filter((item) => item.orgId === orgId);
  const formMap = new Map(forms.map((item) => [item.id, item]));
  const rows: SubmissionRow[] = [];

  db.submissions
    .filter((item) => item.orgId === orgId)
    .forEach((item) => {
      const form = formMap.get(item.formId);
      rows.push({
        id: item.id,
        kind: "submission",
        formId: item.formId,
        formTitle: form?.title || "Form",
        propertyId: item.propertyId,
        propertyName: properties.get(item.propertyId) || "Property",
        guestName: item.guestName,
        bookingId: item.bookingId,
        checkIn: item.checkIn,
        checkOut: item.checkOut,
        guestCount: item.guestCount,
        email: item.email,
        createdAt: item.createdAt,
        status: statusOf(item),
        verification: item.verification,
      });
    });

  db.drafts
    .filter((item) => item.orgId === orgId)
    .forEach((draft) => {
      const form = formMap.get(draft.formId);
      const version = form ? formVersion(form, draft.version) : null;
      const summary = version ? summarize(version.sections, draft.answers) : { guestName: "", bookingId: draft.bookingId, checkIn: "", checkOut: "", guestCount: 1, email: "" };
      rows.push({
        id: draft.token,
        kind: "draft",
        formId: draft.formId,
        formTitle: form?.title || "Form",
        propertyId: form?.propertyId || "",
        propertyName: properties.get(form?.propertyId || "") || "Property",
        guestName: summary.guestName,
        bookingId: draft.bookingId || summary.bookingId,
        checkIn: summary.checkIn,
        checkOut: summary.checkOut,
        guestCount: summary.guestCount,
        email: summary.email,
        createdAt: draft.updatedAt,
        status: "incomplete",
        verification: "draft",
      });
    });

  const today = localDate();
  const submitted = rows.filter((row) => row.kind === "submission");
  return {
    rows: rows.sort((left, right) => right.createdAt.localeCompare(left.createdAt)),
    stats: {
      total: rows.length,
      completed: submitted.filter((row) => row.status === "completed").length,
      incomplete: rows.filter((row) => row.status === "incomplete").length,
      pending: submitted.filter((row) => row.status === "pending" || row.status === "info_requested").length,
      today: submitted.filter((row) => row.checkIn === today).length,
      upcoming: submitted.filter((row) => row.checkIn > today).length,
    },
  };
}

export function draftAnswers(draft: GuestDraft) {
  return draft.answers;
}
