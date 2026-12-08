import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import { sampleRecommendation } from "./ai-sample";
import { cacheGet, cacheSet, DAY } from "./cache";

/* Bentuk jawaban AI. Claude dipaksa menjawab persis dalam struktur ini (structured outputs). */
export const RecommendationSchema = z.object({
  ringkasan: z.string().describe("1-2 kalimat: gaya yang direkomendasikan dan alasannya"),
  palet_warna: z
    .array(z.object({ nama: z.string(), hex: z.string().describe("Kode warna, contoh #1F3A5F") }))
    .describe("3-5 warna yang cocok"),
  outfits: z
    .array(
      z.object({
        judul: z.string().describe("Nama singkat kombinasi, contoh 'Smart Casual Kampus'"),
        deskripsi: z.string().describe("1-2 kalimat kenapa kombinasi ini cocok"),
        atasan: z.string(),
        bawahan: z.string(),
        alas_kaki: z.string(),
        aksesori: z.array(z.string()),
        kata_kunci_gambar: z
          .string()
          .describe("Kata kunci BAHASA INGGRIS 3-6 kata untuk mencari foto outfit ini di situs foto stok"),
      }),
    )
    .describe("Tepat 3 kombinasi outfit yang berbeda"),
  tips: z.array(z.string()).describe("2-4 tips praktis berpakaian"),
});

export type Recommendation = z.infer<typeof RecommendationSchema>;

export type FinderInput = {
  query: string;
  activity?: string;
  style?: string;
  color?: string;
  mood?: string;
  image?: { base64: string; mediaType: "image/jpeg" | "image/png" | "image/webp" };
};

/** Error dengan pesan yang aman ditampilkan ke pengguna. */
export class AiError extends Error {}

const SYSTEM_PROMPT = `Kamu adalah stylist fashion untuk Wearwise, platform rekomendasi outfit untuk anak muda Indonesia.
Tugasmu: memahami kebutuhan pengguna lalu menyarankan kombinasi pakaian yang realistis, mudah ditemukan di toko atau marketplace Indonesia, dan sesuai iklim tropis.
Tulis semua teks dalam Bahasa Indonesia yang santai tapi sopan, kecuali kata_kunci_gambar yang wajib Bahasa Inggris.
Jika pengguna mengunggah foto referensi, gunakan foto itu sebagai inspirasi gaya (potongan, warna, suasana). Jangan mengomentari wajah atau tubuh orang di foto.
Berikan tepat 3 outfit yang berbeda satu sama lain.`;

function describeInput(input: FinderInput): string {
  const lines = [`Permintaan: ${input.query}`];
  if (input.activity) lines.push(`Aktivitas: ${input.activity}`);
  if (input.style) lines.push(`Gaya yang disukai: ${input.style}`);
  if (input.color) lines.push(`Warna favorit: ${input.color}`);
  if (input.mood) lines.push(`Suasana hati: ${input.mood}`);
  if (input.image) lines.push("Foto referensi terlampir di atas.");
  return lines.join("\n");
}

async function askClaude(input: FinderInput): Promise<Recommendation> {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new AiError("ANTHROPIC_API_KEY belum diisi di .env. Isi dulu, atau pakai AI_MODE=contoh.");
  }
  const client = new Anthropic();

  const content: Anthropic.Beta.BetaContentBlockParam[] = [];
  if (input.image) {
    content.push({
      type: "image",
      source: { type: "base64", media_type: input.image.mediaType, data: input.image.base64 },
    });
  }
  content.push({ type: "text", text: describeInput(input) });

  try {
    const response = await client.beta.messages.parse({
      model: "claude-opus-5-5",
      max_tokens: 16000,
      // Jika model menolak permintaan, server otomatis mencoba model cadangan.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: {
        effort: "low", // rekomendasi fashion tidak butuh penalaran panjang; lebih cepat & hemat
        format: zodOutputFormat(RecommendationSchema),
      },
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content }],
    });

    if (response.stop_reason === "refusal") {
      throw new AiError("Permintaan ini tidak bisa diproses. Coba ubah deskripsinya.");
    }
    if (!response.parsed_output) {
      throw new AiError("Jawaban AI tidak lengkap. Silakan coba lagi.");
    }
    return response.parsed_output;
  } catch (err) {
    if (err instanceof AiError) throw err;
    if (err instanceof Anthropic.AuthenticationError) {
      throw new AiError("API key Claude tidak valid. Periksa ANTHROPIC_API_KEY di .env.");
    }
    if (err instanceof Anthropic.RateLimitError) {
      throw new AiError("Layanan AI sedang sibuk. Tunggu sebentar lalu coba lagi.");
    }
    if (err instanceof Anthropic.APIConnectionError) {
      throw new AiError("Tidak bisa terhubung ke layanan AI. Periksa koneksi internet.");
    }
    if (err instanceof Anthropic.APIError) {
      console.error("[ai] Claude API error", err.status, err.message);
      throw new AiError("Layanan AI sedang bermasalah. Silakan coba lagi.");
    }
    throw err;
  }
}

/** Titik masuk utama: pilih Claude sungguhan atau jawaban contoh sesuai AI_MODE. */
/** Kunci simpanan jawaban AI: isian yang sama (huruf besar/kecil & spasi diabaikan) = jawaban yang sama. */
function aiCacheKey(input: FinderInput) {
  const norm = (v?: string) => (v ?? "").trim().toLowerCase().replace(/\s+/g, " ");
  return { q: norm(input.query), a: norm(input.activity), s: norm(input.style), c: norm(input.color), m: norm(input.mood) };
}

export async function recommendOutfits(input: FinderInput): Promise<Recommendation> {
  if (process.env.AI_MODE === "claude") {
    // Pencarian tanpa foto disimpan 30 hari: pertanyaan yang sama tidak memakai token AI lagi.
    // Pencarian dengan foto selalu ditanyakan ulang karena fotonya berbeda-beda.
    if (input.image) return askClaude(input);
    const key = aiCacheKey(input);
    const cached = cacheGet<Recommendation>("ai", key, 30 * DAY);
    if (cached) return cached;
    const rec = await askClaude(input);
    cacheSet("ai", key, rec);
    return rec;
  }
  // Jeda singkat agar tampilan loading tetap terlihat saat demo.
  await new Promise((r) => setTimeout(r, 900));
  return sampleRecommendation(input);
}
