import { all, type Package } from "@/lib/db";
import { rupiah } from "@/lib/format";
import { paymentMode } from "@/lib/payment";
import { requireUser } from "@/lib/session";
import { BuyButton } from "./BuyButton";

export const metadata = { title: "Beli Kuota — Wearwise" };

const METHODS = ["QRIS", "GoPay", "DANA (via QRIS)", "ShopeePay", "Transfer Bank (VA)"];

export default async function KuotaPage() {
  const user = await requireUser("/kuota");
  const packages = all<Package>("SELECT * FROM packages WHERE is_active = 1 ORDER BY price");
  const mode = paymentMode();

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <p className="eyebrow">Kuota</p>
      <h1 className="mt-1 font-display text-[34px] font-bold leading-[41px]">Tambah kuota pencarian</h1>

      <div className="mt-6 grid gap-3 sm:grid-cols-[auto_1fr]">
        <div className="card p-6">
          <p className="text-[15px] text-label-2">Sisa kuotamu</p>
          <p className={`font-display text-[64px] font-bold leading-[64px] tracking-[-1.5px] tabular-nums ${user.quota > 0 ? "text-blue" : "text-red"}`}>
            {user.quota}
          </p>
        </div>
        <div className="card p-6">
          <p className="text-[15px] text-label-2">Metode pembayaran</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {METHODS.map((m) => <span key={m} className="chip">{m}</span>)}
          </div>
          <p className="mt-4 text-[13px] text-muted">
            {mode === "simulasi"
              ? "Mode simulasi aktif: pembayaran tidak sungguhan, cocok untuk demo tanpa internet."
              : "Midtrans Sandbox aktif: kamu diarahkan ke halaman pembayaran Midtrans (uang tidak sungguhan)."}
          </p>
        </div>
      </div>

      <div className="mt-3 grid gap-3 md:grid-cols-2">
        {packages.map((p, i) => {
          const highlight = i === packages.length - 1;
          return (
            <div key={p.id} className={`rounded-[22px] p-6 sm:p-8 ${highlight ? "bg-blue" : "bg-card"}`}>
              {highlight && <p className="text-[13px] font-semibold uppercase tracking-[0.2px] text-white/80">Paling hemat</p>}
              <h2 className="mt-1 text-[22px] font-semibold">{p.name}</h2>
              <p className="mt-4 font-display text-[56px] font-bold leading-[60px] tabular-nums">{p.quota_amount}×</p>
              <p className={highlight ? "text-white/80" : "text-label-2"}>pencarian outfit</p>
              <p className="mt-5 text-[28px] font-bold">{rupiah(p.price)}</p>
              <p className={`text-[13px] ${highlight ? "text-white/70" : "text-muted"}`}>
                {rupiah(Math.round(p.price / p.quota_amount))} per pencarian
              </p>
              <BuyButton packageId={p.id} highlight={highlight} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
