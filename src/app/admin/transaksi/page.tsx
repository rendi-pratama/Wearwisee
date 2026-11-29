import Link from "next/link";
import { all, type Transaction } from "@/lib/db";
import { rupiah, STATUS_LABEL, tanggal } from "@/lib/format";

const FILTERS = ["SEMUA", "PAID", "PENDING", "EXPIRED", "FAILED"] as const;

export default async function AdminTransactions({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const raw = (await searchParams).status ?? "SEMUA";
  const status = (FILTERS as readonly string[]).includes(raw) ? raw : "SEMUA";

  const txs =
    status === "SEMUA"
      ? all<Transaction & { email: string }>(
          "SELECT t.*, u.email FROM transactions t JOIN users u ON u.id = t.user_id ORDER BY t.id DESC LIMIT 200",
        )
      : all<Transaction & { email: string }>(
          "SELECT t.*, u.email FROM transactions t JOIN users u ON u.id = t.user_id WHERE t.status = ? ORDER BY t.id DESC LIMIT 200",
          status,
        );
  const total = txs.filter((t) => t.status === "PAID").reduce((s, t) => s + t.amount, 0);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {FILTERS.map((f) => (
          <Link
            key={f}
            href={f === "SEMUA" ? "/admin/transaksi" : `/admin/transaksi?status=${f}`}
            className={`rounded-full px-3.5 py-1.5 text-[15px] transition ${
              status === f ? "bg-blue text-white" : "bg-card text-label-2 hover:text-label"
            }`}
          >
            {f === "SEMUA" ? "Semua" : STATUS_LABEL[f].text}
          </Link>
        ))}
        <p className="ml-auto text-[15px] text-label-2">
          Lunas di daftar ini: <span className="font-semibold text-green tabular-nums">{rupiah(total)}</span>
        </p>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-[15px]">
          <thead className="text-[13px] text-muted">
            <tr className="border-b border-separator/60">
              <th className="px-5 py-3 font-normal">Order ID</th>
              <th className="px-3 py-3 font-normal">Pengguna</th>
              <th className="px-3 py-3 font-normal">Paket</th>
              <th className="px-3 py-3 text-right font-normal">Jumlah</th>
              <th className="px-3 py-3 font-normal">Metode</th>
              <th className="px-3 py-3 font-normal">Status</th>
              <th className="px-5 py-3 font-normal">Tanggal</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-separator/60">
            {txs.map((t) => (
              <tr key={t.id}>
                <td className="px-5 py-3 font-mono text-[13px]">{t.order_id}</td>
                <td className="px-3 py-3">{t.email}</td>
                <td className="px-3 py-3">{t.package_name} ({t.quota_amount}×)</td>
                <td className="px-3 py-3 text-right tabular-nums">{rupiah(t.amount)}</td>
                <td className="px-3 py-3 text-[13px] text-muted">{t.payment_type ?? "-"}</td>
                <td className="px-3 py-3">
                  <span className={`rounded-full px-2.5 py-0.5 text-[12px] font-semibold ${STATUS_LABEL[t.status].className}`}>
                    {STATUS_LABEL[t.status].text}
                  </span>
                </td>
                <td className="px-5 py-3 text-[13px] text-muted">{tanggal(t.paid_at ?? t.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {txs.length === 0 && <p className="px-5 py-6 text-label-2">Belum ada transaksi.</p>}
      </div>
    </div>
  );
}
