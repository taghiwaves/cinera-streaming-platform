import { NextResponse } from "next/server";
import { ADMIN_COOKIE, isSameOrigin, isValidAdminSession } from "@/lib/server/admin-auth";
import { deleteManagedTitle, parseTitleInput, updateManagedTitle } from "@/lib/server/catalog";

export const runtime = "nodejs";

function authorized(request: Request) {
  const token = request.headers.get("cookie")?.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${ADMIN_COOKIE}=`))?.slice(ADMIN_COOKIE.length + 1);
  return isValidAdminSession(token);
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!authorized(request)) return NextResponse.json({ error: "Anmeldung erforderlich." }, { status: 401 });
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Ungültige Anfrage." }, { status: 403 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Ungültige Eingabe." }, { status: 400 }); }
  const data = parseTitleInput(body);
  if (!data) return NextResponse.json({ error: "Bitte alle Pflichtfelder mit gültigen Werten ausfüllen." }, { status: 400 });
  try {
    const { id } = await context.params;
    const title = await updateManagedTitle(id, data);
    return title ? NextResponse.json(title) : NextResponse.json({ error: "Titel nicht gefunden." }, { status: 404 });
  } catch {
    return NextResponse.json({ error: "Titel konnte nicht gespeichert werden." }, { status: 503 });
  }
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!authorized(request)) return NextResponse.json({ error: "Anmeldung erforderlich." }, { status: 401 });
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Ungültige Anfrage." }, { status: 403 });
  try {
    const { id } = await context.params;
    const deleted = await deleteManagedTitle(id);
    return deleted ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "Titel nicht gefunden." }, { status: 404 });
  } catch {
    return NextResponse.json({ error: "Titel konnte nicht gelöscht werden." }, { status: 503 });
  }
}
