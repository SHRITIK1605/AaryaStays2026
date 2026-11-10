import { CheckInInputError, saveCheckIn, type FinalCheckIn } from "@/lib/webcheckin/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let payload: FinalCheckIn;
  try {
    payload = (await request.json()) as FinalCheckIn;
  } catch {
    return Response.json({ ok: false, error: "Could not read that submission." }, { status: 400 });
  }

  try {
    const saved = await saveCheckIn(payload);
    return Response.json({ ok: true, id: saved.id });
  } catch (error) {
    if (error instanceof CheckInInputError) {
      return Response.json({ ok: false, error: error.message }, { status: 400 });
    }
    const name = error instanceof Error ? error.name : "Error";
    console.error("webcheckin save failed", name);
    return Response.json({ ok: false, error: "Could not store this check-in. Please try again." }, { status: 500 });
  }
}
