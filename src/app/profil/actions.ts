"use server";

import fs from "node:fs";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { all, run } from "@/lib/db";
import { getSession, requireUser } from "@/lib/session";
import { filePath } from "@/lib/tryon";
import type { FormMessage } from "@/components/FormBits";

/*
 * Aksi untuk pemilik akun sendiri. Setiap aksi membaca user dari sesi,
 * jadi id dari form hanya dipakai bersama syarat user_id = user yang login.
 */

const Name = z.string().trim().min(2, "Nama minimal 2 karakter").max(60, "Nama maksimal 60 karakter");

export async function updateNameAction(_prev: FormMessage, formData: FormData): Promise<FormMessage> {
  const user = await requireUser("/profil/akun");
  const parsed = Name.safeParse(formData.get("name"));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  run("UPDATE users SET name = ? WHERE id = ?", parsed.data, user.id);
  revalidatePath("/", "layout");
  return { ok: "Nama disimpan" };
}

const PasswordSchema = z
  .object({
    current: z.string().min(1, "Isi password saat ini"),
    next: z.string().min(8, "Password baru minimal 8 karakter").max(100),
    confirm: z.string(),
  })
  .refine((d) => d.next === d.confirm, { message: "Konfirmasi password baru tidak sama" });

export async function changePasswordAction(_prev: FormMessage, formData: FormData): Promise<FormMessage> {
  const user = await requireUser("/profil/akun");
  const parsed = PasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  if (!(await bcrypt.compare(parsed.data.current, user.password_hash))) return { error: "Password saat ini salah" };
  if (parsed.data.current === parsed.data.next) return { error: "Password baru harus berbeda" };
  run("UPDATE users SET password_hash = ? WHERE id = ?", await bcrypt.hash(parsed.data.next, 10), user.id);
  return { ok: "Password diganti" };
}

const Id = z.coerce.number().int().positive();

export async function deleteSearchAction(formData: FormData) {
  const user = await requireUser("/profil/pencarian");
  const id = Id.parse(formData.get("searchId"));
  run("DELETE FROM searches WHERE id = ? AND user_id = ?", id, user.id);
  revalidatePath("/profil", "layout");
}

export async function deleteAccountAction(_prev: FormMessage, formData: FormData): Promise<FormMessage> {
  const user = await requireUser("/profil/akun");
  if (user.role === "ADMIN") return { error: "Akun admin tidak bisa dihapus dari sini" };
  const password = String(formData.get("password") ?? "");
  if (!(await bcrypt.compare(password, user.password_hash))) return { error: "Password salah" };

  const tryons = all<{ id: number }>("SELECT id FROM tryons WHERE user_id = ?", user.id);
  // Pencarian, transaksi, dan coba pakai ikut terhapus (ON DELETE CASCADE).
  run("DELETE FROM users WHERE id = ?", user.id);
  for (const t of tryons) {
    for (const kind of ["src", "result"] as const) fs.rmSync(filePath(t.id, kind), { force: true });
  }
  const session = await getSession();
  session.destroy();
  redirect("/?akun=dihapus");
}
