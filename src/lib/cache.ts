import { createHash } from "node:crypto";
import { one, run } from "./db";

/*
 * Simpanan permanen di SQLite untuk hasil API yang mahal atau dibatasi (Unsplash 50/jam, token AI).
 * Tetap ada setelah server di-restart. Kunci panjang diringkas dengan SHA-256.
 */

export const DAY = 24 * 60 * 60 * 1000;

function keyOf(namespace: string, parts: unknown): string {
  const raw = typeof parts === "string" ? parts : JSON.stringify(parts);
  return `${namespace}:${createHash("sha256").update(raw).digest("hex").slice(0, 32)}`;
}

/** Ambil simpanan yang umurnya belum melewati `ttlMs`. */
export function cacheGet<T>(namespace: string, parts: unknown, ttlMs: number): T | undefined {
  const row = one<{ value: string; saved_at: number }>("SELECT value, saved_at FROM api_cache WHERE key = ?", keyOf(namespace, parts));
  if (!row || Date.now() - row.saved_at > ttlMs) return undefined;
  try {
    return JSON.parse(row.value) as T;
  } catch {
    return undefined;
  }
}

export function cacheSet(namespace: string, parts: unknown, value: unknown): void {
  run(
    "INSERT INTO api_cache (key, value, saved_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, saved_at = excluded.saved_at",
    keyOf(namespace, parts),
    JSON.stringify(value),
    Date.now(),
  );
}
