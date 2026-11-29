"use server";

import { redirect } from "next/navigation";
import { one, type Package } from "@/lib/db";
import { createOrder, startPayment } from "@/lib/payment";
import { requireUser } from "@/lib/session";

export type BuyState = { error?: string } | undefined;

export async function buyAction(_prev: BuyState, formData: FormData): Promise<BuyState> {
  const user = await requireUser("/kuota");
  const pkg = one<Package>("SELECT * FROM packages WHERE id = ? AND is_active = 1", Number(formData.get("packageId")));
  if (!pkg) return { error: "Paket tidak ditemukan atau sudah tidak dijual." };

  const tx = createOrder(user, pkg);
  let url: string;
  try {
    url = await startPayment(tx, user);
  } catch (err) {
    console.error("[kuota] gagal memulai pembayaran:", err);
    return { error: err instanceof Error ? err.message : "Gagal memulai pembayaran." };
  }
  // redirect() dipanggil di luar try/catch karena ia bekerja dengan melempar error khusus.
  redirect(url);
}
