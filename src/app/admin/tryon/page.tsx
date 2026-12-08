import Link from "next/link";
import { all, one, type Tryon } from "@/lib/db";
import { tanggal } from "@/lib/format";
import { tryonCost, tryonMode } from "@/lib/tryon";
import { Empty, FilterLinks } from "@/components/dash";
import { Meta } from "@/components/Meta";

export const metadata = { title: "Coba Pakai — Admin Wearwise" };

const STATUS: Record<Tryon["status"], { text: string; className: string }> = {
  PENDING: { text: "Diproses", className: "bg-warn/10 text-warn" },
  DONE: { text: "Selesai", className: "bg-ok/10 text-ok" },
  FAILED: { text: "Gagal", className: "bg-sale/10 text-sale" },
};

export default async function AdminTryons({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const raw = (await searchParams).status ?? "SEMUA";
  const status = raw in STATUS ? (raw as Tryon["status"]) : "SEMUA";

  const rows = all<Tryon & { name: string; email: string }>(
    `SELECT r.*, u.name, u.email FROM tryons r JOIN users u ON u.id = r.user_id
     WHERE ? = 'SEMUA' OR r.status = ? ORDER BY r.id DESC LIMIT 60`,
    status,
    status,
  );
  const counts = new Map(all<{ status: string; n: number }>("SELECT status, COUNT(*) AS n FROM tryons GROUP BY status").map((r) => [r.status, r.n]));
  const total = [...counts.values()].reduce((a, b) => a + b, 0);
  const used = one<{ n: number }>("SELECT COALESCE(SUM(cost), 0) AS n FROM tryons WHERE status = 'DONE'")!.n;
  const done = counts.get("DONE") ?? 0;
  const failed = counts.get("FAILED") ?? 0;
  const rate = done + failed > 0 ? Math.round((done / (done + failed)) * 100) : 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <FilterLinks
          active={status}
          items={[
            { key: "SEMUA", label: "Semua", href: "/admin/tryon", count: total },
            ...(["DONE", "PENDING", "FAILED"] as const).map((s) => ({
              key: s,
              label: STATUS[s].text,
              href: `/admin/tryon?status=${s}`,
              count: counts.get(s) ?? 0,
            })),
          ]}
        />
        <Meta
          className="text-[14px] text-sub tabular-nums"
          items={[
            `Berhasil ${rate}%`,
            `${used} kuota terpakai`,
            `Mode ${tryonMode() === "perfectcorp" ? "Perfect Corp" : "contoh"}`,
            `${tryonCost()} kuota per coba`,
          ]}
        />
      </div>
      <p className="text-[13px] text-muted">Coba pakai yang gagal otomatis mengembalikan kuota pengguna. Foto asli pengguna dihapus otomatis setelah 24 jam</p>

      {rows.length === 0 ? (
        <div className="rounded-[12px] border border-line bg-card"><Empty>Belum ada coba pakai</Empty></div>
      ) : (
        <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
          {rows.map((t) => (
            <li key={t.id}>
              <Link href={`/tryon/${t.id}`} className="group block">
                <div className="relative overflow-hidden rounded-[8px] bg-mist">
                  {/* Hanya foto outfit yang ditampilkan di daftar; foto pengguna dibuka di halaman hasil. */}
                  <img src={t.ref_display} alt={t.judul} loading="lazy" className="aspect-[4/5] w-full object-cover transition-opacity group-hover:opacity-90" />
                  <span className="absolute left-2 top-2 rounded-[4px] bg-card">
                    <span className={`badge ${STATUS[t.status].className}`}>{STATUS[t.status].text}</span>
                  </span>
                </div>
                <p className="mt-2 truncate text-[14px] group-hover:underline">{t.judul}</p>
              </Link>
              <Meta
                className="mt-1 text-[12px] text-muted"
                items={[<Link key="u" href={`/admin/pengguna/${t.user_id}`} className="hover:text-ink hover:underline">{t.name}</Link>, tanggal(t.created_at)]}
              />
              {t.status === "FAILED" && t.error && <p className="mt-1 line-clamp-2 text-[12px] text-sale">{t.error}</p>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
