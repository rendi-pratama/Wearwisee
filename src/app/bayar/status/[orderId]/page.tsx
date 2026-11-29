import Link from "next/link";
import { notFound } from "next/navigation";
import { one, type Transaction } from "@/lib/db";
import { rupiah, STATUS_LABEL, tanggal } from "@/lib/format";
import { paymentMode, syncWithMidtrans } from "@/lib/payment";
import { requireUser } from "@/lib/session";
import { AutoRefresh } from "./AutoRefresh";

export const metadata = { title: "Status Pembayaran — Wearwise" };

const COPY = {
  PAID: { title: "Pembayaran berhasil", text: "Kuota sudah otomatis ditambahkan ke akunmu." },
  PENDING: { title: "Menunggu pembayaran", text: "Selesaikan pembayaran. Halaman ini mengecek status otomatis setiap 5 detik." },
  EXPIRED: { title: "Pembayaran kedaluwarsa", text: "Batas waktu pembayaran habis. Silakan buat pesanan baru." },
  FAILED: { title: "Pembayaran dibatalkan", text: "Pesanan ini dibatalkan atau ditolak. Silakan buat pesanan baru." },
};

export default async function StatusPage({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  const user = await requireUser(`/bayar/status/${orderId}`);
  let tx = one<Transaction>("SELECT * FROM transactions WHERE order_id = ? AND user_id = ?", orderId, user.id);
  if (!tx) notFound();

  let syncError: string | null = null;
  if (tx.status === "PENDING" && paymentMode() === "midtrans") {
    try {
      await syncWithMidtrans(tx);
      tx = one<Transaction>("SELECT * FROM transactions WHERE order_id = ?", orderId)!;
    } catch (err) {
      console.error("[status] gagal cek Midtrans:", err);
      syncError = "Gagal menghubungi Midtrans. Akan dicoba lagi otomatis.";
    }
  }

  const copy = COPY[tx.status];
  const badge = STATUS_LABEL[tx.status];
  const quotaNow = one<{ quota: number }>("SELECT quota FROM users WHERE id = ?", user.id)!.quota;

  return (
    <div className="mx-auto max-w-lg px-4 py-10">
      {tx.status === "PENDING" && <AutoRefresh />}

      <div className="card p-6 text-center sm:p-8">
        <span className={`inline-block rounded-full px-3 py-1 text-[13px] font-semibold ${badge.className}`}>{badge.text}</span>
        <h1 className="mt-4 font-display text-[28px] font-bold leading-[34px]">{copy.title}</h1>
        <p className="mt-2 text-label-2">{copy.text}</p>
        {tx.status === "PAID" && (
          <p className="mt-6 font-display text-[64px] font-bold leading-[64px] tracking-[-1.5px] text-green tabular-nums">
            +{tx.quota_amount}
          </p>
        )}
        {syncError && <p className="mt-4 text-[13px] text-orange">{syncError}</p>}
      </div>

      <div className="card mt-3 divide-y divide-separator/60 px-6 text-[15px]">
        <div className="flex justify-between py-3"><span className="text-muted">Paket</span><span>{tx.package_name} ({tx.quota_amount}×)</span></div>
        <div className="flex justify-between py-3"><span className="text-muted">Total</span><span className="tabular-nums">{rupiah(tx.amount)}</span></div>
        <div className="flex justify-between py-3"><span className="text-muted">Order ID</span><span className="font-mono text-[13px]">{tx.order_id}</span></div>
        {tx.payment_type && <div className="flex justify-between py-3"><span className="text-muted">Metode</span><span>{tx.payment_type}</span></div>}
        <div className="flex justify-between py-3"><span className="text-muted">Dibuat</span><span>{tanggal(tx.created_at)}</span></div>
        <div className="flex justify-between py-3"><span className="text-muted">Sisa kuotamu</span><span className="font-semibold tabular-nums">{quotaNow}</span></div>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        {tx.status === "PAID" && <Link href="/cari" className="btn btn-primary flex-1">Mulai cari outfit</Link>}
        {tx.status === "PENDING" && paymentMode() === "simulasi" && (
          <Link href={`/bayar/simulasi/${tx.order_id}`} className="btn btn-primary flex-1">Lanjutkan pembayaran</Link>
        )}
        {(tx.status === "EXPIRED" || tx.status === "FAILED") && <Link href="/kuota" className="btn btn-primary flex-1">Buat pesanan baru</Link>}
        <Link href="/profil" className="btn btn-secondary flex-1">Riwayat pembelian</Link>
      </div>
    </div>
  );
}
