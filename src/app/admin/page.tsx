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

  const cells = [
    { label: "Total pendapatan", value: rupiah(stats.revenue), sub: "dari transaksi lunas" },
    { label: "Pengguna terdaftar", value: String(stats.users), sub: `${stats.quota_left} sisa kuota total` },
    { label: "Transaksi lunas", value: String(stats.paid), sub: `${stats.pending} menunggu pembayaran` },
    { label: "Total pencarian", value: String(stats.searches), sub: "sejak awal" },
  ];

  return (
    <div className="space-y-10">
      <dl className="grid grid-cols-2 border-l border-t border-line lg:grid-cols-4">
        {cells.map((c) => (
          <div key={c.label} className="flex flex-col border-b border-r border-line p-5">
            <dt className="text-[13px] text-muted">{c.label}</dt>
            <dd className="mt-1 font-display text-[28px] font-medium tabular-nums sm:text-[32px]">{c.value}</dd>
            <dd className="text-[12px] text-muted">{c.sub}</dd>
          </div>
        ))}
      </dl>

      <section>
        <div className="flex items-baseline justify-between border-b border-line pb-3">
          <h2 className="text-[15px] font-medium">Pendapatan 6 bulan terakhir</h2>
          <p className="text-[12px] text-muted">Hanya transaksi lunas</p>
        </div>
        <div className="mt-6 flex h-56 items-end gap-3 sm:gap-6">
          {chart.map((c, i) => {
            const current = i === chart.length - 1;
            const [y, m] = c.ym.split("-");
            return (
              <div key={c.ym} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                <span className={`text-[12px] tabular-nums ${current ? "font-medium text-ink" : "text-muted"}`}>
                  {c.total > 0 ? rupiah(c.total) : ""}
                </span>
                <div
                  className={`w-full max-w-20 ${current ? "bg-ink" : "bg-[#d6d6d2]"}`}
                  style={{ height: `${Math.max(1, (c.total / max) * 100)}%` }}
                  title={`${MONTHS[Number(m) - 1]} ${y}: ${rupiah(c.total)}`}
                />
                <span className={`text-[12px] ${current ? "font-medium text-ink" : "text-muted"}`}>{MONTHS[Number(m) - 1]}</span>
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <div className="flex items-baseline justify-between border-b border-line pb-3">
          <h2 className="text-[15px] font-medium">Transaksi terbaru</h2>
          <Link href="/admin/transaksi" className="link text-[14px]">Lihat semua</Link>
        </div>
        {recent.length === 0 ? (
          <p className="py-6 text-[14px] text-muted">Belum ada transaksi.</p>
        ) : (
          <ul>
            {recent.map((t) => (
              <li key={t.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-line py-3 text-[14px]">
                <span className="min-w-0 flex-1 truncate">{t.email}</span>
                <span className="text-muted">{t.package_name}</span>
                <span className="tabular-nums">{rupiah(t.amount)}</span>
                <span className={`badge ${STATUS_LABEL[t.status].className}`}>{STATUS_LABEL[t.status].text}</span>
                <span className="w-full text-[12px] text-muted sm:w-36 sm:text-right">{tanggal(t.created_at)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
