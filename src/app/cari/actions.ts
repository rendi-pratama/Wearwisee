"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { AiError, recommendOutfits, type FinderInput } from "@/lib/ai";
import { one } from "@/lib/db";
import { searchPhotos, type PhotoHints } from "@/lib/pexels";
import { consumeQuota, refundQuota } from "@/lib/quota";
import { getCurrentUser } from "@/lib/session";
import { detectActivity, MAX_COLORS } from "@/lib/options";
import type { SearchResult } from "@/components/ResultView";

export type FinderState =
  | { status: "idle" }
  | { status: "error"; message: string; outOfQuota?: boolean }
  | { status: "done"; result: SearchResult; quotaLeft: number; searchId: number; reused?: boolean };

const FieldsSchema = z.object({
  // Spasi ganda dan baris kosong dirapikan, jadi "outfit  kondangan " sama dengan "outfit kondangan".
  query: z.string().trim().transform((s) => s.replace(/\s+/g, " ")).pipe(z.string().min(5, "Ceritakan kebutuhanmu minimal 5 karakter.").max(500, "Maksimal 500 karakter.")),
  activity: z.string().trim().max(40).optional(),
  style: z.string().trim().max(40).optional(),
  color: z.string().trim().max(120).optional(),
  mood: z.string().trim().max(40).optional(),
});

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

/** Petunjuk terstruktur untuk memilih foto yang relevan: acara, gender, hijab, warna, gaya. */
function buildHints(input: FinderInput): PhotoHints {
  const text = input.query.toLowerCase();
  const activity = input.activity?.toLowerCase() ?? detectActivity(text);
  const gender = /\b(cowok|pria|laki|mas)\b/.test(text) ? "pria" : /\b(cewek|wanita|perempuan|mbak)\b/.test(text) ? "wanita" : undefined;
  const hijab = /hijab|jilbab|kerudung|berhijab/.test(text);
  return {
    activity,
    gender: hijab && !gender ? "wanita" : gender,
    hijab,
    colors: (input.color ?? "").toLowerCase().split(",").map((c) => c.trim()).filter(Boolean),
    style: input.style,
    mood: input.mood,
  };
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

  // Pencarian yang persis sama (tanpa foto) sudah pernah dilakukan, olehmu atau pengguna lain:
  // pakai hasil tersimpan tanpa memotong kuota dan tanpa memanggil AI atau API foto lagi.
  // Hanya hasilnya yang dipakai ulang; identitas pencari sebelumnya tidak ikut.
  if (!input.image) {
    const prev = one<{ id: number; user_id: number; ai_result: string }>(
      `SELECT id, user_id, ai_result FROM searches
       WHERE had_image = 0 AND lower(trim(query_text)) = lower(trim(?))
         AND IFNULL(activity, '') = ? AND IFNULL(style, '') = ? AND IFNULL(color, '') = ? AND IFNULL(mood, '') = ?
       ORDER BY (user_id = ?) DESC, id DESC LIMIT 1`,
      input.query,
      input.activity ?? "",
      input.style ?? "",
      input.color ?? "",
      input.mood ?? "",
      user.id,
    );
    if (prev) {
      let searchId = prev.id;
      if (prev.user_id !== user.id) {
        // Hasil milik pengguna lain: salin ke riwayatmu sendiri (tetap gratis).
        searchId = one<{ id: number }>(
          `INSERT INTO searches (user_id, query_text, activity, style, color, mood, had_image, ai_result)
           VALUES (?, ?, ?, ?, ?, ?, 0, ?) RETURNING id`,
          user.id,
          input.query,
          input.activity ?? null,
          input.style ?? null,
          input.color ?? null,
          input.mood ?? null,
          prev.ai_result,
        )!.id;
        revalidatePath("/profil", "layout");
      }
      return { status: "done", result: JSON.parse(prev.ai_result) as SearchResult, quotaLeft: user.quota, searchId, reused: true };
    }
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
    photos.push(
      await searchPhotos(o.kata_kunci_gambar, 4, {
        hints: { ...hints, outfit: `${o.judul} ${o.atasan} ${o.bawahan} ${o.alas_kaki}` },
        exclude: used,
        seed: i,
        needOne: true,
      }),
    );
  }
  // Galeri hanya berisi foto yang benar-benar relevan; bisa kurang dari 8, atau kosong.
  // Kata kuncinya sama dengan outfit pertama, jadi di Unsplash memakai sisa hasil yang sudah di-cache (tanpa permintaan baru).
  const gallery = await searchPhotos(rec.outfits[0]?.kata_kunci_gambar ?? "outfit", 8, {
    hints,
    exclude: used,
    seed: 9,
    page: 2,
    minScore: 5,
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
