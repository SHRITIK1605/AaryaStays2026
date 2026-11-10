import { readSession } from "@/lib/builder/auth";
import { updateDb } from "@/lib/builder/db";
import { uid } from "@/lib/builder/factory";
import { saveUpload, sniff } from "@/lib/builder/files";
import { fail, ok } from "@/lib/builder/http";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const session = await readSession();
  const formData = await request.formData().catch(() => null);
  const file = formData?.get("file");
  const formId = String(formData?.get("formId") || "");
  const token = String(formData?.get("token") || "");
  const isPublic = formData?.get("public") === "true";
  if (!(file instanceof File)) return fail("Choose a file.");
  if (!formId) return fail("Missing form.");
  if (!session && !/^gst_[a-zA-Z0-9_-]{8,80}$/.test(token)) return fail("Missing upload session.");
  const buffer = Buffer.from(await file.arrayBuffer());
  const contentType = sniff(buffer, file.type || "");
  if (!contentType) return fail("Upload a JPG, PNG, WEBP, GIF, HEIC, or PDF.");
  try {
    const saved = await updateDb(async (db) => {
      const form = db.forms.find((item) => item.id === formId);
      if (!form) throw new Error("Form not found.");
      if (session && session.user.orgId !== form.orgId) throw new Error("Form not found.");
      if (!session && form.status !== "published") throw new Error("This form is not accepting files.");
      if (!session && db.uploads.filter((item) => item.ownerToken === token).length >= 40) throw new Error("Too many files for this check-in.");
      if (isPublic && !session) throw new Error("Public files require a host session.");
      const id = uid("upl");
      await saveUpload(id, buffer);
      const meta = {
        id,
        orgId: form.orgId,
        formId: form.id,
        name: file.name.slice(0, 180) || "upload",
        contentType,
        size: buffer.length,
        public: Boolean(session && isPublic),
        ownerToken: session ? `host:${session.user.id}` : token,
        createdAt: new Date().toISOString(),
      };
      db.uploads.unshift(meta);
      return meta;
    });
    return ok({ file: { id: saved.id, name: saved.name, contentType: saved.contentType, size: saved.size } });
  } catch (error) {
    return fail(error);
  }
}
