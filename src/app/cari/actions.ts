"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { AiError, recommendOutfits, type FinderInput } from "@/lib/ai";
import { one } from "@/lib/db";
import { searchPhotos } from "@/lib/pexels";
import { consumeQuota, refundQuota } from "@/lib/quota";
import { getCurrentUser } from "@/lib/session";
import type { SearchResult } from "@/components/ResultView";

export type FinderState =
  | { status: "idle" }
  | { status: "error"; message: string; outOfQuota?: boolean }
  | { status: "done"; result: SearchResult; quotaLeft: number; searchId: number };

const FieldsSchema = z.object({
  query: z.string().trim().min(5, "Ceritakan kebutuhanmu minimal 5 karakter.").max(500, "Maksimal 500 karakter."),
  activity: z.string().trim().max(40).optional(),
  style: z.string().trim().max(40).optional(),
  color: z.string().trim().max(40).optional(),
  mood: z.string().trim().max(40).optional(),
});

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

/** Ubah string kosong jadi undefined supaya field opsional tidak dikirim ke AI. */
function opt(v: FormDataEntryValue | null): string | undefined {
  return typeof v === "string" && v.trim() !== "" ? v : undefined;
}

export async function searchAction(_prev: FinderState, formData: FormData): Promise<FinderState> {
  const user = await getCurrentUser();
  if (!user) return { status: "error", message: "Sesi berakhir. Silakan masuk lagi." };

  const parsed = FieldsSchema.safeParse({
    query: formData.get("query") ?? "",
    activity: opt(formData.get("activity")),
    style: opt(formData.get("style")),
    color: opt(formData.get("color")),
    mood: opt(formData.get("mood")),
  });
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0].message };

  const input: FinderInput = { ...parsed.data };

  // Validasi foto referensi (opsional).
  const file = formData.get("image");
  if (file instanceof File && file.size > 0) {
    if (!ALLOWED_TYPES.includes(file.type as (typeof ALLOWED_TYPES)[number])) {
      return { status: "error", message: "Foto harus JPG, PNG, atau WebP." };
    }
    if (file.size > MAX_IMAGE_BYTES) {
      return { status: "error", message: "Ukuran foto maksimal 5 MB." };
    }
    input.image = {
      base64: Buffer.from(await file.arrayBuffer()).toString("base64"),
      mediaType: file.type as (typeof ALLOWED_TYPES)[number],
    };
  }

  // Potong kuota dulu (atomik). Jika habis, berhenti di sini.
  const quotaLeft = consumeQuota(user.id);
  if (quotaLeft === null) {
    return { status: "error", message: "Kuota pencarianmu sudah habis.", outOfQuota: true };
  }

  let rec;
  try {
    rec = await recommendOutfits(input);
  } catch (err) {
    // AI gagal = pengguna tidak dapat hasil, jadi kuota dikembalikan.
    refundQuota(user.id);
    revalidatePath("/", "layout");
    const message = err instanceof AiError ? err.message : "Terjadi kesalahan. Kuota tidak terpotong, silakan coba lagi.";
    if (!(err instanceof AiError)) console.error("[cari] error tak terduga:", err);
    return { status: "error", message };
  }

  // Cari 2 foto inspirasi per outfit, paralel.
  const photos = await Promise.all(rec.outfits.map((o, i) => searchPhotos(o.kata_kunci_gambar, 2, i * 2)));
  const result: SearchResult = { rec, photos, mode: process.env.AI_MODE === "claude" ? "claude" : "contoh" };

  const saved = one<{ id: number }>(
    `INSERT INTO searches (user_id, query_text, activity, style, color, mood, had_image, ai_result)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`,
    user.id,
    input.query,
    input.activity ?? null,
    input.style ?? null,
    input.color ?? null,
    input.mood ?? null,
    input.image ? 1 : 0,
    JSON.stringify(result),
  )!;

  // Perbarui angka kuota di navbar.
  revalidatePath("/", "layout");
  return { status: "done", result, quotaLeft, searchId: saved.id };
}
