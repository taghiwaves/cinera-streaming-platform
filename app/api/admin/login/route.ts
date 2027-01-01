import { NextResponse } from "next/server";
import { ADMIN_COOKIE, clearAdminLoginAttempts, isConfiguredAdminEmail, isSameOrigin, recordAdminLoginAttempt, signAdminSession, verifyAdminPassword } from "@/lib/server/admin-auth";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Ungültige Anfrage." }, { status: 403 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Ungültige Anfrage." }, { status: 400 }); }
  const data = body && typeof body === "object" ? body as Record<string, unknown> : {};
  const email = typeof data.email === "string" ? data.email.trim().toLowerCase() : "";
  const password = typeof data.password === "string" ? data.password : "";
  if (email.length > 254 || password.length > 1024) return NextResponse.json({ error: "E-Mail oder Passwort ist falsch." }, { status: 401 });
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  try {
    if (!await recordAdminLoginAttempt(forwarded)) return NextResponse.json({ error: "Zu viele Versuche. Bitte in 15 Minuten erneut versuchen." }, { status: 429 });
    if (!isConfiguredAdminEmail(email) || !verifyAdminPassword(password)) return NextResponse.json({ error: "E-Mail oder Passwort ist falsch." }, { status: 401 });
    await clearAdminLoginAttempts(forwarded);
    const response = NextResponse.json({ ok: true });
    response.cookies.set(ADMIN_COOKIE, signAdminSession(email), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 12 * 60 * 60,
    });
    return response;
  } catch {
    return NextResponse.json({ error: "Admin-Anmeldung ist nicht verfügbar. Datenbank und Umgebungsvariablen prüfen." }, { status: 503 });
  }
}
