"use server";

import fs from "node:fs";
import { randomInt } from "node:crypto";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { all, one, run, transaction, type User } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { markClosed, markPaid } from "@/lib/payment";
import { filePath } from "@/lib/tryon";
import { logAdmin, setSetting } from "@/lib/settings";
import { rupiah } from "@/lib/format";

/*
 * Setiap aksi admin memanggil requireAdmin() sendiri: Server Action bisa dipanggil langsung,
 * tidak hanya dari halaman admin. Setiap aksi juga dicatat di admin_logs.
 */

export type ActionState = { ok?: string; error?: string; password?: string } | undefined;

const UserId = z.coerce.number().int().positive();

/**
 * Angka yang diketik bebas (hukum Postel): "Rp 15.000", "15.000", atau "15000" semuanya dibaca 15000.
 * Hanya angka yang diambil; teks kosong dibiarkan kosong agar pesan "wajib diisi" tetap muncul.
 */
const looseInt = (schema: z.ZodNumber) =>
  z.preprocess((v) => {
    if (typeof v !== "string") return v;
    const digits = v.replace(/[^0-9]/g, "");
    return digits === "" ? undefined : Number(digits);
  }, schema);

function targetUser(id: number): User {
  const u = one<User>("SELECT * FROM users WHERE id = ?", id);
  if (!u) throw new Error("Pengguna tidak ditemukan");
  return u;
}

function refreshUser(id: number) {
  revalidatePath("/admin", "layout");
  revalidatePath(`/admin/pengguna/${id}`);
}

/* ---------- Pengguna ---------- */

const QuotaSchema = z.object({
  userId: UserId,
  mode: z.enum(["tambah", "kurangi", "setel"]),
  amount: looseInt(z.number({ message: "Isi jumlah kuota" }).int("Jumlah harus bilangan bulat").min(0).max(100000)),
  note: z.string().trim().max(120).optional(),
});

export async function adjustQuotaAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const parsed = QuotaSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { userId, mode, amount, note } = parsed.data;
  if (mode !== "setel" && amount === 0) return { error: "Jumlah minimal 1" };

  const u = targetUser(userId);
  const after = transaction(() => {
    const sql =
      mode === "tambah"
        ? "UPDATE users SET quota = quota + ? WHERE id = ? RETURNING quota"
        : mode === "kurangi"
          ? "UPDATE users SET quota = MAX(0, quota - ?) WHERE id = ? RETURNING quota"
          : "UPDATE users SET quota = ? WHERE id = ? RETURNING quota";
    return one<{ quota: number }>(sql, amount, userId)!.quota;
  });
  const label = mode === "tambah" ? `+${amount}` : mode === "kurangi" ? `−${amount}` : `setel ke ${amount}`;
  logAdmin(admin, "Ubah kuota", {
    target: u.email,
    userId,
    detail: `${label} (${u.quota} → ${after})${note ? `, catatan: ${note}` : ""}`,
  });
  refreshUser(userId);
  return { ok: `Kuota sekarang ${after}` };
}

/** Huruf dan angka yang tidak mudah tertukar (tanpa 0/O, 1/l/I). */
const PASS_CHARS = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export async function resetPasswordAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const userId = UserId.parse(formData.get("userId"));
  const u = targetUser(userId);
  const password = Array.from({ length: 10 }, () => PASS_CHARS[randomInt(PASS_CHARS.length)]).join("");
  run("UPDATE users SET password_hash = ? WHERE id = ?", await bcrypt.hash(password, 10), userId);
  logAdmin(admin, "Reset password", { target: u.email, userId });
  refreshUser(userId);
  // Password sementara hanya ditampilkan sekali di layar admin, tidak disimpan dalam bentuk asli.
  return { ok: "Password baru dibuat", password };
}

export async function setRoleAction(formData: FormData) {
  const admin = await requireAdmin();
  const userId = UserId.parse(formData.get("userId"));
  const role = z.enum(["USER", "ADMIN"]).parse(formData.get("role"));
  if (userId === admin.id) return; // admin tidak bisa menurunkan perannya sendiri
  const u = targetUser(userId);
  run("UPDATE users SET role = ? WHERE id = ?", role, userId);
  logAdmin(admin, role === "ADMIN" ? "Jadikan admin" : "Jadikan pengguna biasa", { target: u.email, userId });
  refreshUser(userId);
}

export async function setBlockedAction(formData: FormData) {
  const admin = await requireAdmin();
  const userId = UserId.parse(formData.get("userId"));
  const blocked = formData.get("blocked") === "1";
  if (userId === admin.id) return; // admin tidak bisa memblokir dirinya sendiri
  const u = targetUser(userId);
  run("UPDATE users SET is_blocked = ? WHERE id = ?", blocked ? 1 : 0, userId);
  logAdmin(admin, blocked ? "Blokir akun" : "Buka blokir akun", { target: u.email, userId });
  refreshUser(userId);
}

export async function deleteUserAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const userId = UserId.parse(formData.get("userId"));
  if (userId === admin.id) return { error: "Tidak bisa menghapus akunmu sendiri" };
  const u = targetUser(userId);
  const typed = String(formData.get("confirm") ?? "").trim().toLowerCase();
  if (typed !== u.email.toLowerCase()) return { error: "Ketik email pengguna persis untuk konfirmasi" };

  const tryons = all<{ id: number }>("SELECT id FROM tryons WHERE user_id = ?", userId);
  // Pencarian, transaksi, dan try-on ikut terhapus (ON DELETE CASCADE).
  run("DELETE FROM users WHERE id = ?", userId);
  for (const t of tryons) {
    for (const kind of ["src", "result"] as const) fs.rmSync(filePath(t.id, kind), { force: true });
  }
  logAdmin(admin, "Hapus akun", { target: u.email, detail: `${u.name}, sisa kuota ${u.quota}` });
  revalidatePath("/admin", "layout");
  redirect("/admin/pengguna?dihapus=1");
}

/* ---------- Transaksi ---------- */

const OrderId = z.string().trim().min(3).max(80);

export async function markPaidAction(formData: FormData) {
  const admin = await requireAdmin();
  const orderId = OrderId.parse(formData.get("orderId"));
  const tx = one<{ email: string; user_id: number; amount: number; quota_amount: number }>(
    "SELECT u.email, t.user_id, t.amount, t.quota_amount FROM transactions t JOIN users u ON u.id = t.user_id WHERE t.order_id = ?",
    orderId,
  );
  // markPaid hanya mengubah transaksi PENDING, jadi kuota tidak mungkin bertambah dua kali.
  if (tx && markPaid(orderId, "manual (admin)")) {
    logAdmin(admin, "Tandai lunas manual", {
      target: orderId,
      userId: tx.user_id,
      detail: `${tx.email}, ${rupiah(tx.amount)}, +${tx.quota_amount} kuota`,
    });
  }
  revalidatePath("/admin", "layout");
}

export async function cancelTxAction(formData: FormData) {
  const admin = await requireAdmin();
  const orderId = OrderId.parse(formData.get("orderId"));
  const tx = one<{ email: string; user_id: number; status: string }>(
    "SELECT u.email, t.user_id, t.status FROM transactions t JOIN users u ON u.id = t.user_id WHERE t.order_id = ?",
    orderId,
  );
  if (tx?.status === "PENDING") {
    markClosed(orderId, "FAILED");
    logAdmin(admin, "Batalkan transaksi", { target: orderId, userId: tx.user_id, detail: tx.email });
  }
  revalidatePath("/admin", "layout");
}

/* ---------- Paket ---------- */

const PackageSchema = z.object({
  name: z.string().trim().min(2).max(40),
  quota_amount: looseInt(z.number({ message: "Isi jumlah kuota" }).int().min(1).max(10000)),
  price: looseInt(z.number({ message: "Isi harga" }).int().min(1000, "Harga minimal Rp1.000").max(10_000_000)),
  is_active: z.literal("on").optional(),
});

export async function updatePackageAction(formData: FormData) {
  const admin = await requireAdmin();
  const id = z.coerce.number().int().positive().parse(formData.get("id"));
  const data = PackageSchema.parse(Object.fromEntries(formData));
  run(
    "UPDATE packages SET name = ?, quota_amount = ?, price = ?, is_active = ? WHERE id = ?",
    data.name,
    data.quota_amount,
    data.price,
    data.is_active ? 1 : 0,
    id,
  );
  logAdmin(admin, "Ubah paket", {
    target: data.name,
    detail: `${data.quota_amount} kuota, ${rupiah(data.price)}, ${data.is_active ? "dijual" : "tidak dijual"}`,
  });
  revalidatePath("/", "layout");
}

export async function createPackageAction(formData: FormData) {
  const admin = await requireAdmin();
  const data = PackageSchema.parse({ ...Object.fromEntries(formData), is_active: "on" });
  run("INSERT INTO packages (name, quota_amount, price) VALUES (?, ?, ?)", data.name, data.quota_amount, data.price);
  logAdmin(admin, "Tambah paket", { target: data.name, detail: `${data.quota_amount} kuota, ${rupiah(data.price)}` });
  revalidatePath("/", "layout");
}

export async function deletePackageAction(formData: FormData) {
  const admin = await requireAdmin();
  const id = z.coerce.number().int().positive().parse(formData.get("id"));
  const pkg = one<{ name: string; used: number }>(
    "SELECT name, (SELECT COUNT(*) FROM transactions WHERE package_id = p.id) AS used FROM packages p WHERE id = ?",
    id,
  );
  // Paket yang sudah pernah dibeli tidak boleh dihapus (riwayat transaksi merujuk ke sana); cukup dinonaktifkan.
  if (!pkg || pkg.used > 0) return;
  run("DELETE FROM packages WHERE id = ?", id);
  logAdmin(admin, "Hapus paket", { target: pkg.name });
  revalidatePath("/", "layout");
}

/* ---------- Pengaturan ---------- */

const SettingsSchema = z.object({
  free_quota: z.coerce.number({ message: "Kuota gratis harus angka" }).int().min(0, "Minimal 0").max(100, "Maksimal 100"),
  tryon_cost: z.coerce.number({ message: "Biaya coba pakai harus angka" }).int().min(1, "Minimal 1").max(50, "Maksimal 50"),
  announcement: z.string().trim().max(160, "Pengumuman maksimal 160 karakter"),
});

export async function saveSettingsAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const parsed = SettingsSchema.safeParse({
    free_quota: formData.get("free_quota"),
    tryon_cost: formData.get("tryon_cost"),
    announcement: formData.get("announcement") ?? "",
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const s = parsed.data;
  setSetting("free_quota", s.free_quota);
  setSetting("tryon_cost", s.tryon_cost);
  setSetting("announcement", s.announcement);
  logAdmin(admin, "Ubah pengaturan", {
    detail: `kuota gratis ${s.free_quota}, coba pakai ${s.tryon_cost} kuota, pengumuman ${s.announcement ? `"${s.announcement}"` : "kosong"}`,
  });
  revalidatePath("/", "layout");
  return { ok: "Pengaturan disimpan" };
}
