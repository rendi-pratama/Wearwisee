import Link from "next/link";
import { all, one, type AdminLog, type Transaction } from "@/lib/db";
import { rupiah, STATUS_LABEL, tanggal } from "@/lib/format";
import { detectActivity } from "@/lib/options";
import { Icon } from "@/components/Icon";
import { Delta, RankList, SectionHead } from "@/components/dash";
import { Meta } from "@/components/Meta";

export const metadata = { title: "Admin — Wearwise" };

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

/** 6 bulan terakhir (termasuk bulan ini, WIB) dalam format YYYY-MM. */
function lastSixMonths(): string[] {
  const now = new Date(Date.now() + 7 * 3600 * 1000);
  return Array.from({ length: 6 }, (_, i) => {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5 + i, 1));
    return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
  });
}

/** Jumlah baris bulan ini dan bulan lalu (WIB) untuk satu tabel. */
function monthPair(table: string, where = "1 = 1", column = "created_at", sum?: string) {
  const agg = sum ? `COALESCE(SUM(${sum}), 0)` : "COUNT(*)";
  return one<{ now: number; before: number }>(
    `SELECT
       (SELECT ${agg} FROM ${table} WHERE ${where} AND strftime('%Y-%m', ${column}, '+7 hours') = strftime('%Y-%m', 'now', '+7 hours')) AS now,
       (SELECT ${agg} FROM ${table} WHERE ${where} AND strftime('%Y-%m', ${column}, '+7 hours') = strftime('%Y-%m', 'now', '+7 hours', 'start of month', '-1 month')) AS before`,
  )!;
}

const label = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export default async function AdminHome() {
  const revenue = monthPair("transactions", "status = 'PAID'", "paid_at", "amount");
  const newUsers = monthPair("users", "role = 'USER'");
  const searches = monthPair("searches");
  const tryons = monthPair("tryons");

  const totals = one<{ users: number; quota: number; revenue: number }>(`
    SELECT (SELECT COUNT(*) FROM users WHERE role = 'USER') AS users,
           (SELECT COALESCE(SUM(quota), 0) FROM users WHERE role = 'USER') AS quota,
           (SELECT COALESCE(SUM(amount), 0) FROM transactions WHERE status = 'PAID') AS revenue`)!;

  const attention = one<{ stale: number; failed: number; empty: number; blocked: number }>(`
    SELECT
      (SELECT COUNT(*) FROM transactions WHERE status = 'PENDING' AND created_at < datetime('now', '-1 day')) AS stale,
      (SELECT COUNT(*) FROM tryons WHERE status = 'FAILED' AND created_at > datetime('now', '-7 days')) AS failed,
      (SELECT COUNT(*) FROM users WHERE role = 'USER' AND quota = 0 AND is_blocked = 0) AS empty,
      (SELECT COUNT(*) FROM users WHERE is_blocked = 1) AS blocked`)!;

  const months = lastSixMonths();
  const rows = all<{ ym: string; total: number }>(
    `SELECT strftime('%Y-%m', paid_at, '+7 hours') AS ym, SUM(amount) AS total
     FROM transactions WHERE status = 'PAID' AND paid_at IS NOT NULL GROUP BY ym`,
  );
  const byMonth = new Map(rows.map((r) => [r.ym, r.total]));
  const chart = months.map((ym) => ({ ym, total: byMonth.get(ym) ?? 0 }));
  const max = Math.max(1, ...chart.map((c) => c.total));

  // Acara paling dicari: dari filter acara, atau ditebak dari teks permintaan (sama seperti saat memilih foto).
  const recentSearches = all<{ activity: string | null; style: string | null; query_text: string }>(
    "SELECT activity, style, query_text FROM searches ORDER BY id DESC LIMIT 500",
  );
  const count = (values: (string | undefined)[]) => {
    const m = new Map<string, number>();
    for (const v of values) if (v) m.set(v, (m.get(v) ?? 0) + 1);
    return [...m].map(([k, v]) => ({ label: label(k), value: v })).sort((a, b) => b.value - a.value).slice(0, 5);
  };
  const topActivities = count(recentSearches.map((s) => s.activity?.toLowerCase() ?? detectActivity(s.query_text)));
  const topStyles = count(recentSearches.map((s) => s.style?.toLowerCase() ?? undefined));

  const recent = all<Transaction & { email: string }>(
    `SELECT t.*, u.email FROM transactions t JOIN users u ON u.id = t.user_id ORDER BY t.id DESC LIMIT 6`,
  );
  const logs = all<AdminLog>("SELECT * FROM admin_logs ORDER BY id DESC LIMIT 6");

  const cells = [
    { label: "Pendapatan bulan ini", value: rupiah(revenue.now), delta: <Delta now={revenue.now} before={revenue.before} money /> },
    { label: "Pengguna baru bulan ini", value: String(newUsers.now), delta: <Delta now={newUsers.now} before={newUsers.before} /> },
    { label: "Pencarian bulan ini", value: String(searches.now), delta: <Delta now={searches.now} before={searches.before} /> },
    { label: "Coba pakai bulan ini", value: String(tryons.now), delta: <Delta now={tryons.now} before={tryons.before} /> },
  ];

  const todo = [
    { n: attention.stale, text: "transaksi menunggu lebih dari 1 hari", href: "/admin/transaksi?status=PENDING" },
    { n: attention.failed, text: "coba pakai gagal dalam 7 hari", href: "/admin/tryon?status=FAILED" },
    { n: attention.empty, text: "pengguna kehabisan kuota", href: "/admin/pengguna?filter=habis" },
    { n: attention.blocked, text: "akun diblokir", href: "/admin/pengguna?filter=blokir" },
  ];

  return (
    <div className="space-y-12">
      <div>
        <dl className="grid grid-cols-2 overflow-hidden rounded-[12px] border-l border-t border-line bg-card lg:grid-cols-4">
          {cells.map((c) => (
            <div key={c.label} className="flex flex-col border-b border-r border-line p-5">
              <dt className="text-[13px] text-muted">{c.label}</dt>
              <dd className="mt-1 font-display text-[28px] font-medium tabular-nums sm:text-[32px]">{c.value}</dd>
              <dd className="mt-1 text-[12px] tabular-nums">{c.delta}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-[13px] text-muted tabular-nums">
          Sejak awal: pendapatan {rupiah(totals.revenue)}, {totals.users} pengguna, {totals.quota.toLocaleString("id-ID")} kuota belum terpakai
        </p>
      </div>

      <div className="grid gap-12 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section>
          <SectionHead title="Pendapatan 6 bulan terakhir" hint="Hanya transaksi lunas" />
          <div className="mt-6 flex h-64 items-end gap-3 sm:gap-6">
            {chart.map((c, i) => {
              const current = i === chart.length - 1;
              const [y, m] = c.ym.split("-");
              return (
                <div key={c.ym} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                  <span className={`text-[12px] tabular-nums ${current ? "font-medium text-ink" : "text-muted"}`}>
                    {c.total > 0 ? rupiah(c.total) : ""}
                  </span>
                  <div
                    className={`w-full max-w-20 rounded-t-[4px] ${current ? "bg-soga" : "bg-[#d9d1c4]"}`}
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
          <SectionHead title="Perlu perhatian" />
          <ul className="divide-y divide-line">
            {todo.map((t) => (
              <li key={t.text}>
                <Link href={t.href} className="group flex items-center gap-3 py-3 text-[14px]">
                  <span className={`w-8 font-display text-[20px] tabular-nums ${t.n > 0 ? "text-ink" : "text-muted"}`}>{t.n}</span>
                  <span className={`flex-1 ${t.n > 0 ? "text-ink" : "text-muted"}`}>{t.text}</span>
                  <Icon name="chevronRight" size={16} className="text-muted transition-colors group-hover:text-ink" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="grid gap-12 lg:grid-cols-3">
        <section>
          <SectionHead title="Acara paling dicari" hint="500 pencarian terakhir" />
          <RankList rows={topActivities} empty="Belum ada pencarian" />
        </section>
        <section>
          <SectionHead title="Gaya paling dipilih" hint="Dari filter gaya" />
          <RankList rows={topStyles} empty="Belum ada yang memakai filter gaya" />
        </section>
        <section>
          <SectionHead title="Aktivitas admin" href="/admin/log" />
          {logs.length === 0 ? (
            <p className="py-6 text-[14px] text-muted">Belum ada aktivitas</p>
          ) : (
            <ul className="divide-y divide-line">
              {logs.map((l) => (
                <li key={l.id} className="py-3 text-[14px]">
                  <p>
                    {l.action}
                    {l.target && <span className="ml-2 text-sub">{l.target}</span>}
                  </p>
                  <Meta className="mt-1 text-[12px] text-muted" items={[l.admin_name, tanggal(l.created_at)]} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section>
        <SectionHead title="Transaksi terbaru" href="/admin/transaksi" />
        {recent.length === 0 ? (
          <p className="py-6 text-[14px] text-muted">Belum ada transaksi</p>
        ) : (
          <ul>
            {recent.map((t) => (
              <li key={t.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-line py-3 text-[14px]">
                <Link href={`/admin/pengguna/${t.user_id}`} className="min-w-0 flex-1 truncate hover:underline">{t.email}</Link>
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
