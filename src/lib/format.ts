const rupiahFmt = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

export function rupiah(n: number): string {
  return rupiahFmt.format(n);
}

/** Tanggal dari SQLite (UTC, "YYYY-MM-DD HH:MM:SS") ke format Indonesia, zona WIB. */
export function tanggal(sqliteDate: string | null): string {
  if (!sqliteDate) return "-";
  const d = new Date(sqliteDate.replace(" ", "T") + "Z");
  return d.toLocaleString("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Hanya izinkan redirect ke halaman di situs ini (mencegah open redirect seperti ?next=https://situs-lain). */
export function safePath(value: unknown, fallback: string): string {
  const s = typeof value === "string" ? value : "";
  return s.startsWith("/") && !s.startsWith("//") && !s.startsWith("/\\") ? s : fallback;
}

export const STATUS_LABEL: Record<string, { text: string; className: string }> = {
  PENDING: { text: "Menunggu", className: "bg-orange/15 text-orange" },
  PAID: { text: "Lunas", className: "bg-green/15 text-green" },
  EXPIRED: { text: "Kedaluwarsa", className: "bg-card-2 text-muted" },
  FAILED: { text: "Gagal", className: "bg-red/15 text-red" },
};
