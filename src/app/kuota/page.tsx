import Link from "next/link";
import { all, type Package } from "@/lib/db";
import { rupiah } from "@/lib/format";
import { paymentMode } from "@/lib/payment";
import { requireUser } from "@/lib/session";
import { Icon } from "@/components/Icon";
import { BuyButton } from "./BuyButton";

export const metadata = { title: "Beli Kuota — Wearwise" };

const METHODS = ["QRIS", "GoPay", "DANA (via QRIS)", "ShopeePay", "Transfer Bank (VA)"];

export default async function KuotaPage() {
  const user = await requireUser("/kuota");
  const packages = all<Package>("SELECT * FROM packages WHERE is_active = 1 ORDER BY price");
  const mode = paymentMode();

  return (
    <div className="container-page py-8">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-[13px] text-muted">
        <Link href="/" className="hover:text-ink hover:underline">Beranda</Link>
        <Icon name="chevronRight" size={14} />
        <span className="text-ink">Beli kuota</span>
      </nav>

      <div className="mt-5 flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="heading text-[32px] sm:text-[40px]">Tambah kuota pencarian</h1>
          <p className="mt-2 text-[16px] text-sub">Kuota masuk otomatis setelah pembayaran terkonfirmasi</p>
        </div>
        <p className="text-[15px]">
          Sisa kuotamu:{" "}
          <strong className={`font-display text-[28px] font-medium tabular-nums ${user.quota > 0 ? "text-ink" : "text-sale"}`}>{user.quota}</strong>
        </p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="grid gap-4 md:grid-cols-2">
          {packages.map((p, i) => {
            const best = i === packages.length - 1;
            return (
              <div key={p.id} className={`flex flex-col rounded-[12px] border bg-card p-6 sm:p-8 ${best ? "border-soga/40" : "border-line"}`}>
                <div className="flex items-center justify-between">
                  <h2 className="text-[15px] font-medium">{p.name}</h2>
                  {best && <span className="badge bg-soga/10 text-soga">Paling hemat</span>}
                </div>
                <p className="heading mt-6 text-[56px] leading-none tabular-nums">{p.quota_amount}×</p>
                <p className="mt-1 text-[14px] text-sub">pencarian outfit</p>
                <div className="mt-6 border-t border-line pt-4">
                  <p className="text-[24px] font-medium tabular-nums">{rupiah(p.price)}</p>
                  <p className="text-[13px] text-muted">{rupiah(Math.round(p.price / p.quota_amount))} per pencarian</p>
                </div>
                <BuyButton packageId={p.id} highlight={best} />
              </div>
            );
          })}
        </div>

        <aside className="h-fit rounded-[12px] border border-line bg-card p-6">
          <h2 className="flex items-center gap-2 text-[15px] font-medium">
            <Icon name="lock" size={18} />
            Pembayaran
          </h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {METHODS.map((m) => (
              <li key={m} className="rounded-[6px] border border-line px-2 py-1 text-[13px] text-sub">{m}</li>
            ))}
          </ul>
          <p className="mt-5 text-[13px] leading-5 text-sub">
            {mode === "simulasi"
              ? "Mode simulasi aktif: pembayaran tidak sungguhan, cocok untuk demo tanpa internet."
              : "Midtrans Sandbox aktif: kamu diarahkan ke halaman pembayaran Midtrans (uang tidak sungguhan)."}
          </p>
        </aside>
      </div>
    </div>
  );
}
