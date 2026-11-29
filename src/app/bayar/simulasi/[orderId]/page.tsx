import { notFound, redirect } from "next/navigation";
import { one, type Transaction } from "@/lib/db";
import { rupiah } from "@/lib/format";
import { paymentMode } from "@/lib/payment";
import { requireUser } from "@/lib/session";
import { SubmitButton } from "@/components/SubmitButton";
import { cancelOrderAction, simulatePayAction } from "../../actions";

export const metadata = { title: "Pembayaran (Simulasi) — Wearwise" };

const METHODS = [
  { value: "qris", label: "QRIS", note: "Scan dengan aplikasi e-wallet atau m-banking apa pun, termasuk DANA" },
  { value: "gopay", label: "GoPay", note: "Diarahkan ke aplikasi Gojek" },
  { value: "dana", label: "DANA", note: "Bayar lewat saldo DANA" },
  { value: "shopeepay", label: "ShopeePay", note: "Diarahkan ke aplikasi Shopee" },
  { value: "bank_transfer", label: "Transfer Bank", note: "Virtual Account BCA, BNI, BRI, Mandiri" },
];

export default async function SimulasiPage({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  const user = await requireUser(`/bayar/simulasi/${orderId}`);
  if (paymentMode() !== "simulasi") notFound();

  const tx = one<Transaction>("SELECT * FROM transactions WHERE order_id = ? AND user_id = ?", orderId, user.id);
  if (!tx) notFound();
  if (tx.status !== "PENDING") redirect(`/bayar/status/${orderId}`);

  return (
    <div className="mx-auto max-w-lg px-4 py-10">
      <p className="rounded-[10px] bg-orange/15 px-4 py-2 text-center text-[13px] font-semibold text-orange">
        MODE SIMULASI · tidak ada uang yang ditarik
      </p>

      <div className="card mt-4 p-6">
        <p className="text-[15px] text-label-2">Total pembayaran</p>
        <p className="font-display text-[40px] font-bold tabular-nums">{rupiah(tx.amount)}</p>
        <div className="mt-3 divide-y divide-separator/60 text-[15px]">
          <div className="flex justify-between py-2"><span className="text-muted">Paket</span><span>{tx.package_name} ({tx.quota_amount}×)</span></div>
          <div className="flex justify-between py-2"><span className="text-muted">Order ID</span><span className="font-mono text-[13px]">{tx.order_id}</span></div>
        </div>
      </div>

      <form action={simulatePayAction} className="card mt-3 p-6">
        <input type="hidden" name="orderId" value={tx.order_id} />
        <fieldset>
          <legend className="label">Pilih metode pembayaran</legend>
          <div className="mt-2 divide-y divide-separator/60 overflow-hidden rounded-[14px] bg-card-2">
            {METHODS.map((m, i) => (
              <label key={m.value} className="flex cursor-pointer items-center gap-3 px-4 py-3 transition hover:bg-[#3a3a3c]">
                <input type="radio" name="method" value={m.value} defaultChecked={i === 0} className="h-5 w-5 accent-[#0a84ff]" />
                <span>
                  <span className="block font-semibold">{m.label}</span>
                  <span className="block text-[13px] text-muted">{m.note}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <SubmitButton className="mt-5 w-full" pendingText="Memproses pembayaran…">
          Bayar {rupiah(tx.amount)}
        </SubmitButton>
      </form>

      <form action={cancelOrderAction} className="mt-3 text-center">
        <input type="hidden" name="orderId" value={tx.order_id} />
        <button className="text-[15px] text-red hover:underline">Batalkan pesanan</button>
      </form>
    </div>
  );
}
