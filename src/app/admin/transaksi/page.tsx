import Link from "next/link";
import { all, type Transaction } from "@/lib/db";
import { rupiah, STATUS_LABEL, tanggal } from "@/lib/format";

export const metadata = { title: "Transaksi — Admin Wearwise" };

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
            aria-current={status === f ? "page" : undefined}
            className={`rounded-full border px-3.5 py-1.5 text-[13px] transition-colors ${
              status === f ? "border-soga bg-soga/10 text-soga" : "border-line text-sub hover:text-ink"
            }`}
          >
            {f === "SEMUA" ? "Semua" : STATUS_LABEL[f].text}
          </Link>
        ))}
        <p className="ml-auto text-[15px] text-sub">
          Lunas di daftar ini: <span className="font-medium text-ok tabular-nums">{rupiah(total)}</span>
        </p>
      </div>

      <div className="overflow-x-auto rounded-[12px] border border-line bg-card">
        <table className="w-full min-w-[760px] text-left text-[14px]">
          <thead className="text-[13px] text-muted">
            <tr className="border-b border-line">
              <th className="px-5 py-3 font-medium">Order ID</th>
              <th className="px-3 py-3 font-medium">Pengguna</th>
              <th className="px-3 py-3 font-medium">Paket</th>
              <th className="px-3 py-3 text-right font-medium">Jumlah</th>
              <th className="px-3 py-3 font-medium">Metode</th>
              <th className="px-3 py-3 font-medium">Status</th>
              <th className="px-5 py-3 font-medium">Tanggal</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {txs.map((t) => (
              <tr key={t.id}>
                <td className="px-5 py-3 text-[13px] tabular-nums">{t.order_id}</td>
                <td className="px-3 py-3">{t.email}</td>
                <td className="px-3 py-3">{t.package_name} ({t.quota_amount}×)</td>
                <td className="px-3 py-3 text-right tabular-nums">{rupiah(t.amount)}</td>
                <td className="px-3 py-3 text-[13px] text-muted">{t.payment_type ?? "-"}</td>
                <td className="px-3 py-3">
                  <span className={`badge ${STATUS_LABEL[t.status].className}`}>
                    {STATUS_LABEL[t.status].text}
                  </span>
                </td>
                <td className="px-5 py-3 text-[13px] text-muted">{tanggal(t.paid_at ?? t.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {txs.length === 0 && <p className="px-5 py-6 text-sub">Belum ada transaksi.</p>}
      </div>
    </div>
  );
}
