import Link from "next/link";
import { all, type Transaction, type TxStatus } from "@/lib/db";
import { rupiah, STATUS_LABEL, tanggal } from "@/lib/format";
import { requireUser } from "@/lib/session";
import { Empty, FilterLinks } from "@/components/dash";

export const metadata = { title: "Riwayat pembelian — Wearwise" };

const STATUSES: TxStatus[] = ["PAID", "PENDING", "EXPIRED", "FAILED"];
type SP = Promise<{ status?: string }>;

export default async function PembelianSaya({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const user = await requireUser("/profil/pembelian");
  const status = STATUSES.find((s) => s === sp.status) ?? null;

  const counts = all<{ status: TxStatus; n: number; amount: number; quota: number }>(
    "SELECT status, COUNT(*) AS n, SUM(amount) AS amount, SUM(quota_amount) AS quota FROM transactions WHERE user_id = ? GROUP BY status",
    user.id,
  );
  const by = (s: TxStatus) => counts.find((c) => c.status === s);
  const total = counts.reduce((a, c) => a + c.n, 0);
  const rows = status
    ? all<Transaction>("SELECT * FROM transactions WHERE user_id = ? AND status = ? ORDER BY id DESC LIMIT 100", user.id, status)
    : all<Transaction>("SELECT * FROM transactions WHERE user_id = ? ORDER BY id DESC LIMIT 100", user.id);

  return (
    <div className="space-y-6">
      <dl className="grid grid-cols-2 overflow-hidden rounded-[12px] border border-line bg-card sm:grid-cols-3">
        <div className="p-5">
          <dt className="text-[13px] text-sub">Total belanja</dt>
          <dd className="mt-1 font-display text-[28px] font-medium tabular-nums">{rupiah(by("PAID")?.amount ?? 0)}</dd>
        </div>
        <div className="border-l border-line p-5">
          <dt className="text-[13px] text-sub">Kuota dibeli</dt>
          <dd className="mt-1 font-display text-[28px] font-medium tabular-nums">{(by("PAID")?.quota ?? 0).toLocaleString("id-ID")}</dd>
        </div>
        <div className="col-span-2 border-t border-line p-5 sm:col-span-1 sm:border-l sm:border-t-0">
          <dt className="text-[13px] text-sub">Menunggu pembayaran</dt>
          <dd className={`mt-1 font-display text-[28px] font-medium tabular-nums ${by("PENDING") ? "text-warn" : ""}`}>{by("PENDING")?.n ?? 0}</dd>
        </div>
      </dl>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <FilterLinks
          active={status ?? "semua"}
          items={[
            { key: "semua", label: "Semua", href: "/profil/pembelian", count: total },
            ...STATUSES.map((s) => ({ key: s, label: STATUS_LABEL[s].text, href: `/profil/pembelian?status=${s}`, count: by(s)?.n ?? 0 })),
          ]}
        />
        <Link href="/kuota" className="btn btn-primary !h-9">Beli kuota</Link>
      </div>

      <div className="relative overflow-x-auto rounded-[12px] border border-line bg-card">
        {rows.length === 0 ? (
          <Empty>{total === 0 ? "Belum ada pembelian" : "Tidak ada transaksi dengan status ini"}</Empty>
        ) : (
          <table className="w-full min-w-[640px] text-left text-[14px]">
            <thead className="border-b border-line text-[13px] text-sub">
              <tr>
                <th className="px-5 py-3 font-normal">Paket</th>
                <th className="px-5 py-3 font-normal">Tanggal</th>
                <th className="px-5 py-3 text-right font-normal">Jumlah</th>
                <th className="px-5 py-3 font-normal">Status</th>
                <th className="px-5 py-3"><span className="sr-only">Aksi</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((t) => (
                <tr key={t.id}>
                  <td className="px-5 py-3">
                    <p>{t.package_name}, {t.quota_amount} kuota</p>
                    <p className="font-mono text-[12px] text-muted">{t.order_id}</p>
                  </td>
                  <td className="px-5 py-3 text-sub">
                    {tanggal(t.created_at)}
                    {t.paid_at && <p className="text-[12px] text-muted">lunas {tanggal(t.paid_at)}</p>}
                  </td>
                  <td className="px-5 py-3 text-right tabular-nums">{rupiah(t.amount)}</td>
                  <td className="px-5 py-3">
                    <span className={`badge ${STATUS_LABEL[t.status].className}`}>{STATUS_LABEL[t.status].text}</span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <Link href={`/bayar/status/${t.order_id}`} className="link whitespace-nowrap text-[13px]">
                      {t.status === "PENDING" ? "Lanjutkan bayar" : "Detail"}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
