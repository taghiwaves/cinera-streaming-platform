import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { ADMIN_COOKIE, isSameOrigin, isValidAdminSession } from "@/lib/server/admin-auth";
import { createManagedTitle, listManagedTitles, parseTitleInput } from "@/lib/server/catalog";

export const runtime = "nodejs";

function authorized(request: Request) {
  const token = request.headers.get("cookie")?.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${ADMIN_COOKIE}=`))?.slice(ADMIN_COOKIE.length + 1);
  return isValidAdminSession(token);
}

export async function GET(request: Request) {
  if (!authorized(request)) return NextResponse.json({ error: "Anmeldung erforderlich." }, { status: 401 });
  try { return NextResponse.json(await listManagedTitles(), { headers: { "Cache-Control": "no-store" } }); }
  catch { return NextResponse.json({ error: "Katalog konnte nicht geladen werden." }, { status: 503 }); }
}

export async function POST(request: Request) {
  if (!authorized(request)) return NextResponse.json({ error: "Anmeldung erforderlich." }, { status: 401 });
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Ungültige Anfrage." }, { status: 403 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Ungültige Eingabe." }, { status: 400 }); }
  const data = parseTitleInput(body);
  if (!data) return NextResponse.json({ error: "Bitte alle Pflichtfelder mit gültigen Werten ausfüllen." }, { status: 400 });
  const id = randomUUID();
  const baseSlug = data.title.en.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 72) || "title";
  try {
    const title = await createManagedTitle(id, `${baseSlug}-${id.slice(0, 6)}`, data);
    return NextResponse.json(title, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Titel konnte nicht gespeichert werden." }, { status: 503 });
  }
}
