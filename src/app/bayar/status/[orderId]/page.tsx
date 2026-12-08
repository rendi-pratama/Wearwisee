import Link from "next/link";
import { notFound } from "next/navigation";
import { one, type Transaction } from "@/lib/db";
import { rupiah, STATUS_LABEL, tanggal } from "@/lib/format";
import { paymentMode, syncWithMidtrans } from "@/lib/payment";
import { requireUser } from "@/lib/session";
import { Icon, type IconName } from "@/components/Icon";
import { AutoRefresh } from "@/components/AutoRefresh";

export const metadata = { title: "Status Pembayaran — Wearwise" };

const COPY: Record<Transaction["status"], { title: string; text: string; icon: IconName; tone: string }> = {
  PAID: { title: "Pembayaran berhasil", text: "Kuota sudah otomatis ditambahkan ke akunmu.", icon: "check", tone: "bg-ok text-paper" },
  PENDING: { title: "Menunggu pembayaran", text: "Selesaikan pembayaran. Halaman ini mengecek status otomatis setiap 5 detik.", icon: "clock", tone: "bg-warn text-paper" },
  EXPIRED: { title: "Pembayaran kedaluwarsa", text: "Batas waktu pembayaran habis. Silakan buat pesanan baru.", icon: "clock", tone: "bg-mist text-muted" },
  FAILED: { title: "Pesanan dibatalkan", text: "Pesanan ini dibatalkan atau ditolak. Silakan buat pesanan baru.", icon: "x", tone: "bg-sale text-paper" },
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
    <div className="container-page max-w-[640px] py-12">
      {tx.status === "PENDING" && <AutoRefresh />}

      <div className="text-center">
        <span className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full ${copy.tone}`}>
          <Icon name={copy.icon} size={26} />
        </span>
        <h1 className="heading mt-5 text-[32px]">{copy.title}</h1>
        <p className="mt-2 text-[15px] text-sub">{copy.text}</p>
        {tx.status === "PAID" && (
          <p className="mt-4 text-[18px]">
            <strong className="font-medium tabular-nums">+{tx.quota_amount}</strong> pencarian ditambahkan
          </p>
        )}
        {syncError && <p className="mt-3 text-[13px] text-warn">{syncError}</p>}
      </div>

      <dl className="mt-10 border-t border-line text-[14px]">
        {[
          ["Status", <span key="s" className={`badge ${badge.className}`}>{badge.text}</span>],
          ["Paket", `${tx.package_name} (${tx.quota_amount}×)`],
          ["Total", rupiah(tx.amount)],
          ["Order ID", tx.order_id],
          ...(tx.payment_type ? [["Metode", tx.payment_type]] : []),
          ["Dibuat", tanggal(tx.created_at)],
          ["Sisa kuotamu", String(quotaNow)],
        ].map(([k, v]) => (
          <div key={String(k)} className="flex items-center justify-between border-b border-line py-3">
            <dt className="text-muted">{k}</dt>
            <dd className="tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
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
