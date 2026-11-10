import { DISPLAY_TYPES } from "./catalog";
import { fieldRequired, fieldVisibility, sectionVisibility } from "./logic";
import type { AddressAnswer, FileAnswer, FormField, FormSection, GuestAnswer, LogicRule } from "./types";

export type Issue = { path: string; message: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function filesOf(value: unknown): FileAnswer[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is FileAnswer => !!item && typeof item === "object" && typeof (item as FileAnswer).id === "string");
}

function asGuest(value: unknown): GuestAnswer {
  if (!value || typeof value !== "object") return { primary: {}, additional: [] };
  const record = value as GuestAnswer;
  return { primary: record.primary || {}, additional: Array.isArray(record.additional) ? record.additional : [] };
}

function asAddress(value: unknown): AddressAnswer {
  const record = (value || {}) as Partial<AddressAnswer>;
  return {
    line1: record.line1 || "",
    line2: record.line2 || "",
    city: record.city || "",
    region: record.region || "",
    postal: record.postal || "",
    country: record.country || "",
  };
}

function message(field: FormField, fallback: string) {
  return field.errorMessage.trim() || fallback;
}

function checkText(field: FormField, raw: unknown, required: boolean, path: string, issues: Issue[]) {
  const text = typeof raw === "string" ? raw.trim() : raw == null ? "" : String(raw);
  if (!text) {
    if (required) issues.push({ path, message: message(field, `${field.label} is required.`) });
    return;
  }
  if (field.minLength != null && text.length < field.minLength) issues.push({ path, message: message(field, `${field.label} must be at least ${field.minLength} characters.`) });
  if (field.maxLength != null && text.length > field.maxLength) issues.push({ path, message: message(field, `${field.label} must be at most ${field.maxLength} characters.`) });
  if (field.pattern) {
    try {
      const regex = new RegExp(field.pattern);
      if (!regex.test(text)) issues.push({ path, message: message(field, `${field.label} is not in the expected format.`) });
    } catch {
      issues.push({ path, message: "The validation pattern for this field is invalid." });
    }
  }
  if (field.type === "email" && !EMAIL.test(text)) issues.push({ path, message: message(field, "Enter a valid email address.") });
  if (field.type === "phone") {
    const digits = text.replace(/\D/g, "");
    if (digits.length < 6 || digits.length > 15) issues.push({ path, message: message(field, "Enter a valid phone number.") });
  }
  if (field.type === "url") {
    try {
      const url = new URL(text);
      if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error("protocol");
    } catch {
      issues.push({ path, message: message(field, "Enter a valid URL.") });
    }
  }
}

function checkChoice(field: FormField, raw: unknown, required: boolean, path: string, issues: Issue[]) {
  const values = field.type === "checkboxes" ? (Array.isArray(raw) ? raw.map(String) : []) : typeof raw === "string" && raw ? [raw] : [];
  const allowed = new Set(field.options.map((item) => item.value));
  if (values.some((value) => !allowed.has(value))) issues.push({ path, message: message(field, "Choose a listed option.") });
  if (required && values.length === 0) issues.push({ path, message: message(field, `${field.label} is required.`) });
  if (field.type === "checkboxes") {
    if (field.minSelections != null && values.length < field.minSelections) issues.push({ path, message: message(field, `Select at least ${field.minSelections}.`) });
    if (field.maxSelections != null && values.length > field.maxSelections) issues.push({ path, message: message(field, `Select at most ${field.maxSelections}.`) });
  }
}

function checkDate(field: FormField, raw: unknown, required: boolean, path: string, issues: Issue[]) {
  const text = typeof raw === "string" ? raw : "";
  if (!text) {
    if (required) issues.push({ path, message: message(field, `${field.label} is required.`) });
    return;
  }
  const date = field.type === "time" ? text : text.slice(0, 10);
  if (field.type === "time" && !/^\d{2}:\d{2}$/.test(text)) issues.push({ path, message: message(field, "Enter a valid time.") });
  if (field.type !== "time" && Number.isNaN(new Date(text).getTime())) issues.push({ path, message: message(field, "Enter a valid date.") });
  if (field.minDate && date < field.minDate) issues.push({ path, message: message(field, `${field.label} is too early.`) });
  if (field.maxDate && date > field.maxDate) issues.push({ path, message: message(field, `${field.label} is too late.`) });
  const today = new Date().toISOString().slice(0, 10);
  if (field.disablePast && date < today) issues.push({ path, message: message(field, "Past dates are not allowed.") });
  if (field.disableFuture && date > today) issues.push({ path, message: message(field, "Future dates are not allowed.") });
}

function checkFiles(field: FormField, raw: unknown, required: boolean, path: string, issues: Issue[]) {
  const files = filesOf(raw);
  if (required && files.length === 0) issues.push({ path, message: message(field, `${field.label} is required.`) });
  const limit = field.type === "signature" ? 1 : field.maxFiles || 1;
  if (files.length > limit) issues.push({ path, message: message(field, `You can add up to ${limit} file${limit === 1 ? "" : "s"}.`) });
  const maxBytes = Math.max(1, field.maxFileSizeMb || 8) * 1024 * 1024;
  files.forEach((file) => {
    if (file.size > maxBytes) issues.push({ path, message: message(field, `${file.name} is larger than ${field.maxFileSizeMb} MB.`) });
    if (field.accept.length && file.contentType && !field.accept.includes(file.contentType)) {
      issues.push({ path, message: message(field, `${file.name} is not an accepted file type.`) });
    }
  });
}

export function validateField(field: FormField, raw: unknown, required: boolean, path: string) {
  const issues: Issue[] = [];
  if (DISPLAY_TYPES.has(field.type) || field.type === "calculated") return issues;
  if (field.type === "number") {
    const text = raw == null ? "" : String(raw).trim();
    if (!text) {
      if (required) issues.push({ path, message: message(field, `${field.label} is required.`) });
      return issues;
    }
    const value = Number(text);
    if (!Number.isFinite(value)) issues.push({ path, message: message(field, "Enter a number.") });
    if (field.minLength != null && value < field.minLength) issues.push({ path, message: message(field, `${field.label} must be at least ${field.minLength}.`) });
    if (field.maxLength != null && value > field.maxLength) issues.push({ path, message: message(field, `${field.label} must be at most ${field.maxLength}.`) });
    return issues;
  }
  if (field.type === "dropdown" || field.type === "multiple_choice" || field.type === "nationality" || field.type === "room" || field.type === "checkboxes") {
    checkChoice(field, raw, required, path, issues);
    return issues;
  }
  if (field.type === "date" || field.type === "time" || field.type === "datetime") {
    checkDate(field, raw, required, path, issues);
    return issues;
  }
  if (field.type === "document" || field.type === "camera" || field.type === "signature") {
    checkFiles(field, field.type === "signature" && raw && !Array.isArray(raw) ? [raw] : raw, required, path, issues);
    return issues;
  }
  if (field.type === "terms" || field.type === "consent") {
    if (required && raw !== true) issues.push({ path, message: message(field, `${field.label} must be accepted.`) });
    return issues;
  }
  if (field.type === "address") {
    const address = asAddress(raw);
    if (required && !address.line1.trim()) issues.push({ path, message: message(field, "Address line 1 is required.") });
    if (required && !address.city.trim()) issues.push({ path: `${path}.city`, message: "City is required." });
    if (required && !address.country.trim()) issues.push({ path: `${path}.country`, message: "Country is required." });
    return issues;
  }
  if (field.type === "guests") {
    const guest = asGuest(raw);
    const total = 1 + guest.additional.length;
    if (total < field.minItems) issues.push({ path, message: `Add at least ${field.minItems} guest${field.minItems === 1 ? "" : "s"}.` });
    if (total > field.maxItems) issues.push({ path, message: `You can add up to ${field.maxItems} guests.` });
    issues.push(...validateFields(field.primaryFields, [], guest.primary, `${path}.primary`));
    guest.additional.forEach((item, index) => issues.push(...validateFields(field.additionalFields, [], item, `${path}.additional.${index}`)));
    return issues;
  }
  checkText(field, raw, required, path, issues);
  return issues;
}

export function validateFields(fields: FormField[], rules: LogicRule[], answers: Record<string, unknown>, prefix = "") {
  const issues: Issue[] = [];
  fields.forEach((field) => {
    if (!fieldVisibility(field, rules, answers)) return;
    const required = fieldRequired(field, rules, answers);
    const path = prefix ? `${prefix}.${field.id}` : field.id;
    issues.push(...validateField(field, answers[field.id], required, path));
  });
  return issues;
}

export function validateForm(sections: FormSection[], rules: LogicRule[], answers: Record<string, unknown>, sectionIds?: string[]) {
  const issues: Issue[] = [];
  sections.forEach((section) => {
    if (sectionIds && !sectionIds.includes(section.id)) return;
    if (!sectionVisibility(section, rules, answers)) return;
    issues.push(...validateFields(section.fields, rules, answers));
  });
  return issues;
}

export function collectFileIds(value: unknown, into = new Set<string>()) {
  if (!value || typeof value !== "object") return into;
  if (Array.isArray(value)) {
    value.forEach((item) => collectFileIds(item, into));
    return into;
  }
  const record = value as Record<string, unknown>;
  if (typeof record.id === "string" && typeof record.name === "string" && typeof record.contentType === "string") into.add(record.id);
  Object.values(record).forEach((item) => collectFileIds(item, into));
  return into;
}

export function summarize(sections: FormSection[], answers: Record<string, unknown>) {
  const fields = sections.flatMap((section) => section.fields);
  const read = (role: FormField["role"]) => {
    const field = fields.find((item) => item.role === role);
    if (!field) return "";
    const value = answers[field.id];
    if (role === "guest_count" && field.type === "guests" && value && typeof value === "object") {
      const guest = asGuest(value);
      return String(1 + guest.additional.length);
    }
    return typeof value === "string" || typeof value === "number" ? String(value) : "";
  };
  const guestField = fields.find((field) => field.type === "guests");
  const guestCountFromRepeater = guestField && answers[guestField.id] ? 1 + asGuest(answers[guestField.id]).additional.length : 0;
  const named = read("guest_name");
  const nestedName = guestField ? String(asGuest(answers[guestField.id]).primary[guestField.primaryFields.find((field) => field.role === "guest_name")?.id || ""] || "") : "";
  return {
    guestName: named || nestedName,
    bookingId: read("booking_id"),
    checkIn: read("check_in"),
    checkOut: read("check_out"),
    guestCount: Number(read("guest_count")) || guestCountFromRepeater || 1,
    email: read("email"),
  };
}
