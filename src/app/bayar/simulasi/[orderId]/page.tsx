import Link from "next/link";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { one, type Transaction } from "@/lib/db";
import { rupiah } from "@/lib/format";
import { paymentMode } from "@/lib/payment";
import { phoneBaseUrl, qrisUrl, qrSvg } from "@/lib/qris";
import { requireUser } from "@/lib/session";
import { AutoRefresh } from "@/components/AutoRefresh";
import { SubmitButton } from "@/components/SubmitButton";
import { Icon } from "@/components/Icon";
import { cancelOrderAction, simulatePayAction } from "../../actions";

export const metadata = { title: "Pembayaran (Simulasi) — Wearwise" };

const METHODS = [
  { value: "qris", label: "QRIS", note: "Scan QR dengan kamera HP" },
  { value: "gopay", label: "GoPay", note: "Diarahkan ke aplikasi Gojek" },
  { value: "dana", label: "DANA", note: "Bayar dengan saldo DANA" },
  { value: "shopeepay", label: "ShopeePay", note: "Diarahkan ke aplikasi Shopee" },
  { value: "bank_transfer", label: "Transfer Bank", note: "Virtual Account BCA, BNI, BRI, Mandiri" },
];

export default async function SimulasiPage({
  params,
  searchParams,
}: {
  params: Promise<{ orderId: string }>;
  searchParams: Promise<{ metode?: string }>;
}) {
  const { orderId } = await params;
  const { metode } = await searchParams;
  const user = await requireUser(`/bayar/simulasi/${orderId}`);
  if (paymentMode() !== "simulasi") notFound();

  const tx = one<Transaction>("SELECT * FROM transactions WHERE order_id = ? AND user_id = ?", orderId, user.id);
  if (!tx) notFound();
  // Dicek ulang setiap AutoRefresh: begitu dibayar dari HP, halaman ini pindah ke status.
  if (tx.status !== "PENDING") redirect(`/bayar/status/${orderId}`);

  const method = METHODS.find((m) => m.value === metode)?.value ?? "qris";

  let qr: { svg: string; url: string } | null = null;
  if (method === "qris") {
    const h = await headers();
    const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
    const proto = h.get("x-forwarded-proto") ?? "http";
    const url = qrisUrl(phoneBaseUrl(host, proto), tx.order_id);
    qr = { svg: await qrSvg(url), url };
  }

  return (
    <div className="container-page py-8">
      <p className="rounded-[8px] border border-warn/30 bg-warn/5 px-4 py-2.5 text-center text-[13px] font-medium text-warn">
        Mode simulasi: tidak ada uang yang ditarik
      </p>

      <h1 className="heading mt-6 text-[28px] sm:text-[32px]">Pembayaran</h1>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="min-w-0">
          <p className="label">Pilih metode pembayaran</p>
          <ul className="divide-y divide-line overflow-hidden rounded-[12px] border border-line bg-card" role="radiogroup">
            {METHODS.map((m) => {
              const active = m.value === method;
              return (
                <li key={m.value}>
                  <Link
                    href={`/bayar/simulasi/${tx.order_id}?metode=${m.value}`}
                    replace
                    scroll={false}
                    role="radio"
                    aria-checked={active}
                    className={`flex items-center gap-4 px-5 py-4 transition-colors hover:bg-mist ${active ? "bg-mist" : ""}`}
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${active ? "border-soga" : "border-line-strong"}`}
                      aria-hidden
                    >
                      {active && <span className="h-2.5 w-2.5 rounded-full bg-soga" />}
                    </span>
                    <span>
                      <span className="block text-[15px] font-medium">{m.label}</span>
                      <span className="block text-[13px] text-muted">{m.note}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>

          {qr ? (
            <section className="mt-6 rounded-[12px] border border-line bg-card p-5 sm:p-6" aria-live="polite">
              {/* Cek status tiap 2 detik selama 10 menit: pembayaran dari HP langsung terlihat. */}
              <AutoRefresh seconds={2} maxTries={300} />
              <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
                <div
                  className="w-[220px] shrink-0 overflow-hidden rounded-[8px] bg-white p-2 [&_svg]:block [&_svg]:h-auto [&_svg]:w-full"
                  role="img"
                  aria-label="Kode QR pembayaran"
                  dangerouslySetInnerHTML={{ __html: qr.svg }}
                />
                <div className="min-w-0 text-center sm:text-left">
                  <p className="text-[13px] text-muted">Total</p>
                  <p className="text-[26px] font-medium tabular-nums">{rupiah(tx.amount)}</p>
                  {tx.qris_scanned_at ? (
                    <p className="mt-3 inline-flex items-center gap-2 text-[14px] font-medium text-ok">
                      <Icon name="check" size={16} />
                      QR sudah discan. Selesaikan pembayaran di HP
                    </p>
                  ) : (
                    <p className="mt-3 inline-flex items-center gap-2 text-[14px] text-sub">
                      <span className="h-2 w-2 animate-pulse rounded-full bg-warn" aria-hidden />
                      Menunggu scan dari HP
                    </p>
                  )}
                  <ol className="mt-4 list-decimal space-y-1 pl-5 text-left text-[13px] leading-[20px] text-sub">
                    <li>Buka kamera HP dan arahkan ke QR</li>
                    <li>Ketuk tautan yang muncul</li>
                    <li>Tekan Bayar di HP. Halaman ini berpindah otomatis</li>
                  </ol>
                  <p className="mt-4 text-[12px] leading-[18px] text-muted">
                    HP dan laptop harus tersambung ke Wi-Fi yang sama. Alamat QR:{" "}
                    <span className="break-all font-mono">{qr.url.split("?")[0]}</span>
                  </p>
                </div>
              </div>
            </section>
          ) : (
            <form action={simulatePayAction}>
              <input type="hidden" name="orderId" value={tx.order_id} />
              <input type="hidden" name="method" value={method} />
              <SubmitButton className="mt-6 w-full sm:w-auto sm:min-w-72" pendingText="Memproses pembayaran…">
                <Icon name="lock" size={16} />
                Bayar {rupiah(tx.amount)}
              </SubmitButton>
            </form>
          )}
        </div>

        <aside className="h-fit rounded-[12px] border border-line bg-card p-6">
          <h2 className="text-[15px] font-medium">Ringkasan pesanan</h2>
          <dl className="mt-4 text-[14px]">
            <div className="flex justify-between border-b border-line py-2.5"><dt className="text-muted">Paket</dt><dd>{tx.package_name}</dd></div>
            <div className="flex justify-between border-b border-line py-2.5"><dt className="text-muted">Kuota</dt><dd className="tabular-nums">{tx.quota_amount} pencarian</dd></div>
            <div className="flex justify-between gap-4 border-b border-line py-2.5"><dt className="text-muted">Order ID</dt><dd className="break-all text-right text-[12px] tabular-nums">{tx.order_id}</dd></div>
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
