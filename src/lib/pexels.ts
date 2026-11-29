import { FALLBACK_GALLERY, type Photo } from "./photos";

type PexelsResponse = {
  photos: { alt: string; url: string; photographer: string; src: { large: string } }[];
};

/** Cari foto inspirasi di Pexels. Tanpa API key atau saat gagal, pakai foto bawaan. */
export async function searchPhotos(query: string, count: number, seed = 0): Promise<Photo[]> {
  const key = process.env.PEXELS_API_KEY;
  if (key) {
    try {
      const url = new URL("https://api.pexels.com/v1/search");
      url.searchParams.set("query", query);
      url.searchParams.set("per_page", String(count));
      url.searchParams.set("orientation", "portrait");
      const res = await fetch(url, {
        headers: { Authorization: key },
        signal: AbortSignal.timeout(8000),
      });
      if (res.ok) {
        const data = (await res.json()) as PexelsResponse;
        if (data.photos.length > 0) {
          return data.photos.map((p) => ({
            src: p.src.large,
            alt: p.alt || query,
            credit: `${p.photographer} / Pexels`,
            page: p.url,
          }));
        }
      } else {
        console.error("[pexels] HTTP", res.status);
      }
    } catch (err) {
      console.error("[pexels] gagal:", err);
    }
  }
  // Cadangan: ambil foto bawaan secara bergiliran agar tiap outfit dapat foto berbeda.
  return Array.from({ length: count }, (_, i) => FALLBACK_GALLERY[(seed + i) % FALLBACK_GALLERY.length]);
}
