import "server-only";
import { Pool } from "pg";

const globalForPool = globalThis as typeof globalThis & { cineraPool?: Pool };

export function getPool() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not configured");
  if (!globalForPool.cineraPool) {
    globalForPool.cineraPool = new Pool({
      connectionString,
      max: Number(process.env.PG_POOL_MAX ?? 5),
      idleTimeoutMillis: 10_000,
      connectionTimeoutMillis: 10_000,
    });
  }
  return globalForPool.cineraPool;
}
