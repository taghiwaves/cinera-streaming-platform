import { NextResponse } from "next/server";
import { listManagedTitles } from "@/lib/server/catalog";

export const runtime = "nodejs";

export async function GET() {
  try {
    return NextResponse.json(await listManagedTitles(), { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Catalog service is unavailable" }, { status: 503 });
  }
}
