import { one, run, type Transaction } from "@/lib/db";
import { rupiah } from "@/lib/format";
import { paymentMode } from "@/lib/payment";
import { qrisTokenOk } from "@/lib/qris";
import { SubmitButton } from "@/components/SubmitButton";
import { Icon } from "@/components/Icon";
import { qrisPayAction } from "../../actions";

export const metadata = { title: "Bayar QRIS (Simulasi) — Wearwise", robots: { index: false } };

/**
 * Halaman yang terbuka di HP setelah QR discan. Tidak perlu login; akses dibuktikan oleh token di QR.
 * Membuka halaman ini menandai QR sudah discan; pembayaran baru diterima setelah tombol Bayar ditekan.
 */
export default async function QrisPage({
  params,
  searchParams,
}: {
  params: Promise<{ orderId: string }>;
  searchParams: Promise<{ t?: string }>;
}) {
  const { orderId } = await params;
  const { t = "" } = await searchParams;

  const valid = paymentMode() === "simulasi" && qrisTokenOk(orderId, t);
  const tx = valid ? one<Transaction>("SELECT * FROM transactions WHERE order_id = ?", orderId) : undefined;

  if (!tx) {
    return (
      <Shell>
        <Status icon="x" tone="bg-sale text-paper" title="QR tidak valid" text="Kode QR ini tidak dikenali. Scan ulang QR di halaman pembayaran." />
      </Shell>
    );
  }

  if (tx.status === "PENDING" && !tx.qris_scanned_at) {
    run("UPDATE transactions SET qris_scanned_at = datetime('now') WHERE order_id = ? AND qris_scanned_at IS NULL", orderId);
  }

  if (tx.status === "PAID") {
    return (
      <Shell>
        <Status icon="check" tone="bg-ok text-paper" title="Pembayaran berhasil" text="Kembali ke laptop: halaman pembayaran berpindah otomatis dan kuota sudah ditambahkan." />
        <Summary tx={tx} />
      </Shell>
    );
  }

  if (tx.status !== "PENDING") {
    return (
      <Shell>
        <Status icon="x" tone="bg-mist text-muted" title="Pesanan sudah ditutup" text="Pesanan ini dibatalkan atau kedaluwarsa. Buat pesanan baru di laptop." />
      </Shell>
    );
  }

  return (
    <Shell>
      <p className="text-center text-[13px] text-muted">Bayar ke</p>
      <p className="mt-1 text-center text-[18px] font-medium">Wearwise</p>
      <p className="mt-6 text-center text-[13px] text-muted">Total pembayaran</p>
      <p className="mt-1 text-center text-[34px] font-medium tabular-nums">{rupiah(tx.amount)}</p>
      <Summary tx={tx} />
      <form action={qrisPayAction} className="mt-8">
        <input type="hidden" name="orderId" value={tx.order_id} />
        <input type="hidden" name="t" value={t} />
        <SubmitButton className="w-full" pendingText="Memproses…">
          <Icon name="lock" size={16} />
          Bayar {rupiah(tx.amount)}
        </SubmitButton>
      </form>
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-[420px] px-5 py-8">
      <p className="rounded-[8px] border border-warn/30 bg-warn/5 px-4 py-2.5 text-center text-[13px] font-medium text-warn">
        QRIS simulasi: tidak ada uang yang ditarik
      </p>
      <div className="mt-6 rounded-[16px] border border-line bg-card p-6">{children}</div>
    </div>
  );
}

function Status({ icon, tone, title, text }: { icon: "check" | "x"; tone: string; title: string; text: string }) {
  return (
    <div className="text-center">
      <span className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full ${tone}`}>
        <Icon name={icon} size={26} />
      </span>
      <h1 className="heading mt-5 text-[24px]">{title}</h1>
      <p className="mt-2 text-[14px] leading-[22px] text-sub">{text}</p>
    </div>
  );
}

function Summary({ tx }: { tx: Transaction }) {
  return (
    <dl className="mt-6 border-t border-line text-[14px]">
      <div className="flex justify-between border-b border-line py-2.5"><dt className="text-muted">Paket</dt><dd>{tx.package_name}</dd></div>
      <div className="flex justify-between border-b border-line py-2.5"><dt className="text-muted">Kuota</dt><dd className="tabular-nums">{tx.quota_amount} pencarian</dd></div>
      <div className="flex justify-between gap-4 py-2.5"><dt className="text-muted">Order ID</dt><dd className="break-all text-right text-[12px] tabular-nums">{tx.order_id}</dd></div>
    </dl>
  );
}
