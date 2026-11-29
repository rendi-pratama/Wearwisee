import { one, run } from "./db";

/**
 * Potong 1 kuota secara atomik.
 * Satu query: hanya berhasil jika kuota > 0, jadi dua klik bersamaan tidak bisa membuat kuota minus.
 * Mengembalikan sisa kuota, atau null jika kuota sudah habis.
 */
export function consumeQuota(userId: number): number | null {
  const row = one<{ quota: number }>(
    "UPDATE users SET quota = quota - 1 WHERE id = ? AND quota > 0 RETURNING quota",
    userId,
  );
  return row ? row.quota : null;
}

/** Kembalikan 1 kuota (dipakai jika AI gagal setelah kuota dipotong). */
export function refundQuota(userId: number): void {
  run("UPDATE users SET quota = quota + 1 WHERE id = ?", userId);
}
