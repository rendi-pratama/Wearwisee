import Link from "next/link";
import { all, one, type Transaction } from "@/lib/db";
import { rupiah, STATUS_LABEL, tanggal } from "@/lib/format";

export const metadata = { title: "Admin — Wearwise" };

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

/** 6 bulan terakhir (termasuk bulan ini) dalam format YYYY-MM. */
function lastSixMonths(): string[] {
  const now = new Date();
  return Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  });
}

export default async function AdminHome() {
  const stats = one<{
    users: number;
    paid: number;
    pending: number;
    revenue: number;
    quota_left: number;
    searches: number;
  }>(`
    SELECT
      (SELECT COUNT(*) FROM users WHERE role = 'USER') AS users,
      (SELECT COUNT(*) FROM transactions WHERE status = 'PAID') AS paid,
      (SELECT COUNT(*) FROM transactions WHERE status = 'PENDING') AS pending,
      (SELECT COALESCE(SUM(amount), 0) FROM transactions WHERE status = 'PAID') AS revenue,
      (SELECT COALESCE(SUM(quota), 0) FROM users WHERE role = 'USER') AS quota_left,
      (SELECT COUNT(*) FROM searches) AS searches
  `)!;

  const months = lastSixMonths();
  const rows = all<{ ym: string; total: number }>(
    `SELECT strftime('%Y-%m', paid_at) AS ym, SUM(amount) AS total
     FROM transactions WHERE status = 'PAID' AND paid_at >= ?
     GROUP BY ym`,
    `${months[0]}-01`,
  );
  const byMonth = new Map(rows.map((r) => [r.ym, r.total]));
  const chart = months.map((ym) => ({ ym, total: byMonth.get(ym) ?? 0 }));
  const max = Math.max(1, ...chart.map((c) => c.total));

  const recent = all<Transaction & { email: string }>(
    `SELECT t.*, u.email FROM transactions t JOIN users u ON u.id = t.user_id ORDER BY t.id DESC LIMIT 8`,
  );

  const cards = [
    { label: "Total pendapatan", value: rupiah(stats.revenue), tint: "text-green" },
    { label: "Pengguna terdaftar", value: String(stats.users), tint: "text-blue" },
    { label: "Transaksi lunas", value: String(stats.paid), sub: `${stats.pending} menunggu pembayaran` },
    { label: "Total pencarian", value: String(stats.searches), sub: `${stats.quota_left} sisa kuota semua pengguna` },
  ];

  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="card p-6">
            <p className="text-[15px] text-label-2">{c.label}</p>
            <p className={`mt-1 font-display text-[34px] font-bold leading-[41px] tabular-nums ${c.tint ?? ""}`}>{c.value}</p>
            {c.sub && <p className="mt-1 text-[13px] text-muted">{c.sub}</p>}
          </div>
        ))}
      </div>

      {/* Grafik batang pendapatan: bulan ini disorot biru, sisanya abu-abu */}
      <div className="card p-6">
        <div className="flex items-baseline justify-between">
          <h2 className="text-[20px] font-semibold">Pendapatan 6 bulan terakhir</h2>
          <p className="text-[13px] text-muted">Hanya transaksi lunas</p>
        </div>
        <div className="mt-6 flex h-52 items-end gap-3">
          {chart.map((c, i) => {
            const current = i === chart.length - 1;
            const [y, m] = c.ym.split("-");
            return (
              <div key={c.ym} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                <span className={`text-[12px] tabular-nums ${current ? "text-label" : "text-muted"}`}>
                  {c.total > 0 ? rupiah(c.total).replace("Rp", "").trim() : ""}
                </span>
                <div
                  className={`w-full max-w-16 rounded-t-[6px] ${current ? "bg-blue" : "bg-card-2"}`}
                  style={{ height: `${Math.max(2, (c.total / max) * 100)}%` }}
                  title={`${MONTHS[Number(m) - 1]} ${y}: ${rupiah(c.total)}`}
                />
                <span className="text-[13px] text-muted">{MONTHS[Number(m) - 1]}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="flex items-center justify-between px-6 pt-6">
          <h2 className="text-[20px] font-semibold">Transaksi terbaru</h2>
          <Link href="/admin/transaksi" className="text-[15px] text-blue hover:underline">Lihat semua</Link>
        </div>
        {recent.length === 0 ? (
          <p className="px-6 py-6 text-label-2">Belum ada transaksi.</p>
        ) : (
          <ul className="mt-3 divide-y divide-separator/60">
            {recent.map((t) => (
              <li key={t.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-6 py-3 text-[15px]">
                <span className="min-w-0 flex-1 truncate">{t.email}</span>
                <span className="text-muted">{t.package_name}</span>
                <span className="tabular-nums">{rupiah(t.amount)}</span>
                <span className={`rounded-full px-2.5 py-0.5 text-[12px] font-semibold ${STATUS_LABEL[t.status].className}`}>
                  {STATUS_LABEL[t.status].text}
                </span>
                <span className="w-full text-[13px] text-muted sm:w-auto">{tanggal(t.created_at)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
