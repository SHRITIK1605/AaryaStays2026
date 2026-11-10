import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { createPresignedPost } from "@aws-sdk/s3-presigned-post";
import { adminPassword } from "./auth";
import { getWebcheckinS3, webcheckinBucket } from "./s3";

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const PLAN_TTL_MS = 15 * 60 * 1000;

const SLOTS = new Set([
  "aadhaar-front-0",
  "aadhaar-front-1",
  "aadhaar-front-2",
  "aadhaar-front-3",
  "aadhaar-front-4",
  "aadhaar-back-0",
  "aadhaar-back-1",
  "aadhaar-back-2",
  "aadhaar-back-3",
  "aadhaar-back-4",
  "live-photo",
  "signature",
  "couple-1",
  "couple-2",
  "couple-3",
]);

export type UploadRequestFile = {
  slot: string;
  name: string;
  contentType: string;
};

export type UploadPlanFile = {
  slot: string;
  name: string;
  contentType: string;
  incomingKey: string;
  key: string;
};

export type UploadPlan = {
  id: string;
  exp: number;
  files: UploadPlanFile[];
};

export type PreparedUpload = {
  slot: string;
  url: string;
  fields: Record<string, string>;
};

function contentTypeOf(value: string) {
  if (value === "image/jpg") return "image/jpeg";
  if (value === "image/jpeg" || value === "image/png" || value === "image/webp") return value;
  return "";
}

function extensionFor(contentType: string) {
  if (contentType === "image/png") return "png";
  if (contentType === "image/webp") return "webp";
  return "jpg";
}

function sign(body: string) {
  const password = adminPassword();
  if (!password) throw new Error("CHECKIN_ADMIN_PASSWORD is not set.");
  return createHmac("sha256", password).update(body).digest("base64url");
}

export function sealUploadPlan(plan: UploadPlan) {
  const body = JSON.stringify(plan);
  return { plan: body, sig: sign(body) };
}

export function openUploadPlan(plan: string, sig: string): UploadPlan {
  const expected = sign(plan);
  const left = Buffer.from(sig);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !timingSafeEqual(left, right)) {
    throw new Error("This upload session is not valid.");
  }
  const parsed = JSON.parse(plan) as UploadPlan;
  if (!parsed?.id || !Array.isArray(parsed.files) || parsed.exp < Date.now()) {
    throw new Error("This upload session has expired. Submit the form again.");
  }
  return parsed;
}

export async function prepareUploads(files: UploadRequestFile[]) {
  if (!files.length || files.length > 16) throw new Error("Choose the required photos.");
  const id = randomUUID();
  const planFiles: UploadPlanFile[] = [];
  const uploads: PreparedUpload[] = [];
  const seen = new Set<string>();

  for (const file of files) {
    if (!SLOTS.has(file.slot) || seen.has(file.slot)) throw new Error("A photo slot is not valid.");
    seen.add(file.slot);
    const contentType = contentTypeOf(file.contentType);
    if (!contentType) throw new Error("Photos must be JPEG, PNG, or WebP.");
    const ext = extensionFor(contentType);
    const name = (file.name || file.slot).replace(/[^\w.\- ]+/g, "").slice(0, 80) || file.slot;
    const incomingKey = `incoming/${id}/${file.slot}.${ext}`;
    const key = `media/${id}/${file.slot}.${ext}`;
    const { url, fields } = await createPresignedPost(getWebcheckinS3(), {
      Bucket: webcheckinBucket(),
      Key: incomingKey,
      Expires: Math.floor(PLAN_TTL_MS / 1000),
      Conditions: [
        ["content-length-range", 32, MAX_IMAGE_BYTES],
        ["eq", "$Content-Type", contentType],
        ["eq", "$x-amz-server-side-encryption", "AES256"],
      ],
      Fields: {
        "Content-Type": contentType,
        "x-amz-server-side-encryption": "AES256",
        success_action_status: "204",
      },
    });
    planFiles.push({ slot: file.slot, name, contentType, incomingKey, key });
    uploads.push({ slot: file.slot, url, fields });
  }

  const sealed = sealUploadPlan({ id, exp: Date.now() + PLAN_TTL_MS, files: planFiles });
  return { ...sealed, uploads };
}
