import { isWebcheckinAdmin } from "@/lib/webcheckin/auth";
import { checkInsWorkbook } from "@/lib/webcheckin/excel";
import { filtersFromSearchParams, kolkataDate } from "@/lib/webcheckin/query";
import { queryCheckInsForExport } from "@/lib/webcheckin/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!(await isWebcheckinAdmin())) {
    return Response.json({ ok: false, error: "Sign in to export check-ins." }, { status: 401 });
  }
  const url = new URL(request.url);
  try {
    const records = await queryCheckInsForExport(filtersFromSearchParams(url.searchParams));
    const file = await checkInsWorkbook(records);
    const stamp = kolkataDate(new Date().toISOString());
    return new Response(file, {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="aarya-webcheckin-${stamp}.xlsx"`,
        "Cache-Control": "private, no-store",
        "X-Export-Count": String(records.length),
      },
    });
  } catch (error) {
    const name = error instanceof Error ? error.name : "Error";
    console.error("webcheckin export failed", name);
    return Response.json({ ok: false, error: "Could not build the spreadsheet." }, { status: 500 });
  }
}
