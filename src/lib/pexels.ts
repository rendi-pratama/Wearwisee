import { LIBRARY, optimized, type Photo } from "./photos";

type PexelsResponse = {
  photos: { alt: string; url: string; photographer: string; src: { large: string } }[];
};

type Options = {
  /** Kata dari permintaan (acara, gaya, warna, suasana) untuk memilih foto cadangan yang relevan. */
  hints?: string[];
  /** src foto yang sudah dipakai di hasil yang sama, agar tidak berulang. */
  exclude?: Set<string>;
  /** Pembeda antar-outfit agar urutan cadangan berbeda. */
  seed?: number;
  page?: number;
};

/** Cari foto inspirasi di Pexels. Tanpa API key atau saat gagal, pilih dari perpustakaan foto berdasarkan tag. */
export async function searchPhotos(query: string, count: number, opts: Options = {}): Promise<Photo[]> {
  const exclude = opts.exclude ?? new Set<string>();
  const key = process.env.PEXELS_API_KEY;

  if (key) {
    try {
      const url = new URL("https://api.pexels.com/v1/search");
      url.searchParams.set("query", query);
      url.searchParams.set("per_page", String(count + 6));
      url.searchParams.set("page", String(opts.page ?? 1));
      url.searchParams.set("orientation", "portrait");
      const res = await fetch(url, { headers: { Authorization: key }, signal: AbortSignal.timeout(8000) });
      if (res.ok) {
        const data = (await res.json()) as PexelsResponse;
        const picked = data.photos
          .filter((p) => !exclude.has(p.src.large))
          .slice(0, count)
          .map((p) => ({ src: optimized(p.src.large), alt: p.alt || query, credit: `${p.photographer} / Pexels`, page: p.url }));
        if (picked.length === count) {
          picked.forEach((p) => exclude.add(p.src));
          return picked;
        }
      } else {
        console.error("[pexels] HTTP", res.status);
      }
    } catch (err) {
      console.error("[pexels] gagal:", err);
    }
  }

  return pickFromLibrary(count, opts.hints ?? [], exclude, opts.seed ?? 0);
}

/** Skor foto = jumlah tag yang muncul di petunjuk permintaan. Foto paling cocok dipilih lebih dulu. */
function pickFromLibrary(count: number, hints: string[], exclude: Set<string>, seed: number): Photo[] {
  const text = ` ${hints.join(" ").toLowerCase()} `;
  const n = LIBRARY.length;
  const ranked = LIBRARY.map((p, i) => ({
    p,
    score: (p.tags ?? []).reduce((s, t) => s + (text.includes(t.replace(/-/g, " ")) || text.includes(t) ? 1 : 0), 0),
    order: (i + seed * 7) % n, // variasi urutan untuk skor yang sama
  }))
    .filter((x) => !exclude.has(x.p.src))
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .slice(0, count)
    .map((x) => x.p);
  ranked.forEach((p) => exclude.add(p.src));
  return ranked;
}
