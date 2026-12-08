import type { Photo } from "./photos";
import type { PhotoHints } from "./pexels";

/**
 * Pencarian foto lewat Unsplash API (gratis; mode demo 50 permintaan/jam).
 * Hemat kuota: satu permintaan per outfit, hasil disimpan di memori 6 jam,
 * dan foto sisa dipakai ulang untuk galeri.
 */

type UnsplashPhoto = {
  id: string;
  alt_description: string | null;
  description: string | null;
  urls: { raw: string };
  links: { html: string };
  user: { name: string };
};

const CACHE = new Map<string, { at: number; photos: Photo[] }>();
const TTL = 6 * 60 * 60 * 1000;
/** Setelah kena batas 50/jam, berhenti memanggil API sampai waktu ini (pakai perpustakaan foto). */
let pausedUntil = 0;

const MALE = /\b(man|men|boy|boys|male|guy|gentleman|groom|his)\b/i;
const HIJAB = /\b(hijab|hijabs|headscarf|headscarves|jilbab|veil|muslim|abaya)\b/i;
const FEMALE = /\b(woman|women|girl|girls|female|lady|ladies|bride|her|hijab)\b/i;

export function unsplashEnabled(): boolean {
  return Boolean(process.env.UNSPLASH_ACCESS_KEY) && Date.now() > pausedUntil;
}

/** Kata kunci bahasa Inggris dari AI, dipertajam dengan gender/hijab. */
function buildQuery(query: string, h: PhotoHints): string {
  const parts = [query];
  if (h.hijab && !/hijab/i.test(query)) parts.push("hijab");
  else if (h.gender === "pria" && !MALE.test(query)) parts.push("man");
  else if (h.gender === "wanita" && !FEMALE.test(query)) parts.push("woman");
  if (!/outfit|fashion|style|wear/i.test(query)) parts.push("outfit");
  return parts.join(" ");
}

/** Buang foto yang jelas gender lawan berdasarkan deskripsinya. */
function genderOk(p: UnsplashPhoto, h: PhotoHints): boolean {
  const text = `${p.alt_description ?? ""} ${p.description ?? ""}`;
  if (h.gender === "pria") return !(FEMALE.test(text) && !MALE.test(text));
  if (h.gender === "wanita") return !(MALE.test(text) && !FEMALE.test(text));
  return true;
}

function toPhoto(p: UnsplashPhoto, fallbackAlt: string): Photo {
  // Potong 3:4 langsung di CDN Unsplash (imgix), ukuran pas untuk kartu.
  const src = `${p.urls.raw}&w=828&h=1104&fit=crop&crop=faces,entropy&q=75&fm=jpg`;
  const alt = p.alt_description ? p.alt_description[0].toUpperCase() + p.alt_description.slice(1) : fallbackAlt;
  return { src, alt, credit: `${p.user.name} / Unsplash`, page: `${p.links.html}?utm_source=wearwise&utm_medium=referral` };
}

/**
 * Cari foto di Unsplash. Mengembalikan null bila API tidak bisa dipakai
 * (key kosong, batas per jam habis, jaringan gagal), supaya pemanggil beralih ke perpustakaan foto.
 */
export async function searchUnsplash(query: string, hints: PhotoHints): Promise<Photo[] | null> {
  const key = process.env.UNSPLASH_ACCESS_KEY;
  if (!key || Date.now() <= pausedUntil) return null;

  const q = buildQuery(query, hints);
  const cached = CACHE.get(q);
  if (cached && Date.now() - cached.at < TTL) return cached.photos;

  try {
    const url = new URL("https://api.unsplash.com/search/photos");
    url.searchParams.set("query", q);
    url.searchParams.set("per_page", "20");
    url.searchParams.set("orientation", "portrait");
    url.searchParams.set("content_filter", "high");
    const res = await fetch(url, {
      headers: { Authorization: `Client-ID ${key}`, "Accept-Version": "v1" },
      signal: AbortSignal.timeout(8000),
    });
    if (res.status === 403 || res.status === 429) {
      // Batas per jam habis: istirahat 10 menit, sementara itu pakai perpustakaan foto.
      pausedUntil = Date.now() + 10 * 60 * 1000;
      console.warn("[unsplash] batas permintaan tercapai, sementara memakai foto bawaan");
      return null;
    }
    if (!res.ok) {
      console.error("[unsplash] HTTP", res.status);
      return null;
    }
    const data = (await res.json()) as { results: UnsplashPhoto[] };
    let results = data.results.filter((p) => genderOk(p, hints));
    if (hints.hijab) {
      // Foto yang deskripsinya menyebut hijab didahulukan; sisanya tetap jadi cadangan galeri.
      const covered = (p: UnsplashPhoto) => HIJAB.test(`${p.alt_description ?? ""} ${p.description ?? ""}`);
      results = [...results.filter(covered), ...results.filter((p) => !covered(p))];
    }
    const photos = results.map((p) => toPhoto(p, query));
    CACHE.set(q, { at: Date.now(), photos });
    const left = res.headers.get("X-Ratelimit-Remaining");
    if (left !== null && Number(left) < 5) console.warn("[unsplash] sisa permintaan jam ini:", left);
    return photos;
  } catch (err) {
    console.error("[unsplash] gagal:", err);
    return null;
  }
}
