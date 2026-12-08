import { LIBRARY, optimized, type Photo } from "./photos";
import { searchUnsplash } from "./unsplash";
import { cacheGet, cacheSet, DAY } from "./cache";

type PexelsResponse = {
  photos: { alt: string; url: string; photographer: string; src: { large: string } }[];
};

/** Petunjuk terstruktur dari permintaan pengguna, untuk memilih foto yang relevan. */
export type PhotoHints = {
  activity?: string; // contoh: "kerja", "kondangan"
  gender?: "pria" | "wanita";
  hijab?: boolean;
  colors?: string[]; // nama warna, huruf kecil
  style?: string;
  mood?: string;
  /** Teks outfit (judul + atasan + bawahan + alas kaki) untuk mencocokkan jenis pakaian. */
  outfit?: string;
};

type Options = {
  hints?: PhotoHints;
  /** src foto yang sudah dipakai di hasil yang sama, agar tidak berulang. */
  exclude?: Set<string>;
  /** Pembeda antar-outfit agar urutan foto setara berbeda. */
  seed?: number;
  page?: number;
  /** Skor minimal agar foto cadangan dianggap relevan. */
  minScore?: number;
  /** Kartu outfit butuh minimal 1 foto: boleh memakai ulang foto relevan yang sudah tampil. Galeri tidak. */
  needOne?: boolean;
};

/** Acara yang berdekatan mendapat skor sebagian. */
const RELATED: Record<string, string[]> = {
  kerja: ["interview"],
  interview: ["kerja"],
  kondangan: ["formal", "wisuda"],
  wisuda: ["kondangan", "formal"],
  formal: ["kondangan"],
  santai: ["jalan-jalan", "kasual"],
  "jalan-jalan": ["santai"],
  kencan: ["santai"],
  kuliah: ["kasual"],
};

/** Kata pakaian yang bisa muncul di teks outfit dan juga ada sebagai tag foto. */
const GARMENTS = [
  "kemeja", "blus", "kaus", "polo", "rajut", "sweater", "kardigan", "hoodie", "jaket", "blazer", "jas", "rompi",
  "outer", "kimono", "dress", "gamis", "gaun", "rok", "jeans", "chino", "kargo", "kebaya", "batik",
  "beskap", "setelan", "linen", "toga", "selendang",
  // "celana" dan "kain" sengaja tidak dihitung: terlalu umum, hampir semua outfit punya.
];

/** Skor relevansi satu foto terhadap permintaan. Mengembalikan -1 bila foto harus dibuang. */
function score(p: Photo, h: PhotoHints): number {
  const tags = new Set(p.tags ?? []);
  // Gender lawan langsung dibuang; foto campuran tetap boleh.
  if (h.gender === "pria" && tags.has("wanita")) return -1;
  if (h.gender === "wanita" && tags.has("pria")) return -1;

  let s = 0;
  if (h.activity) {
    if (tags.has(h.activity)) s += 5;
    else if ((RELATED[h.activity] ?? []).some((a) => tags.has(a))) s += 2;
    // Acara tidak cocok: buang, karena kemiripan baju saja tidak cukup (mis. kemeja pantai untuk interview).
    else return -1;
  }
  if (h.gender && tags.has(h.gender)) s += 2;
  if (h.hijab && tags.has("hijab")) s += 4;
  const outfit = (h.outfit ?? "").toLowerCase();
  for (const g of GARMENTS) if (outfit.includes(g) && tags.has(g)) s += 2;
  for (const c of h.colors ?? []) for (const word of c.split(/\s+/)) if (tags.has(word)) s += 1;
  if (h.style && tags.has(h.style.toLowerCase())) s += 1;
  if (h.mood && tags.has(h.mood.toLowerCase())) s += 1;
  return s;
}

/** Bangun kata kunci Pexels yang lebih tepat dari petunjuk (gender, hijab). */
function pexelsQuery(query: string, h: PhotoHints): string {
  const parts = [query];
  if (h.gender === "pria") parts.push("man");
  if (h.gender === "wanita") parts.push("woman");
  if (h.hijab) parts.push("hijab");
  if (!/outfit|fashion|style/i.test(query)) parts.push("outfit");
  return parts.join(" ");
}

/**
 * Cari foto inspirasi: Pexels (bila ada key), lalu Unsplash (bila ada key),
 * lalu perpustakaan foto bawaan berdasarkan skor relevansi.
 */
export async function searchPhotos(query: string, count: number, opts: Options = {}): Promise<Photo[]> {
  const exclude = opts.exclude ?? new Set<string>();
  const hints = opts.hints ?? {};
  const key = process.env.PEXELS_API_KEY;

  if (key) {
    try {
      const url = new URL("https://api.pexels.com/v1/search");
      url.searchParams.set("query", pexelsQuery(query, hints));
      url.searchParams.set("per_page", String(count + 6));
      url.searchParams.set("page", String(opts.page ?? 1));
      url.searchParams.set("orientation", "portrait");
      // Hasil per URL disimpan 7 hari agar pencarian yang sama tidak memanggil Pexels lagi.
      let data = cacheGet<PexelsResponse>("pexels", url.toString(), 7 * DAY);
      if (!data) {
        const res = await fetch(url, { headers: { Authorization: key }, signal: AbortSignal.timeout(8000) });
        if (res.ok) {
          data = (await res.json()) as PexelsResponse;
          cacheSet("pexels", url.toString(), data);
        } else {
          console.error("[pexels] HTTP", res.status);
        }
      }
      if (data) {
        const picked = data.photos
          .filter((p) => !exclude.has(optimized(p.src.large)))
          .slice(0, count)
          .map((p) => ({ src: optimized(p.src.large), alt: p.alt || query, credit: `${p.photographer} / Pexels`, page: p.url }));
        if (picked.length > 0) {
          picked.forEach((p) => exclude.add(p.src));
          return picked;
        }
      }
    } catch (err) {
      console.error("[pexels] gagal:", err);
    }
  }

  // Unsplash (gratis, 50 permintaan/jam). Null = tidak tersedia, lanjut ke perpustakaan foto.
  const fromUnsplash = await searchUnsplash(query, hints);
  if (fromUnsplash) {
    // URL gambar Unsplash berbeda per pencarian (parameter ixid), jadi foto yang sama dikenali dari halamannya.
    const picked = fromUnsplash.filter((p) => !exclude.has(p.src) && !exclude.has(p.page)).slice(0, count);
    if (picked.length > 0) {
      picked.forEach((p) => {
        exclude.add(p.src);
        exclude.add(p.page);
      });
      // Kurang dari yang diminta: tambal dengan foto bawaan yang relevan, supaya tidak ada kotak kosong.
      if (picked.length < count) {
        picked.push(...pickFromLibrary(count - picked.length, hints, exclude, opts.seed ?? 0, opts.minScore ?? 3, false));
      }
      return picked;
    }
  }

  return pickFromLibrary(count, hints, exclude, opts.seed ?? 0, opts.minScore ?? 3, opts.needOne ?? false);
}

/**
 * Pilih foto dari perpustakaan: hanya yang skornya mencapai ambang.
 * Lebih baik sedikit foto yang relevan daripada penuh tapi melenceng.
 */
function pickFromLibrary(
  count: number,
  hints: PhotoHints,
  exclude: Set<string>,
  seed: number,
  minScore: number,
  needOne: boolean,
): Photo[] {
  const n = LIBRARY.length;
  const relevant = LIBRARY.map((p, i) => ({ p, s: score(p, hints), order: (i + seed * 7) % n }))
    .filter((x) => x.s >= minScore)
    .sort((a, b) => b.s - a.s || a.order - b.order);

  let picked = relevant.filter((x) => !exclude.has(x.p.src)).slice(0, count).map((x) => x.p);
  // Kartu outfit tanpa foto: pakai ulang foto relevan terbaik (lebih baik berulang daripada melenceng).
  if (picked.length === 0 && needOne && relevant.length > 0) picked = [relevant[seed % relevant.length].p];
  picked.forEach((p) => exclude.add(p.src));
  return picked;
}
