import { randomUUID } from "node:crypto";
import { one, run, transaction, type Package, type Transaction, type TxStatus, type User } from "./db";

/*
 * Pembayaran kuota.
 * - PAYMENT_MODE=simulasi : halaman bayar palsu di aplikasi ini (tanpa internet).
 * - PAYMENT_MODE=midtrans : Midtrans Snap Sandbox (uang tidak sungguhan).
 *
 * Karena aplikasi hanya berjalan di localhost, Midtrans tidak bisa mengirim webhook ke sini.
 * Jadi server KITA yang bertanya status transaksi ke API Midtrans (lihat syncWithMidtrans).
 */

export type PaymentMode = "simulasi" | "midtrans";

export function paymentMode(): PaymentMode {
  return process.env.PAYMENT_MODE === "midtrans" ? "midtrans" : "simulasi";
}

const SNAP_URL = "https://app.sandbox.midtrans.com/snap/v1/transactions";
const STATUS_URL = (orderId: string) => `https://api.sandbox.midtrans.com/v2/${orderId}/status`;

function authHeader(): string {
  const key = process.env.MIDTRANS_SERVER_KEY;
  if (!key) throw new Error("MIDTRANS_SERVER_KEY belum diisi di .env.");
  return "Basic " + Buffer.from(key + ":").toString("base64");
}

/** Buat transaksi baru berstatus PENDING. Harga & kuota disalin agar riwayat tidak berubah saat harga paket diubah. */
export function createOrder(user: User, pkg: Package): Transaction {
  const orderId = `WW-${Date.now()}-${randomUUID().slice(0, 6).toUpperCase()}`;
  return one<Transaction>(
    `INSERT INTO transactions (order_id, user_id, package_id, package_name, quota_amount, amount)
     VALUES (?, ?, ?, ?, ?, ?) RETURNING *`,
    orderId,
    user.id,
    pkg.id,
    pkg.name,
    pkg.quota_amount,
    pkg.price,
  )!;
}

/** Mulai pembayaran, kembalikan URL tujuan (halaman simulasi atau halaman Snap Midtrans). */
export async function startPayment(tx: Transaction, user: User): Promise<string> {
  if (paymentMode() === "simulasi") return `/bayar/simulasi/${tx.order_id}`;

  const appUrl = process.env.APP_URL ?? "http://localhost:3000";
  const res = await fetch(SNAP_URL, {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json", Authorization: authHeader() },
    body: JSON.stringify({
      transaction_details: { order_id: tx.order_id, gross_amount: tx.amount },
      item_details: [{ id: `PKG-${tx.package_id}`, price: tx.amount, quantity: 1, name: tx.package_name }],
      customer_details: { first_name: user.name, email: user.email },
      callbacks: { finish: `${appUrl}/bayar/status/${tx.order_id}` },
    }),
  });
  const data = (await res.json()) as { redirect_url?: string; error_messages?: string[] };
  if (!res.ok || !data.redirect_url) {
    console.error("[midtrans] gagal membuat transaksi", res.status, data);
    throw new Error("Gagal membuat transaksi di Midtrans: " + (data.error_messages?.join(", ") ?? res.status));
  }
  return data.redirect_url;
}

/**
 * Tandai lunas + tambah kuota, dalam SATU transaksi database.
 * Status hanya berubah jika sebelumnya PENDING, jadi dipanggil berkali-kali pun kuota hanya bertambah sekali.
 * Mengembalikan true jika baru saja ditandai lunas oleh panggilan ini.
 */
export function markPaid(orderId: string, paymentType: string): boolean {
  return transaction(() => {
    const tx = one<{ user_id: number; quota_amount: number }>(
      `UPDATE transactions SET status = 'PAID', payment_type = ?, paid_at = datetime('now')
       WHERE order_id = ? AND status = 'PENDING'
       RETURNING user_id, quota_amount`,
      paymentType,
      orderId,
    );
    if (!tx) return false;
    run("UPDATE users SET quota = quota + ? WHERE id = ?", tx.quota_amount, tx.user_id);
    return true;
  });
}

/** Tutup transaksi yang gagal/kedaluwarsa (hanya jika masih PENDING). */
export function markClosed(orderId: string, status: "EXPIRED" | "FAILED"): void {
  run("UPDATE transactions SET status = ? WHERE order_id = ? AND status = 'PENDING'", status, orderId);
}

type MidtransStatus = {
  status_code: string;
  transaction_status?: string;
  fraud_status?: string;
  gross_amount?: string;
  payment_type?: string;
};

/** Tanya status ke Midtrans lalu perbarui database. Mengembalikan status terbaru. */
export async function syncWithMidtrans(tx: Transaction): Promise<TxStatus> {
  if (tx.status !== "PENDING") return tx.status;

  const res = await fetch(STATUS_URL(tx.order_id), {
    headers: { Accept: "application/json", Authorization: authHeader() },
    cache: "no-store",
  });
  const data = (await res.json()) as MidtransStatus;

  // 404 = pengguna belum memilih metode pembayaran di halaman Snap.
  if (data.status_code === "404" || !data.transaction_status) return "PENDING";

  // Jangan percaya begitu saja: nominal harus sama dengan yang kita simpan.
  if (data.gross_amount && Math.round(parseFloat(data.gross_amount)) !== tx.amount) {
    console.error("[midtrans] nominal tidak cocok", tx.order_id, data.gross_amount, tx.amount);
    markClosed(tx.order_id, "FAILED");
    return "FAILED";
  }

  const s = data.transaction_status;
  if (s === "settlement" || (s === "capture" && data.fraud_status === "accept")) {
    markPaid(tx.order_id, data.payment_type ?? "midtrans");
    return "PAID";
  }
  if (s === "expire") {
    markClosed(tx.order_id, "EXPIRED");
    return "EXPIRED";
  }
  if (s === "cancel" || s === "deny" || s === "failure") {
    markClosed(tx.order_id, "FAILED");
    return "FAILED";
  }
  return "PENDING";
}
