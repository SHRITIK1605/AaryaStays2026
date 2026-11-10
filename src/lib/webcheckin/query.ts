import type { CheckInFilters, CheckInView, StoredCheckIn, StoredFile } from "./types";
import { EMPTY_FILTERS } from "./types";

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export function kolkataDate(iso: string) {
  const time = new Date(iso).getTime();
  if (Number.isNaN(time)) return "";
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date(time));
}

export function kolkataStamp(iso: string) {
  const time = new Date(iso).getTime();
  if (Number.isNaN(time)) return iso;
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date(time));
}

function inDateRange(value: string, from: string, to: string) {
  if (from && value < from) return false;
  if (to && value > to) return false;
  return true;
}

export function filtersFromSearchParams(params: URLSearchParams): CheckInFilters {
  return {
    ...EMPTY_FILTERS,
    search: params.get("search") || "",
    gender: params.get("gender") || "",
    purposeOfStay: params.get("purposeOfStay") || "",
    ageGroup: params.get("ageGroup") || "",
    nationality: params.get("nationality") || "",
    arrivalFrom: dateOrBlank(params.get("arrivalFrom")),
    departureTo: dateOrBlank(params.get("departureTo")),
  };
}

function dateOrBlank(value: string | null) {
  return value && DATE.test(value) ? value : "";
}

function matchesSearch(record: StoredCheckIn, query: string) {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  const text = [
    record.firstName,
    record.lastName,
    `${record.firstName} ${record.lastName}`,
    record.gender,
    record.purposeOfStay,
    record.ageGroup,
    record.nationality,
    record.arrivalDate,
    record.departureDate,
    kolkataDate(record.submittedAt),
    kolkataStamp(record.submittedAt),
    record.contactDialCode,
    record.contactNumber,
    `${record.contactDialCode} ${record.contactNumber}`,
    record.whatsappDialCode,
    record.whatsappNumber,
    `${record.whatsappDialCode} ${record.whatsappNumber}`,
  ]
    .join(" ")
    .toLowerCase();
  if (text.includes(needle)) return true;
  const digits = query.replace(/\D/g, "");
  return Boolean(digits) && text.replace(/\D/g, "").includes(digits);
}

export function matchesFilters(record: StoredCheckIn, filters: CheckInFilters) {
  if (!matchesSearch(record, filters.search)) return false;
  if (filters.gender && record.gender !== filters.gender) return false;
  if (filters.purposeOfStay && record.purposeOfStay !== filters.purposeOfStay) return false;
  if (filters.ageGroup && record.ageGroup !== filters.ageGroup) return false;
  if (filters.nationality && record.nationality !== filters.nationality) return false;
  if (!inDateRange(record.arrivalDate, filters.arrivalFrom, "")) return false;
  if (!inDateRange(record.departureDate, "", filters.departureTo)) return false;
  return true;
}

function viewFile(file: StoredFile | null) {
  if (!file) return null;
  return { name: file.name, url: `/api/webcheckin/media?key=${encodeURIComponent(file.key)}` };
}

export function toCheckInView(record: StoredCheckIn): CheckInView {
  return {
    id: record.id,
    submittedAt: record.submittedAt,
    submittedDate: kolkataStamp(record.submittedAt),
    firstName: record.firstName,
    lastName: record.lastName,
    gender: record.gender,
    purposeOfStay: record.purposeOfStay,
    ageGroup: record.ageGroup,
    nationality: record.nationality,
    arrivalDate: record.arrivalDate,
    departureDate: record.departureDate,
    contactIso: record.contactIso,
    contactDialCode: record.contactDialCode,
    contactNumber: record.contactNumber,
    contactDisplay: `${record.contactDialCode} ${record.contactNumber}`.trim(),
    whatsappSameAsContact: record.whatsappSameAsContact,
    whatsappIso: record.whatsappIso,
    whatsappDialCode: record.whatsappDialCode,
    whatsappNumber: record.whatsappNumber,
    whatsappDisplay: `${record.whatsappDialCode} ${record.whatsappNumber}`.trim(),
    houseRulesAccepted: record.houseRulesAccepted,
    aadhaarFront: record.aadhaarFront.map((file) => viewFile(file)!),
    aadhaarBack: record.aadhaarBack.map((file) => viewFile(file)!),
    livePhoto: viewFile(record.livePhoto),
    signature: viewFile(record.signature),
    couplePics: record.couplePics
      ? {
          pic1: viewFile(record.couplePics.pic1),
          pic2: viewFile(record.couplePics.pic2),
          pic3: viewFile(record.couplePics.pic3),
        }
      : null,
  };
}

export function phoneLabel(dialCode: string, number: string) {
  return `${dialCode} ${number}`.trim();
}
