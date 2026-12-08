import { notFound, redirect } from "next/navigation";
import { one, type Transaction } from "@/lib/db";
import { rupiah } from "@/lib/format";
import { paymentMode } from "@/lib/payment";
import { requireUser } from "@/lib/session";
import { SubmitButton } from "@/components/SubmitButton";
import { Icon } from "@/components/Icon";
import { cancelOrderAction, simulatePayAction } from "../../actions";

export const metadata = { title: "Pembayaran (Simulasi) — Wearwise" };

const METHODS = [
  { value: "qris", label: "QRIS", note: "Scan dengan e-wallet atau m-banking apa pun, termasuk DANA" },
  { value: "gopay", label: "GoPay", note: "Diarahkan ke aplikasi Gojek" },
  { value: "dana", label: "DANA", note: "Bayar dengan saldo DANA" },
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
    <div className="container-page py-8">
      <p className="rounded-[8px] border border-warn/30 bg-warn/5 px-4 py-2.5 text-center text-[13px] font-medium text-warn">
        Mode simulasi: tidak ada uang yang ditarik
      </p>

      <h1 className="heading mt-6 text-[32px]">Pembayaran</h1>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_360px]">
        <form action={simulatePayAction}>
          <input type="hidden" name="orderId" value={tx.order_id} />
          <fieldset>
            <legend className="label">Pilih metode pembayaran</legend>
            <div className="divide-y divide-line overflow-hidden rounded-[12px] border border-line bg-card">
              {METHODS.map((m, i) => (
                <label key={m.value} className="flex cursor-pointer items-center gap-4 px-5 py-4 transition-colors hover:bg-mist has-[:checked]:bg-mist">
                  <input type="radio" name="method" value={m.value} defaultChecked={i === 0} className="h-5 w-5 accent-[#9a3b1b]" />
                  <span>
                    <span className="block text-[15px] font-medium">{m.label}</span>
                    <span className="block text-[13px] text-muted">{m.note}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <SubmitButton className="mt-6 w-full sm:w-auto sm:min-w-72" pendingText="Memproses pembayaran…">
            <Icon name="lock" size={16} />
            Bayar {rupiah(tx.amount)}
          </SubmitButton>
        </form>

        <aside className="h-fit rounded-[12px] border border-line bg-card p-6">
          <h2 className="text-[15px] font-medium">Ringkasan pesanan</h2>
          <dl className="mt-4 text-[14px]">
            <div className="flex justify-between border-b border-line py-2.5"><dt className="text-muted">Paket</dt><dd>{tx.package_name}</dd></div>
            <div className="flex justify-between border-b border-line py-2.5"><dt className="text-muted">Kuota</dt><dd className="tabular-nums">{tx.quota_amount} pencarian</dd></div>
            <div className="flex justify-between border-b border-line py-2.5"><dt className="text-muted">Order ID</dt><dd className="text-[12px] tabular-nums">{tx.order_id}</dd></div>
            <div className="flex items-baseline justify-between pt-4"><dt className="font-medium">Total</dt><dd className="text-[22px] font-medium tabular-nums">{rupiah(tx.amount)}</dd></div>
          </dl>
          <form action={cancelOrderAction} className="mt-6">
            <input type="hidden" name="orderId" value={tx.order_id} />
            <button className="text-[13px] text-sale underline decoration-1 hover:decoration-2">Batalkan pesanan</button>
          </form>
        </aside>
      </div>
    </div>
  );
}
