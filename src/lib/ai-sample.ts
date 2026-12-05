import type { FinderInput, Recommendation } from "./ai";
import { COLORS } from "./options";

/*
 * Jawaban contoh untuk AI_MODE=contoh.
 * Dipakai saat belum ada API key, atau sebagai cadangan saat presentasi tanpa internet.
 * Hasilnya disesuaikan sedikit dengan aktivitas dan warna yang dipilih pengguna.
 */

type Template = Omit<Recommendation, "ringkasan">;

const TEMPLATES: Record<string, Template> = {
  kuliah: {
    palet_warna: [
      { nama: "Navy", hex: "#1F2A44" },
      { nama: "Putih Gading", hex: "#F2EDE4" },
      { nama: "Denim", hex: "#4A6A8A" },
      { nama: "Cokelat Kopi", hex: "#6B4A35" },
    ],
    outfits: [
      {
        judul: "Smart Casual Kampus",
        deskripsi: "Rapi untuk presentasi, tetap santai untuk nongkrong setelah kelas.",
        atasan: "Kemeja oxford putih, lengan digulung",
        bawahan: "Chino navy potongan lurus",
        alas_kaki: "Sneakers kanvas putih",
        aksesori: ["Tote bag kanvas", "Jam tangan strap kulit"],
        kata_kunci_gambar: "smart casual college outfit",
      },
      {
        judul: "Layer Denim",
        deskripsi: "Jaket denim jadi penyelamat di ruang kelas yang dingin.",
        atasan: "Kaus polos hitam + jaket denim",
        bawahan: "Celana kargo krem",
        alas_kaki: "Sneakers hitam",
        aksesori: ["Ransel minimalis", "Topi baseball"],
        kata_kunci_gambar: "denim jacket street style student",
      },
      {
        judul: "Knit & Wide Pants",
        deskripsi: "Siluet longgar yang nyaman untuk jadwal kuliah padat.",
        atasan: "Rajut tipis warna krem",
        bawahan: "Wide-leg pants cokelat",
        alas_kaki: "Loafers cokelat",
        aksesori: ["Kacamata bulat", "Shoulder bag kulit"],
        kata_kunci_gambar: "knit sweater wide leg pants outfit",
      },
    ],
    tips: [
      "Pilih bahan katun atau linen agar tidak gerah di luar kelas.",
      "Bawa satu outer tipis untuk ruang kelas ber-AC.",
      "Sneakers putih cocok dipadukan dengan hampir semua warna.",
    ],
  },
  kerja: {
    palet_warna: [
      { nama: "Charcoal", hex: "#36393F" },
      { nama: "Biru Muda", hex: "#A9C3DD" },
      { nama: "Camel", hex: "#B8875A" },
      { nama: "Putih", hex: "#F5F5F2" },
    ],
    outfits: [
      {
        judul: "Blazer Tanpa Kaku",
        deskripsi: "Blazer tidak terstruktur memberi kesan profesional tapi tetap santai.",
        atasan: "Kaus rajut halus + blazer abu-abu",
        bawahan: "Celana bahan slim charcoal",
        alas_kaki: "Loafers hitam",
        aksesori: ["Jam tangan minimalis", "Tas kerja kulit"],
        kata_kunci_gambar: "unstructured blazer office outfit",
      },
      {
        judul: "Kemeja Biru Klasik",
        deskripsi: "Warna biru muda terlihat segar dan dipercaya untuk rapat.",
        atasan: "Kemeja biru muda",
        bawahan: "Celana bahan krem",
        alas_kaki: "Derby shoes cokelat",
        aksesori: ["Ikat pinggang cokelat"],
        kata_kunci_gambar: "light blue shirt business casual",
      },
      {
        judul: "Monokrom Elegan",
        deskripsi: "Satu warna dari atas ke bawah membuat tampilan terlihat tinggi dan rapi.",
        atasan: "Blus atau kemeja hitam",
        bawahan: "Celana kulot hitam",
        alas_kaki: "Pantofel hak rendah",
        aksesori: ["Anting kecil emas", "Tote bag kulit"],
        kata_kunci_gambar: "monochrome black office outfit",
      },
    ],
    tips: [
      "Pastikan pakaian disetrika rapi; itu lebih penting daripada merek.",
      "Sesuaikan dengan budaya kantor: startup lebih santai dari bank.",
    ],
  },
  formal: {
    palet_warna: [
      { nama: "Hitam", hex: "#111111" },
      { nama: "Emerald", hex: "#1E5E4B" },
      { nama: "Emas", hex: "#C9A24A" },
      { nama: "Burgundy", hex: "#6B1F2A" },
    ],
    outfits: [
      {
        judul: "Jas Gelap Klasik",
        deskripsi: "Pilihan aman untuk kondangan malam dan acara resmi.",
        atasan: "Jas navy gelap + kemeja putih",
        bawahan: "Celana jas senada",
        alas_kaki: "Oxford hitam mengkilap",
        aksesori: ["Dasi burgundy", "Jam tangan klasik"],
        kata_kunci_gambar: "navy suit formal evening",
      },
      {
        judul: "Gaun Emerald",
        deskripsi: "Warna permata terlihat mewah di bawah lampu malam.",
        atasan: "Gaun satin hijau emerald",
        bawahan: "-",
        alas_kaki: "Heels emas",
        aksesori: ["Clutch emas", "Anting statement"],
        kata_kunci_gambar: "emerald satin evening dress",
      },
      {
        judul: "Batik Modern",
        deskripsi: "Formal khas Indonesia yang tetap terlihat kekinian.",
        atasan: "Kemeja batik lengan panjang motif kecil",
        bawahan: "Celana bahan hitam",
        alas_kaki: "Loafers kulit hitam",
        aksesori: ["Peci (opsional)", "Jam tangan kulit"],
        kata_kunci_gambar: "elegant formal batik outfit",
      },
    ],
    tips: [
      "Cek dress code undangan dulu sebelum memilih warna.",
      "Hindari putih polos di pernikahan agar tidak menyaingi pengantin.",
    ],
  },
  default: {
    palet_warna: [
      { nama: "Krem", hex: "#E8DCC8" },
      { nama: "Olive", hex: "#6B6E3F" },
      { nama: "Hitam", hex: "#141414" },
      { nama: "Terracotta", hex: "#B5583B" },
    ],
    outfits: [
      {
        judul: "Linen Santai",
        deskripsi: "Adem dipakai seharian di cuaca panas.",
        atasan: "Kemeja linen krem",
        bawahan: "Celana pendek chino olive",
        alas_kaki: "Sandal kulit",
        aksesori: ["Kacamata hitam", "Tote bag"],
        kata_kunci_gambar: "linen shirt summer casual outfit",
      },
      {
        judul: "Street Monokrom",
        deskripsi: "Hitam total dengan satu aksen warna, gampang difoto.",
        atasan: "Kaus oversized hitam",
        bawahan: "Celana kargo hitam",
        alas_kaki: "Sneakers chunky",
        aksesori: ["Topi bucket", "Kalung rantai tipis"],
        kata_kunci_gambar: "black oversized street style outfit",
      },
      {
        judul: "Earth Tone Layer",
        deskripsi: "Warna tanah yang hangat terlihat kalem dan dewasa.",
        atasan: "Kaus putih + overshirt terracotta",
        bawahan: "Jeans lurus biru tua",
        alas_kaki: "Boots suede cokelat",
        aksesori: ["Gelang kayu"],
        kata_kunci_gambar: "earth tone overshirt outfit",
      },
    ],
    tips: [
      "Mulai dari satu potong favorit, lalu padukan warna netral di sekitarnya.",
      "Aturan mudah: maksimal tiga warna dalam satu outfit.",
    ],
  },
};

function pickTemplate(input: FinderInput): Template {
  const text = `${input.activity ?? ""} ${input.query}`.toLowerCase();
  if (/kuliah|kampus|kelas|sekolah/.test(text)) return TEMPLATES.kuliah;
  if (/kerja|kantor|meeting|rapat|interview|magang/.test(text)) return TEMPLATES.kerja;
  if (/formal|kondangan|nikah|wisuda|pesta|gala/.test(text)) return TEMPLATES.formal;
  return TEMPLATES.default;
}

const MOOD_TIPS: Record<string, string> = {
  "Percaya diri": "Pilih potongan yang pas badan dan warna gelap di bawah; postur tegap ikut terbantu",
  Santai: "Utamakan bahan yang adem dan longgar, lalu rapikan dengan satu aksesori sederhana",
  Kalem: "Pakai maksimal dua warna netral agar tampilan tenang dan tidak mencolok",
  Ceria: "Satu warna cerah di atasan sudah cukup; biarkan bawahan tetap netral",
  Berani: "Mainkan satu item statement, misalnya motif besar atau warna kontras, dan sederhanakan sisanya",
  Elegan: "Pilih bahan yang jatuh seperti satin atau rayon dan alas kaki yang rapi",
};

export function sampleRecommendation(input: FinderInput): Recommendation {
  const t = pickTemplate(input);
  const extra: string[] = [];
  if (input.style) extra.push(`gaya ${input.style.toLowerCase()}`);
  if (input.color) extra.push(`sentuhan warna ${input.color.toLowerCase()}`);
  if (input.mood) extra.push(`suasana ${input.mood.toLowerCase()}`);

  // Warna pilihan pengguna diletakkan paling depan di palet.
  const chosen = (input.color ?? "")
    .split(",")
    .map((c) => COLORS.find((x) => x.name.toLowerCase() === c.trim().toLowerCase()))
    .filter((c): c is (typeof COLORS)[number] => Boolean(c))
    .map((c) => ({ nama: c.name, hex: c.hex }));
  const palette = [...chosen, ...t.palet_warna.filter((p) => !chosen.some((c) => c.nama === p.nama))].slice(0, 5);

  const tips = [...t.tips];
  if (input.mood && MOOD_TIPS[input.mood]) tips.unshift(MOOD_TIPS[input.mood]);
  if (input.image) tips.push("Foto referensimu diterima. Di mode Claude, foto ini ikut dianalisis");

  return {
    ringkasan:
      `Untuk "${input.query}", kombinasi di bawah ini menyeimbangkan kenyamanan dan penampilan` +
      (extra.length ? ` dengan ${extra.join(", ")}.` : "."),
    palet_warna: palette,
    outfits: t.outfits,
    tips,
  };
}
