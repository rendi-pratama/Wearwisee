import { all, one, run, type User } from "./db";

/** Pengaturan yang bisa diubah admin dari dashboard. Nilai bawaan dipakai bila belum pernah diubah. */
export type Settings = {
  /** Kuota gratis untuk pengguna yang baru mendaftar. */
  free_quota: number;
  /** Biaya 1 kali coba pakai, dalam kuota. */
  tryon_cost: number;
  /** Pengumuman di bawah navigasi. Kosong = tidak tampil. */
  announcement: string;
};

function envInt(name: string, fallback: number): number {
  const n = Number(process.env[name]);
  return Number.isInteger(n) && n > 0 ? n : fallback;
}

export const DEFAULTS: Settings = {
  free_quota: 3,
  tryon_cost: envInt("TRYON_COST", 3),
  announcement: "",
};

export function getSettings(): Settings {
  const rows = all<{ key: string; value: string }>("SELECT key, value FROM settings");
  const map = new Map(rows.map((r) => [r.key, r.value]));
  const int = (k: keyof Settings, d: number) => {
    const n = Number(map.get(k));
    return map.has(k) && Number.isInteger(n) && n >= 0 ? n : d;
  };
  return {
    free_quota: int("free_quota", DEFAULTS.free_quota),
    tryon_cost: Math.max(1, int("tryon_cost", DEFAULTS.tryon_cost)),
    announcement: map.get("announcement") ?? DEFAULTS.announcement,
  };
}

export function setSetting(key: keyof Settings, value: string | number): void {
  run(
    "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
    key,
    String(value),
  );
}

/** Catat aksi admin. `userId` = pengguna yang terkena aksi (untuk riwayat di halaman detail pengguna). */
export function logAdmin(admin: Pick<User, "id" | "name">, action: string, opts: { target?: string; userId?: number; detail?: string } = {}) {
  run(
    "INSERT INTO admin_logs (admin_id, admin_name, action, target, user_id, detail) VALUES (?, ?, ?, ?, ?, ?)",
    admin.id,
    admin.name,
    action,
    opts.target ?? null,
    opts.userId ?? null,
    opts.detail ?? null,
  );
}

/** Jumlah aksi admin hari ini (WIB), untuk ringkasan. */
export function adminActionsToday(): number {
  return one<{ n: number }>(
    "SELECT COUNT(*) AS n FROM admin_logs WHERE date(created_at, '+7 hours') = date('now', '+7 hours')",
  )!.n;
}
