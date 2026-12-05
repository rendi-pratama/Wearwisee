"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { AiError, recommendOutfits, type FinderInput } from "@/lib/ai";
import { one } from "@/lib/db";
import { searchPhotos } from "@/lib/pexels";
import { consumeQuota, refundQuota } from "@/lib/quota";
import { getCurrentUser } from "@/lib/session";
import { MAX_COLORS } from "@/lib/options";
import type { SearchResult } from "@/components/ResultView";

export type FinderState =
  | { status: "idle" }
  | { status: "error"; message: string; outOfQuota?: boolean }
  | { status: "done"; result: SearchResult; quotaLeft: number; searchId: number };

const FieldsSchema = z.object({
  query: z.string().trim().min(5, "Ceritakan kebutuhanmu minimal 5 karakter.").max(500, "Maksimal 500 karakter."),
  activity: z.string().trim().max(40).optional(),
  style: z.string().trim().max(40).optional(),
  color: z.string().trim().max(120).optional(),
  mood: z.string().trim().max(40).optional(),
});

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

/** Kata kunci untuk memilih foto cadangan yang relevan, termasuk sinonim sehari-hari. */
function buildHints(input: FinderInput): string[] {
  const text = [input.query, input.activity, input.style, input.mood, input.color].filter(Boolean).join(" ").toLowerCase();
  const extra: string[] = [];
  if (/cowok|pria|laki|mas\b/.test(text)) extra.push("pria");
  if (/cewek|wanita|perempuan|mbak\b/.test(text)) extra.push("wanita");
  if (/berhijab|hijab|jilbab|kerudung/.test(text)) extra.push("hijab");
  if (/nikah|resepsi|pesta|pernikahan/.test(text)) extra.push("kondangan");
  if (/kantor|meeting|rapat|magang/.test(text)) extra.push("kerja");
  if (/kampus|kelas|presentasi/.test(text)) extra.push("kuliah");
  if (/ngopi|nongkrong|weekend|akhir pekan|kafe/.test(text)) extra.push("santai");
  if (/date|pacar|kencan/.test(text)) extra.push("kencan");
  return [text, ...extra];
}

/** Ubah string kosong jadi undefined supaya field opsional tidak dikirim ke AI. */
function opt(v: FormDataEntryValue | null): string | undefined {
  return typeof v === "string" && v.trim() !== "" ? v : undefined;
}

export async function searchAction(_prev: FinderState, formData: FormData): Promise<FinderState> {
  const user = await getCurrentUser();
  if (!user) return { status: "error", message: "Sesi berakhir. Silakan masuk lagi." };

  // Warna: swatch yang dipilih (maks. 3) ditambah warna lain yang diketik.
  const colors = formData
    .getAll("color")
    .filter((c): c is string => typeof c === "string" && c.trim() !== "")
    .slice(0, MAX_COLORS);
  const otherColor = opt(formData.get("color_other"))?.trim();
  if (otherColor) colors.push(otherColor);

  const parsed = FieldsSchema.safeParse({
    query: formData.get("query") ?? "",
    activity: opt(formData.get("activity")),
    style: opt(formData.get("style")),
    color: colors.length ? colors.join(", ") : undefined,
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

  // Foto inspirasi: 4 per outfit + 8 untuk galeri, tanpa foto berulang dalam satu hasil.
  const hints = buildHints(input);
  const used = new Set<string>();
  const photos = [];
  for (const [i, o] of rec.outfits.entries()) {
    photos.push(await searchPhotos(o.kata_kunci_gambar, 4, { hints: [...hints, o.judul, o.atasan, o.bawahan], exclude: used, seed: i }));
  }
  const gallery = await searchPhotos(`${rec.outfits[0]?.kata_kunci_gambar ?? "outfit"} street style`, 8, {
    hints,
    exclude: used,
    seed: 9,
    page: 2,
  });
  const result: SearchResult = { rec, photos, gallery, mode: process.env.AI_MODE === "claude" ? "claude" : "contoh" };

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
