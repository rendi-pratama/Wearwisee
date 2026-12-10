import type { Photo } from "./photos";
import type { PhotoHints } from "./pexels";
import { cacheGet, cacheSet, DAY } from "./cache";

/**
 * Pencarian foto lewat Unsplash API (gratis; mode demo 50 permintaan/jam).
 * Hemat kuota: satu permintaan per kata kunci, hasil disimpan di database 7 hari (tetap ada setelah restart),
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

const TTL = 7 * DAY;
/** Setelah kena batas 50/jam, berhenti memanggil API sampai waktu ini (pakai perpustakaan foto). */
let pausedUntil = 0;

const MALE = /\b(man|men|boy|boys|male|guy|gentleman|groom|his)\b/i;
/**
 * Pakaian minim yang hampir pasti ditolak filter keamanan Perfect Corp saat dicoba pakai.
 * Foto yang deskripsinya menyebut ini tidak ditampilkan sama sekali.
 */
const REVEALING =
  /(topless|shirtless|bare[- ]?chest(ed)?|bare[- ]?back|bikinis?|swim ?suits?|swimwear|bathing ?suits?|lingerie|underwear|bras?|sports? bras?|bralettes?|nude|naked|thongs?|panties|boxers|briefs)|telanjang|pakaian dalam|baju renang/i;
const modest = (text: string) => !REVEALING.test(text);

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
  if (!key) return null;

  // Kata kunci + filter gender/hijab yang sama memakai hasil tersimpan: tidak ada permintaan API baru.
  const q = buildQuery(query, hints);
  const cacheKey = { q, gender: hints.gender ?? null, hijab: Boolean(hints.hijab) };
  const cached = cacheGet<Photo[]>("unsplash", cacheKey, TTL);
  // Disaring juga saat dibaca: hasil lama di cache dibuat sebelum penyaring ini ada.
  if (cached) return cached.filter((p) => modest(p.alt));
  if (Date.now() <= pausedUntil) return null;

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
    let results = data.results.filter((p) => genderOk(p, hints) && modest(`${p.alt_description ?? ""} ${p.description ?? ""}`));
    if (hints.hijab) {
      // Foto yang deskripsinya menyebut hijab didahulukan; sisanya tetap jadi cadangan galeri.
      const covered = (p: UnsplashPhoto) => HIJAB.test(`${p.alt_description ?? ""} ${p.description ?? ""}`);
      results = [...results.filter(covered), ...results.filter((p) => !covered(p))];
    }
    const photos = results.map((p) => toPhoto(p, query));
    cacheSet("unsplash", cacheKey, photos);
    const left = res.headers.get("X-Ratelimit-Remaining");
    if (left !== null && Number(left) < 5) console.warn("[unsplash] sisa permintaan jam ini:", left);
    return photos;
  } catch (err) {
    console.error("[unsplash] gagal:", err);
    return null;
  }
}

/**
 * Pencarian langsung: kalimat pengguna dikirim apa adanya ke Unsplash dengan bahasa Indonesia (lang=id),
 * tanpa ditafsirkan. Dipakai saat AI tidak aktif. Null = Unsplash tidak bisa dipakai saat ini.
 */
export async function searchUnsplashDirect(query: string, count = 24): Promise<Photo[] | null> {
  const key = process.env.UNSPLASH_ACCESS_KEY;
  if (!key) return null;

  const cacheKey = { direct: query.toLowerCase(), count };
  const cached = cacheGet<Photo[]>("unsplash-direct", cacheKey, TTL);
  // Disaring juga saat dibaca: hasil lama di cache dibuat sebelum penyaring ini ada.
  if (cached) return cached.filter((p) => modest(p.alt));
  if (Date.now() <= pausedUntil) return null;

  try {
    const url = new URL("https://api.unsplash.com/search/photos");
    url.searchParams.set("query", query);
    url.searchParams.set("lang", "id");
    url.searchParams.set("per_page", String(Math.min(count, 30)));
    url.searchParams.set("content_filter", "high");
    const res = await fetch(url, {
      headers: { Authorization: `Client-ID ${key}`, "Accept-Version": "v1" },
      signal: AbortSignal.timeout(10000),
    });
    if (res.status === 403 || res.status === 429) {
      pausedUntil = Date.now() + 10 * 60 * 1000;
      console.warn("[unsplash] batas permintaan tercapai");
      return null;
    }
    if (!res.ok) {
      console.error("[unsplash] HTTP", res.status);
      return null;
    }
    const data = (await res.json()) as { results: UnsplashPhoto[] };
    const photos = data.results.filter((p) => modest(`${p.alt_description ?? ""} ${p.description ?? ""}`)).map((p) => toPhoto(p, query));
    cacheSet("unsplash-direct", cacheKey, photos);
    return photos;
  } catch (err) {
    console.error("[unsplash] gagal:", err);
    return null;
  }
}
