import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { filesDir } from "./db";

const MAX_BYTES = 10 * 1024 * 1024;

const MIME: Record<string, (buffer: Buffer) => boolean> = {
  "image/jpeg": (buffer) => buffer.length > 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff,
  "image/png": (buffer) => buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  "image/webp": (buffer) => buffer.subarray(0, 4).toString() === "RIFF" && buffer.subarray(8, 12).toString() === "WEBP",
  "image/gif": (buffer) => buffer.subarray(0, 6).toString() === "GIF87a" || buffer.subarray(0, 6).toString() === "GIF89a",
  "application/pdf": (buffer) => buffer.subarray(0, 5).toString() === "%PDF-",
  "image/heic": (buffer) => buffer.subarray(4, 12).toString().includes("ftyp"),
  "image/heif": (buffer) => buffer.subarray(4, 12).toString().includes("ftyp"),
};

export function sniff(buffer: Buffer, declared: string) {
  const matched = Object.entries(MIME).find(([, test]) => test(buffer));
  if (!matched) return null;
  if (declared && declared !== matched[0] && !(declared === "image/jpg" && matched[0] === "image/jpeg")) return null;
  return matched[0];
}

export async function saveUpload(id: string, buffer: Buffer) {
  if (buffer.length < 32 || buffer.length > MAX_BYTES) throw new Error("File is empty or larger than 10 MB.");
  const dir = filesDir();
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, id), buffer);
}

export async function readUpload(id: string) {
  if (!/^upl_[a-f0-9]+$/.test(id)) throw new Error("Unknown file.");
  return readFile(path.join(filesDir(), id));
}

export async function deleteUpload(id: string) {
  if (!/^upl_[a-f0-9]+$/.test(id)) return;
  await unlink(path.join(filesDir(), id)).catch(() => undefined);
}
