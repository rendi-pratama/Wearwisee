import Link from "next/link";
import { all, one, type Transaction } from "@/lib/db";
import { rupiah, STATUS_LABEL, tanggal } from "@/lib/format";
import { cancelTxAction, markPaidAction } from "../actions";
import { ConfirmButton } from "../forms";
import { Empty, FilterLinks } from "@/components/dash";
import { txFilters } from "./query";

export const metadata = { title: "Transaksi — Admin Wearwise" };

const STATUSES = ["SEMUA", "PAID", "PENDING", "EXPIRED", "FAILED"] as const;

export default async function AdminTransactions({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const sp = await searchParams;
  const { status, q, where, params } = txFilters(sp);

  const txs = all<Transaction & { email: string; name: string }>(
    `SELECT t.*, u.email, u.name FROM transactions t JOIN users u ON u.id = t.user_id WHERE ${where} ORDER BY t.id DESC LIMIT 200`,
    ...params,
  );
  const sum = one<{ paid: number; n: number }>(
    `SELECT COALESCE(SUM(CASE WHEN t.status = 'PAID' THEN t.amount END), 0) AS paid, COUNT(*) AS n
     FROM transactions t JOIN users u ON u.id = t.user_id WHERE ${where}`,
    ...params,
  )!;
  const counts = new Map(
    all<{ status: string; n: number }>("SELECT status, COUNT(*) AS n FROM transactions GROUP BY status").map((r) => [r.status, r.n]),
  );
  const totalCount = [...counts.values()].reduce((a, b) => a + b, 0);

  const qs = (s: string) => {
    const p = new URLSearchParams();
    if (s !== "SEMUA") p.set("status", s);
    if (q) p.set("q", q);
    const str = p.toString();
    return str ? `?${str}` : "";
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <form className="flex w-full gap-2 sm:w-auto">
          <label htmlFor="q" className="sr-only">Cari transaksi</label>
          <input id="q" name="q" defaultValue={q} placeholder="Cari order ID atau email" className="field !h-10 !py-0 sm:!w-72" />
          {status !== "SEMUA" && <input type="hidden" name="status" value={status} />}
          <button className="btn btn-secondary !h-10">Cari</button>
        </form>
        <a href={`/admin/transaksi/ekspor${qs(status)}`} className="btn btn-secondary !h-10" download>
          Ekspor CSV
        </a>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <FilterLinks
          active={status}
          items={STATUSES.map((s) => ({
            key: s,
            label: s === "SEMUA" ? "Semua" : STATUS_LABEL[s].text,
            href: `/admin/transaksi${qs(s)}`,
            count: s === "SEMUA" ? totalCount : (counts.get(s) ?? 0),
          }))}
        />
        <p className="text-[14px] text-sub tabular-nums">
          {sum.n} transaksi, lunas <span className="font-medium text-ink">{rupiah(sum.paid)}</span>
        </p>
      </div>

      <div className="relative overflow-x-auto rounded-[12px] border border-line bg-card">
        <table className="w-full min-w-[920px] text-left text-[14px]">
          <thead className="text-[13px] text-muted">
            <tr className="border-b border-line">
              <th className="px-5 py-3 font-medium">Order ID</th>
              <th className="px-3 py-3 font-medium">Pengguna</th>
              <th className="px-3 py-3 font-medium">Paket</th>
              <th className="px-3 py-3 text-right font-medium">Jumlah</th>
              <th className="px-3 py-3 font-medium">Metode</th>
              <th className="px-3 py-3 font-medium">Status</th>
              <th className="px-3 py-3 font-medium">Tanggal</th>
              <th className="px-5 py-3 text-right font-medium">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {txs.map((t) => (
              <tr key={t.id}>
                <td className="px-5 py-3 text-[13px] tabular-nums">{t.order_id}</td>
                <td className="px-3 py-3">
                  <Link href={`/admin/pengguna/${t.user_id}`} className="hover:underline">{t.email}</Link>
                </td>
                <td className="px-3 py-3">{t.package_name} <span className="ml-1 text-muted">{t.quota_amount} kuota</span></td>
                <td className="px-3 py-3 text-right tabular-nums">{rupiah(t.amount)}</td>
                <td className="px-3 py-3 text-[13px] text-muted">{t.payment_type ?? "-"}</td>
                <td className="px-3 py-3">
                  <span className={`badge ${STATUS_LABEL[t.status].className}`}>{STATUS_LABEL[t.status].text}</span>
                </td>
                <td className="px-3 py-3 text-[13px] text-muted">{tanggal(t.paid_at ?? t.created_at)}</td>
                <td className="px-5 py-3">
                  {t.status === "PENDING" ? (
                    <div className="flex justify-end gap-2">
                      <form action={markPaidAction}>
                        <input type="hidden" name="orderId" value={t.order_id} />
                        <ConfirmButton
                          confirm={`Tandai ${t.order_id} lunas? Kuota +${t.quota_amount} langsung masuk ke ${t.email}. Pakai ini hanya bila pembayaran sudah dicek manual.`}
                          className="!h-8 !px-3 !text-[13px]"
                        >
                          Tandai lunas
                        </ConfirmButton>
                      </form>
                      <form action={cancelTxAction}>
                        <input type="hidden" name="orderId" value={t.order_id} />
                        <ConfirmButton confirm={`Batalkan transaksi ${t.order_id}?`} className="!h-8 !px-3 !text-[13px]">
                          Batalkan
                        </ConfirmButton>
                      </form>
                    </div>
                  ) : (
                    <span className="block text-right text-[13px] text-muted">-</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {txs.length === 0 && <Empty>Tidak ada transaksi yang cocok</Empty>}
      </div>
    </div>
  );
}
