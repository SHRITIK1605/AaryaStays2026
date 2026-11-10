import { prepareUploads, type UploadRequestFile } from "@/lib/webcheckin/uploads";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let files: UploadRequestFile[];
  try {
    const body = (await request.json()) as { files?: UploadRequestFile[] };
    files = body.files || [];
  } catch {
    return Response.json({ ok: false, error: "Could not start the upload." }, { status: 400 });
  }

  try {
    const prepared = await prepareUploads(files);
    return Response.json({ ok: true, ...prepared });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not start the upload.";
    const missingAccess = message.includes("CHECKIN_ADMIN_PASSWORD") || message.toLowerCase().includes("credential");
    console.error("webcheckin upload prepare failed", error instanceof Error ? error.name : "Error");
    return Response.json(
      { ok: false, error: missingAccess ? "Check-in storage is not configured yet." : message },
      { status: missingAccess ? 503 : 400 },
    );
  }
}
