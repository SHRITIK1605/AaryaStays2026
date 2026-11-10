import { answerText } from "./logic";
import type { FormSection } from "./types";

export type Presented = { label: string; value: string };

function presentValue(value: unknown): string {
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (Array.isArray(value)) {
    if (value.every((item) => item && typeof item === "object" && "name" in (item as Record<string, unknown>))) {
      return value.map((item) => String((item as { name: string }).name)).join(", ");
    }
    return value.map((item) => presentValue(item)).filter(Boolean).join(", ");
  }
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    if ("primary" in record) return "Guest records";
    if (typeof record.name === "string" && typeof record.id === "string") return record.name;
    return answerText(value);
  }
  return value == null ? "" : String(value);
}

export function presentAnswers(sections: FormSection[], answers: Record<string, unknown>, prefix = ""): Presented[] {
  const rows: Presented[] = [];
  sections.forEach((section) => {
    section.fields.forEach((field) => {
      if (["heading", "description", "info", "image", "video", "divider"].includes(field.type)) return;
      const value = answers[field.id];
      if (field.type === "guests" && value && typeof value === "object") {
        const guest = value as { primary?: Record<string, unknown>; additional?: Record<string, unknown>[] };
        rows.push(...presentAnswers([{ ...section, title: "", fields: field.primaryFields }], guest.primary || {}, `${prefix}${field.label} · Primary · `));
        (guest.additional || []).forEach((item, index) => {
          rows.push(...presentAnswers([{ ...section, title: "", fields: field.additionalFields }], item, `${prefix}${field.label} · Guest ${index + 2} · `));
        });
        return;
      }
      rows.push({ label: `${prefix}${field.label}`, value: presentValue(value) });
    });
  });
  return rows;
}
