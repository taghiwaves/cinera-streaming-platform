import "server-only";
import { createHmac, scryptSync, timingSafeEqual } from "node:crypto";
import { getPool } from "@/lib/server/db";

export const ADMIN_COOKIE = "cinera_admin_session";
const SESSION_DURATION = 12 * 60 * 60 * 1000;

function secret() {
  const value = process.env.AUTH_SECRET;
  if (!value || value.length < 32) throw new Error("AUTH_SECRET must contain at least 32 characters");
  return value;
}

export function isConfiguredAdminEmail(email: string) {
  const configured = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  return Boolean(configured && email.trim().toLowerCase() === configured);
}

export function verifyAdminPassword(password: string) {
  const encoded = process.env.ADMIN_PASSWORD_HASH;
  if (!encoded || password.length > 1024) return false;
  const [scheme, saltText, digestText] = encoded.split("$");
  if (scheme !== "scrypt" || !saltText || !digestText) return false;
  try {
    const expected = Buffer.from(digestText, "base64url");
    const actual = scryptSync(password, Buffer.from(saltText, "base64url"), expected.length);
    return expected.length > 0 && timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

export function signAdminSession(email: string) {
  const payload = Buffer.from(JSON.stringify({ email: email.trim().toLowerCase(), expiresAt: Date.now() + SESSION_DURATION })).toString("base64url");
  const signature = createHmac("sha256", secret()).update(payload).digest("base64url");
  return `${payload}.${signature}`;
}

export function isValidAdminSession(token: string | undefined) {
  if (!token) return false;
  try {
    const [payload, signature] = token.split(".");
    if (!payload || !signature) return false;
    const expected = createHmac("sha256", secret()).update(payload).digest();
    const actual = Buffer.from(signature, "base64url");
    if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return false;
    const session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { email?: string; expiresAt?: number };
    return typeof session.email === "string" && isConfiguredAdminEmail(session.email) && typeof session.expiresAt === "number" && session.expiresAt > Date.now();
  } catch {
    return false;
  }
}

export function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  try {
    return Boolean(origin && new URL(request.url).origin === new URL(origin).origin);
  } catch {
    return false;
  }
}

function hashAddress(address: string) {
  return createHmac("sha256", secret()).update(address).digest("hex");
}

export async function recordAdminLoginAttempt(address: string) {
  const result = await getPool().query<{ attempts: number }>(
    `INSERT INTO admin_login_attempts (ip_hash, window_started_at, attempts)
     VALUES ($1, now(), 1)
     ON CONFLICT (ip_hash) DO UPDATE SET
       attempts = CASE WHEN admin_login_attempts.window_started_at < now() - interval '15 minutes' THEN 1 ELSE admin_login_attempts.attempts + 1 END,
       window_started_at = CASE WHEN admin_login_attempts.window_started_at < now() - interval '15 minutes' THEN now() ELSE admin_login_attempts.window_started_at END
     RETURNING attempts`,
    [hashAddress(address)],
  );
  return result.rows[0].attempts <= 8;
}

export async function clearAdminLoginAttempts(address: string) {
  await getPool().query("DELETE FROM admin_login_attempts WHERE ip_hash = $1", [hashAddress(address)]);
}
