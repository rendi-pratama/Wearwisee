"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { z } from "zod";
import { one } from "@/lib/db";
import { getSession } from "@/lib/session";
import { getSettings } from "@/lib/settings";
import { safePath as safeNext } from "@/lib/format";

export type AuthState = { error?: string; email?: string; name?: string } | undefined;

const RegisterSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter.").max(60),
  email: z.email("Format email tidak valid.").trim().toLowerCase(),
  password: z.string().min(8, "Password minimal 8 karakter.").max(100),
});

export async function registerAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = RegisterSchema.safeParse(Object.fromEntries(formData));
  const email = String(formData.get("email") ?? "");
  const name = String(formData.get("name") ?? "");
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message, email, name };
  }

  const exists = one("SELECT id FROM users WHERE email = ?", parsed.data.email);
  if (exists) return { error: "Email sudah terdaftar. Silakan masuk.", email, name };

  const hash = await bcrypt.hash(parsed.data.password, 10);
  // Kuota gratis untuk pengguna baru diatur admin (bawaan 3).
  const user = one<{ id: number }>(
    "INSERT INTO users (email, name, password_hash, quota) VALUES (?, ?, ?, ?) RETURNING id",
    parsed.data.email,
    parsed.data.name,
    hash,
    getSettings().free_quota,
  )!;

  const session = await getSession();
  session.userId = user.id;
  await session.save();
  redirect(safeNext(formData.get("next"), "/cari?baru=1"));
}

/* Batas percobaan login sederhana: maksimal 5 gagal per email dalam 15 menit (disimpan di memori). */
const failedLogins = new Map<string, { count: number; until: number }>();
const MAX_FAILS = 5;
const WINDOW_MS = 15 * 60 * 1000;

export async function loginAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Email dan password wajib diisi.", email };

  const record = failedLogins.get(email);
  if (record && record.count >= MAX_FAILS && record.until > Date.now()) {
    return { error: "Terlalu banyak percobaan. Coba lagi dalam 15 menit.", email };
  }

  const user = one<{ id: number; password_hash: string; is_blocked: number }>(
    "SELECT id, password_hash, is_blocked FROM users WHERE email = ?",
    email,
  );
  const ok = user ? await bcrypt.compare(password, user.password_hash) : false;
  if (!user || !ok) {
    const prev = record && record.until > Date.now() ? record.count : 0;
    failedLogins.set(email, { count: prev + 1, until: Date.now() + WINDOW_MS });
    // Pesan sengaja sama untuk email salah & password salah, agar tidak membocorkan email terdaftar.
    return { error: "Email atau password salah.", email };
  }

  failedLogins.delete(email);
  if (user.is_blocked) return { error: "Akun ini diblokir. Hubungi admin Wearwise.", email };
  const session = await getSession();
  session.userId = user.id;
  await session.save();
  redirect(safeNext(formData.get("next"), "/cari"));
}

export async function logoutAction() {
  const session = await getSession();
  session.destroy();
  redirect("/");
}
