import type { CheckInPayload } from "@/lib/check-in/payload";
import { copyWebcheckinObject, deleteWebcheckinObjects, getWebcheckinObject, headWebcheckinObject, listRecordKeys, putWebcheckinObject } from "./s3";
import { matchesFilters, toCheckInView } from "./query";
import type { UploadPlan, UploadPlanFile } from "./uploads";
import { openUploadPlan } from "./uploads";
import type { CheckInFilters, StoredCheckIn, StoredFile } from "./types";
import { PAGE_SIZE } from "./types";

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

export class CheckInInputError extends Error {}

export type FinalCheckIn = Omit<CheckInPayload, "aadhaarFront" | "aadhaarBack" | "livePhoto" | "signaturePng" | "couplePics"> & {
  plan: string;
  sig: string;
};

function requireText(value: unknown, label: string, max = 80) {
  if (typeof value !== "string" || !value.trim()) throw new CheckInInputError(`${label} is required.`);
  if (value.trim().length > max) throw new CheckInInputError(`${label} is too long.`);
  return value.trim();
}

function requireDate(value: unknown, label: string) {
  const date = requireText(value, label, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new CheckInInputError(`${label} is not a valid date.`);
  return date;
}

function requirePhone(phone: CheckInPayload["contact"] | undefined, label: string) {
  const iso = requireText(phone?.iso, `${label} country`, 4);
  const dialCode = requireText(phone?.dialCode, `${label} code`, 8);
  const number = requireText(phone?.number, label, 20);
  const digits = number.replace(/\D/g, "");
  if (digits.length < 6 || digits.length > 15) throw new CheckInInputError(`${label} looks incomplete.`);
  return { iso, dialCode, number };
}

function filesFor(plan: UploadPlan, prefix: string) {
  return plan.files.filter((file) => file.slot.startsWith(prefix)).sort((left, right) => left.slot.localeCompare(right.slot));
}

function one(plan: UploadPlan, slot: string, label: string) {
  const file = plan.files.find((item) => item.slot === slot);
  if (!file) throw new CheckInInputError(`${label} is missing.`);
  return file;
}

async function keepUploaded(file: UploadPlanFile): Promise<StoredFile> {
  const id = file.key.split("/")[1];
  if (!file.key.startsWith(`media/${id}/`) || !file.incomingKey.startsWith(`incoming/${id}/`)) {
    throw new CheckInInputError("A photo did not match this submission.");
  }
  let head;
  try {
    head = await headWebcheckinObject(file.incomingKey);
  } catch {
    throw new CheckInInputError(`${file.name} did not finish uploading.`);
  }
  const size = head.ContentLength || 0;
  if (size < 32 || size > MAX_IMAGE_BYTES) throw new CheckInInputError(`${file.name} is too large.`);
  if (head.ContentType && head.ContentType !== file.contentType) throw new CheckInInputError(`${file.name} is not an accepted image.`);
  await copyWebcheckinObject(file.incomingKey, file.key);
  return { key: file.key, name: file.name, contentType: file.contentType };
}

export async function saveCheckIn(payload: FinalCheckIn) {
  const firstName = requireText(payload.firstName, "First name");
  const lastName = requireText(payload.lastName, "Last name");
  const gender = requireText(payload.gender, "Gender", 40);
  const purposeOfStay = requireText(payload.purposeOfStay, "Purpose of stay", 80);
  const ageGroup = requireText(payload.ageGroup, "Age group", 40);
  const nationality = requireText(payload.nationality, "Nationality", 60);
  const arrivalDate = requireDate(payload.arrivalDate, "Arrival date");
  const departureDate = requireDate(payload.departureDate, "Departure date");
  if (departureDate < arrivalDate) throw new CheckInInputError("Departure cannot be before arrival.");
  const contact = requirePhone(payload.contact, "Contact number");
  const whatsapp = requirePhone(payload.whatsapp, "WhatsApp number");
  if (payload.houseRulesAccepted !== true) throw new CheckInInputError("House rules must be accepted.");

  let plan: UploadPlan;
  try {
    plan = openUploadPlan(payload.plan, payload.sig);
  } catch (error) {
    throw new CheckInInputError(error instanceof Error ? error.message : "This upload session is not valid.");
  }
  const id = plan.id;
  const front = filesFor(plan, "aadhaar-front-");
  const back = filesFor(plan, "aadhaar-back-");
  if (!front.length || front.length > 5) throw new CheckInInputError("Add the front of the Aadhaar card.");
  if (!back.length || back.length > 5) throw new CheckInInputError("Add the back of the Aadhaar card.");
  const live = one(plan, "live-photo", "Live photo");
  const signatureFile = one(plan, "signature", "Signature");
  if (purposeOfStay === "Couple") {
    one(plan, "couple-1", "Couple pic 1");
    one(plan, "couple-2", "Couple pic 2");
    one(plan, "couple-3", "Couple pic 3");
  }

  const copied: string[] = [];
  const incoming = plan.files.map((file) => file.incomingKey);
  try {
    const aadhaarFront: StoredFile[] = [];
    for (const file of front) {
      aadhaarFront.push(await keepUploaded(file));
      copied.push(file.key);
    }
    const aadhaarBack: StoredFile[] = [];
    for (const file of back) {
      aadhaarBack.push(await keepUploaded(file));
      copied.push(file.key);
    }
    const livePhoto = await keepUploaded(live);
    copied.push(livePhoto.key);
    const signature = await keepUploaded(signatureFile);
    copied.push(signature.key);

    let couplePics: StoredCheckIn["couplePics"] = null;
    if (purposeOfStay === "Couple") {
      const pic1 = await keepUploaded(one(plan, "couple-1", "Couple pic 1"));
      const pic2 = await keepUploaded(one(plan, "couple-2", "Couple pic 2"));
      const pic3 = await keepUploaded(one(plan, "couple-3", "Couple pic 3"));
      copied.push(pic1.key, pic2.key, pic3.key);
      couplePics = { pic1, pic2, pic3 };
    }

    const record: StoredCheckIn = {
      id,
      submittedAt: new Date().toISOString(),
      firstName,
      lastName,
      gender,
      purposeOfStay,
      ageGroup,
      nationality,
      arrivalDate,
      departureDate,
      contactIso: contact.iso,
      contactDialCode: contact.dialCode,
      contactNumber: contact.number,
      whatsappSameAsContact: Boolean(payload.whatsappSameAsContact),
      whatsappIso: whatsapp.iso,
      whatsappDialCode: whatsapp.dialCode,
      whatsappNumber: whatsapp.number,
      houseRulesAccepted: true,
      aadhaarFront,
      aadhaarBack,
      livePhoto,
      signature,
      couplePics,
    };
    await putWebcheckinObject(`records/${id}.json`, JSON.stringify(record), "application/json");
    await deleteWebcheckinObjects(incoming).catch(() => undefined);
    return { id };
  } catch (error) {
    await deleteWebcheckinObjects([...copied, ...incoming]).catch(() => undefined);
    throw error;
  }
}

async function readRecord(key: string): Promise<StoredCheckIn | null> {
  const object = await getWebcheckinObject(key);
  const text = await object.Body?.transformToString();
  if (!text) return null;
  const parsed = JSON.parse(text) as StoredCheckIn;
  if (!parsed?.id || !parsed.submittedAt) return null;
  return parsed;
}

export async function loadCheckIns() {
  const keys = await listRecordKeys();
  const records: StoredCheckIn[] = [];
  for (let index = 0; index < keys.length; index += 8) {
    const chunk = keys.slice(index, index + 8);
    const loaded = await Promise.all(chunk.map((key) => readRecord(key)));
    for (const record of loaded) {
      if (record) records.push(record);
    }
  }
  records.sort((left, right) => right.submittedAt.localeCompare(left.submittedAt));
  return records;
}

export async function queryCheckIns(filters: CheckInFilters, page: number) {
  const matches = (await loadCheckIns()).filter((record) => matchesFilters(record, filters));
  const safePage = Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
  const start = (safePage - 1) * PAGE_SIZE;
  const slice = matches.slice(start, start + PAGE_SIZE);
  return {
    page: safePage,
    pageSize: PAGE_SIZE,
    total: matches.length,
    records: slice.map(toCheckInView),
  };
}

export async function queryCheckInsForExport(filters: CheckInFilters) {
  return (await loadCheckIns()).filter((record) => matchesFilters(record, filters));
}

const MEDIA_KEY = /^media\/[0-9a-f-]{36}\/[a-z0-9][a-z0-9-]{0,40}\.(jpg|png|webp)$/i;

export function isMediaKey(key: string) {
  return MEDIA_KEY.test(key);
}

export async function readMedia(key: string) {
  const object = await getWebcheckinObject(key);
  const bytes = await object.Body?.transformToByteArray();
  if (!bytes) throw new Error("That file is empty.");
  return { bytes, contentType: object.ContentType || "application/octet-stream" };
}
