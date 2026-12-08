import { all, type Transaction } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { txFilters } from "../query";

/** Ekspor transaksi (sesuai filter di halaman) ke CSV, untuk dibuka di Excel/Google Sheets. */
export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") return new Response("Tidak diizinkan", { status: 403 });

  const url = new URL(req.url);
  const { where, params } = txFilters({ status: url.searchParams.get("status"), q: url.searchParams.get("q") });
  const rows = all<Transaction & { email: string; name: string }>(
    `SELECT t.*, u.email, u.name FROM transactions t JOIN users u ON u.id = t.user_id WHERE ${where} ORDER BY t.id DESC`,
    ...params,
  );

  // Kutip setiap sel; cegah formula injection di spreadsheet (sel yang diawali = + - @).
  const cell = (v: unknown) => {
    let s = v === null || v === undefined ? "" : String(v);
    if (/^[=+\-@]/.test(s)) s = `'${s}`;
    return `"${s.replace(/"/g, '""')}"`;
  };
  const header = ["order_id", "nama", "email", "paket", "kuota", "jumlah_rp", "status", "metode", "dibuat_utc", "lunas_utc"];
  const lines = rows.map((t) =>
    [t.order_id, t.name, t.email, t.package_name, t.quota_amount, t.amount, t.status, t.payment_type, t.created_at, t.paid_at].map(cell).join(","),
  );
  // BOM agar Excel membaca UTF-8 dengan benar.
  const csv = "﻿" + [header.join(","), ...lines].join("\r\n");
  const date = new Date().toISOString().slice(0, 10);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="wearwise-transaksi-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
