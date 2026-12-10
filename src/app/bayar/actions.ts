"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { one, type Transaction } from "@/lib/db";
import { markClosed, markPaid, paymentMode } from "@/lib/payment";
import { qrisTokenOk } from "@/lib/qris";
import { requireUser } from "@/lib/session";

/** QRIS tidak ada di sini: QRIS hanya bisa dibayar dari HP lewat qrisPayAction. */
const METHODS = ["gopay", "dana", "shopeepay", "bank_transfer"];

/** Ambil transaksi milik user yang sedang login; selain itu ditolak. */
async function ownTransaction(orderId: string): Promise<Transaction> {
  const user = await requireUser(`/bayar/status/${orderId}`);
  const tx = one<Transaction>("SELECT * FROM transactions WHERE order_id = ? AND user_id = ?", orderId, user.id);
  if (!tx) redirect("/kuota");
  return tx;
}

export async function simulatePayAction(formData: FormData) {
  const orderId = String(formData.get("orderId"));
  await ownTransaction(orderId);
  // Pembayaran palsu hanya boleh saat mode simulasi, agar tidak bisa dipakai untuk kuota gratis di mode Midtrans.
  if (paymentMode() !== "simulasi") redirect(`/bayar/status/${orderId}`);

  const method = String(formData.get("method"));
  if (!METHODS.includes(method)) redirect(`/bayar/simulasi/${orderId}?metode=qris`);
  markPaid(orderId, `simulasi:${method}`);
  revalidatePath("/", "layout");
  redirect(`/bayar/status/${orderId}`);
}

export async function cancelOrderAction(formData: FormData) {
  const orderId = String(formData.get("orderId"));
  await ownTransaction(orderId);
  markClosed(orderId, "FAILED");
  redirect(`/bayar/status/${orderId}`);
}

/**
 * Bayar QRIS simulasi dari HP. Tidak perlu login: yang membuktikan adalah token di QR,
 * yang hanya tampil di halaman pembayaran milik pemesan.
 */
export async function qrisPayAction(formData: FormData) {
  const orderId = String(formData.get("orderId"));
  const token = String(formData.get("t"));
  if (paymentMode() !== "simulasi" || !qrisTokenOk(orderId, token)) redirect(`/bayar/qris/${encodeURIComponent(orderId)}?t=salah`);
  markPaid(orderId, "simulasi:qris");
  revalidatePath("/", "layout");
  redirect(`/bayar/qris/${encodeURIComponent(orderId)}?t=${encodeURIComponent(token)}`);
}
