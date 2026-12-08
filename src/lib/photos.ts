/** Foto Pexels (lisensi bebas pakai). `page` = halaman sumber. `tags` dipakai untuk memilih foto yang relevan. */
export type Photo = { src: string; alt: string; credit: string; page: string; tags?: string[] };

/**
 * URL gambar lewat image optimizer Next.js: server mengambil dari Pexels sekali lalu menyimpannya di cache.
 * `w` harus salah satu ukuran bawaan Next.js (640, 750, 828, 1080, 1200, 1920, ...).
 */
export function optimized(url: string, w: 640 | 750 | 828 | 1080 | 1200 = 828): string {
  return `/_next/image?url=${encodeURIComponent(url)}&w=${w}&q=75`;
}

/** Kebalikan dari optimized(): ambil URL asli Pexels dari URL /_next/image. */
export function originalUrl(src: string): string {
  if (!src.startsWith("/_next/image")) return src;
  return new URL(src, "http://localhost").searchParams.get("url") ?? src;
}

/** Hanya foto dari Pexels/Unsplash yang boleh dipakai sebagai outfit try-on. */
export function isOutfitPhotoUrl(url: string): boolean {
  return url.startsWith("https://images.pexels.com/photos/") || url.startsWith("https://images.unsplash.com/photo-");
}

const px = (id: number, w: number) =>
  optimized(`https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`, w > 1000 ? 1200 : 828);

type Entry = [id: number, alt: string, page: string, tags: string];

/* Perpustakaan foto: id Pexels, deskripsi, halaman sumber, dan tag (acara, gaya, warna, orang). */
const ENTRIES: Entry[] = [
  [33401792, "Perempuan berkebaya brokat putih dengan selendang oranye", "https://www.pexels.com/photo/traditional-indonesian-kebaya-fashion-portrait-33401792/", "kondangan wisuda tradisional kebaya wanita putih oranye elegan"],
  [34738075, "Perempuan berompi rajut dan celana kargo hijau di jalan kampus", "https://www.pexels.com/photo/teenage-girl-posing-outdoors-in-casual-attire-34738076/", "kuliah kasual streetwear hijau wanita santai"],
  [31240956, "Perempuan berhijab dengan setelan blazer krem", "https://www.pexels.com/photo/stylish-woman-in-hijab-waving-outdoors-31240956/", "kerja interview hijab krem smart casual percaya diri"],
  [18136997, "Pria berkemeja batik membawa kamera di tepi pantai", "https://www.pexels.com/photo/sony-digital-camera-slung-over-the-shoulder-of-a-man-standing-on-the-seashore-18136997/", "jalan-jalan batik pria santai cokelat"],
  [19794206, "Pria berbeskap hitam dan kain batik", "https://www.pexels.com/photo/man-in-traditional-clothing-19794206/", "kondangan formal tradisional batik pria hitam"],
  [37073965, "Perempuan bertopi dengan kemeja longgar di jalan berpohon", "https://www.pexels.com/photo/casual-urban-fashion-in-tree-lined-avenue-37262398/", "santai jalan-jalan kasual putih hitam wanita"],
  [6682427, "Perempuan berhijab dengan kimono bermotif bunga", "https://www.pexels.com/photo/a-woman-wearing-a-hijab-while-carrying-a-sling-bag-6682427/", "statement berani hijab ceria oranye jalan-jalan"],
  [37166936, "Perempuan berkemeja linen putih longgar", "https://www.pexels.com/search/white%20linen%20beach%20shirt%20mens/", "santai minimalis putih kerja kalem"],
  [35760971, "Perempuan berkardigan pink dan rok putih", "https://www.pexels.com/photo/stylish-woman-enjoying-a-sunny-day-outdoors-35760982/", "kencan feminin pink ceria putih wanita"],
  [7262857, "Perempuan berkaus putih dan jeans di jalan kota", "https://www.pexels.com/photo/asian-woman-standing-on-asphalt-road-7262857/", "jalan-jalan kasual putih biru wanita santai"],
  [31092583, "Perempuan dengan dress pinafore abu dan kemeja putih", "https://www.pexels.com/search/asian%20fashion/", "kuliah feminin abu-abu putih kalem wanita"],
  [33716011, "Perempuan berhijab dengan setelan olahraga biru muda", "https://www.pexels.com/photo/trendy-woman-in-blue-hijab-and-stylish-outfit-33716011/", "olahraga sporty biru muda hijab ceria"],
  [34615727, "Perempuan berhijab hitam dengan kemeja pink oversized", "https://www.pexels.com/photo/confident-woman-in-hijab-and-stylish-outfit-outdoors-34615727/", "santai hijab pink hitam kasual"],
  [34816619, "Perempuan berhijab ungu dengan gamis gradasi biru", "https://www.pexels.com/photo/graceful-woman-in-elegant-hijab-fashion-34816619/", "kondangan elegan hijab biru navy formal"],
  [33540663, "Perempuan berkebaya brokat putih di depan tanaman", "https://www.pexels.com/photo/traditional-indonesian-kebaya-attire-portrait-33540663/", "wisuda kondangan tradisional kebaya putih oranye elegan"],
  [7164499, "Pria berbaju rajut hitam berdiri di jalan", "https://www.pexels.com/photo/stylish-asian-man-touching-chin-and-standing-on-street-7164499/", "kencan smart casual hitam pria elegan"],
  [10769396, "Pria berkaus polo hitam dan celana bahan berjalan di trotoar", "https://www.pexels.com/photo/a-man-in-black-polo-shirt-walking-on-the-street-10769392/", "kerja smart casual hitam pria minimalis"],
  [8666085, "Pria berkemeja navy di taman", "https://www.pexels.com/photo/photo-of-man-in-blue-dress-shirt-8666085/", "kerja interview navy pria percaya diri klasik"],
  [27721728, "Pria berkemeja dan celana pendek putih", "https://www.pexels.com/search/mens%20shorts%20style/", "santai jalan-jalan putih krem pria"],
  [38632686, "Pria berkaus oversized putih dan celana kargo krem dari belakang", "https://www.pexels.com/photo/stylish-young-man-in-white-shirt-and-beige-pants-12475821/", "kuliah streetwear pria putih krem santai"],
  [40394441, "Wisudawati berhijab membawa buket bunga", "https://www.pexels.com/id-id/pencarian/setelan%20wisuda/", "wisuda hijab pink ceria"],
  [40653445, "Wisudawati berhijab putih tersenyum dengan bunga", "https://www.pexels.com/id-id/pencarian/lulusan%20laki-laki/", "wisuda hijab putih kalem"],
  [34885362, "Pria berpakaian adat dengan destar dan jas", "https://www.pexels.com/photo/34885362/", "kondangan tradisional pria formal merah marun"],
  [24205644, "Perempuan berblus pink dan celana bahan hitam", "https://www.pexels.com/photo/standing-woman-in-pink-blouse-and-black-pants-24205642/", "interview kerja pink hitam wanita percaya diri"],
  [24205645, "Perempuan berblus pink tersenyum di taman", "https://www.pexels.com/photo/smiling-woman-in-shirt-and-pants-24205645/", "kerja interview pink feminin ceria wanita"],
  [27642612, "Perempuan berkemeja putih duduk di tangga", "https://www.pexels.com/photo/stylish-woman-in-elegant-office-outfit-33923010/", "kerja elegan putih minimalis wanita"],
  [17295772, "Perempuan berkaus kuning di taman", "https://www.pexels.com/photo/brunette-woman-in-green-blouse-posing-in-garden-17295775/", "kencan ceria feminin mustard hitam wanita"],
  [25950426, "Perempuan berkemeja putih tersenyum", "https://www.pexels.com/photo/portrait-of-woman-wearing-white-shirt-25950426/", "interview kerja putih hitam percaya diri wanita"],
  [40529589, "Perempuan berkemeja putih dan rok pensil hitam", "https://www.pexels.com/photo/professional-woman-in-white-shirt-portrait-40529589/", "interview kerja hitam putih klasik wanita"],
  [7263129, "Pria berhoodie abu bersandar di dinding grafiti", "https://www.pexels.com/photo/smiling-young-asian-guy-leaning-on-wall-while-standing-on-stairs-of-weathered-building-7263129/", "streetwear kuliah santai abu-abu pria"],
  [9895848, "Pria berhoodie hitam jongkok di depan pagar besi", "https://www.pexels.com/photo/young-man-in-hoodie-9895848/", "streetwear hitam pria berani"],
  [37305162, "Tiga anak muda bergaya streetwear di studio Bandung", "https://www.pexels.com/photo/youthful-fashion-expression-in-bandung-studio-37305153/", "streetwear kuliah putih hitam ceria"],
  [16131085, "Pria berkaus hitam bertulisan", "https://www.pexels.com/photo/portrait-of-a-male-model-wearing-a-black-t-shirt-16131085/", "streetwear kasual hitam pria"],
  [9637848, "Perempuan berkaus oversized hitam dan kaus kaki panjang", "https://www.pexels.com/photo/a-pretty-woman-in-oversized-black-shirt-posing-while-doing-a-peace-sign-9637848/", "streetwear ceria hitam wanita berani"],
  [15369364, "Pria berkaus tie-dye pink di pagar kawat", "https://www.pexels.com/photo/15369364/", "santai berani pink biru pria jalan-jalan"],
  [18398430, "Pria berkaus krem dan jeans di atap gedung", "https://www.pexels.com/photo/model-wearing-beige-t-shirt-seyot-collection-18398430/", "kasual minimalis krem biru pria kuliah"],
  [8199202, "Mahasiswa menuruni tangga kampus dengan jaket denim dan blazer", "https://www.pexels.com/photo/students-on-stairs-8199202/", "kuliah kasual biru hitam"],
  [32669984, "Pasangan berjas dan setelan blazer cokelat di depan gedung", "https://www.pexels.com/photo/stylish-business-professionals-standing-outdoors-32669984/", "kerja interview smart casual cokelat formal percaya diri"],
  [18053307, "Perempuan berkemeja biru dan rok hitam berjalan di jalan berbatu", "https://www.pexels.com/search/travel%20outfit/", "jalan-jalan kasual biru muda hitam wanita"],
  [16420839, "Perempuan berblazer abu-abu dan jeans berjalan di tengah kota", "https://www.pexels.com/photo/young-fashionable-woman-posing-on-the-street-in-city-16420840/", "santai jalan-jalan smart casual abu-abu wanita"],
  [33606964, "Perempuan berkain motif garis biru dan celana hitam", "https://www.pexels.com/photo/stylish-woman-posing-outdoors-in-vibrant-attire-33606964/", "berani statement biru hitam tradisional wanita"],
  [29779684, "Pasangan berbusana formal hitam dan jas biru gelap", "https://www.pexels.com/photo/elegant-couple-in-evening-formal-attire-29779684/", "kondangan formal hitam navy elegan"],
];

/*
 * Tag tambahan per foto: jenis pakaian yang terlihat + gender orang di foto.
 * Dipakai untuk mencocokkan foto dengan isi outfit (atasan/bawahan) dan menyaring gender.
 */
const EXTRA_TAGS: Record<number, string> = {
  33401792: "wanita kebaya selendang kain",
  34738075: "wanita rompi kaus celana kargo",
  31240956: "wanita blazer celana setelan",
  18136997: "pria kemeja batik celana",
  19794206: "pria beskap jas kain batik",
  37073965: "wanita kemeja topi celana",
  6682427: "wanita kimono outer celana",
  37166936: "wanita kemeja linen",
  35760971: "wanita kardigan rok",
  7262857: "wanita kaus jeans",
  31092583: "wanita dress kemeja",
  33716011: "wanita jaket track celana",
  34615727: "wanita kemeja rok",
  34816619: "wanita gamis dress",
  33540663: "wanita kebaya kain",
  7164499: "pria rajut sweater celana",
  10769396: "pria polo celana bahan",
  8666085: "pria kemeja chino celana",
  27721728: "pria kemeja celana pendek",
  38632686: "pria kaus oversized celana kargo",
  40394441: "wanita toga kebaya",
  40653445: "wanita toga kebaya",
  34885362: "pria jas adat",
  24205644: "wanita blus celana bahan",
  24205645: "wanita blus celana bahan",
  27642612: "wanita kemeja",
  17295772: "wanita kaus atasan celana",
  25950426: "wanita kemeja blus",
  40529589: "wanita kemeja rok",
  7263129: "pria hoodie celana jeans",
  9895848: "pria hoodie celana sneakers",
  37305162: "campuran kaus oversized",
  16131085: "pria kaus",
  9637848: "wanita kaus oversized",
  15369364: "pria kaus jeans",
  18398430: "pria kaus jeans",
  8199202: "campuran jaket denim blazer jeans",
  32669984: "campuran jas blazer setelan",
  18053307: "wanita kemeja rok",
  16420839: "wanita blazer jeans",
  33606964: "wanita kain celana",
  29779684: "campuran dress jas gaun",
};

const toPhoto = ([id, alt, page, tags]: Entry, w = 900): Photo => ({
  src: px(id, w),
  alt,
  credit: "Pexels",
  page,
  tags: [...new Set(`${tags} ${EXTRA_TAGS[id] ?? ""}`.split(" ").filter(Boolean))],
});

/** Semua foto, untuk hasil pencarian saat Pexels API key belum diisi. */
export const LIBRARY: Photo[] = ENTRIES.map((e) => toPhoto(e));

export function byId(id: number, w = 900): Photo {
  const e = ENTRIES.find((x) => x[0] === id);
  if (!e) throw new Error(`Foto ${id} tidak ada di perpustakaan`);
  return toPhoto(e, w);
}

/** Foto hero: sekaligus contoh hasil Wearwise untuk kondangan siang. */
export const HERO: Photo = byId(33401792, 1400);

/** Contoh hasil yang ditampilkan di hero. Konten ilustrasi, diberi label "Contoh hasil" di halaman. */
export const HERO_RESULT = {
  acara: "Kondangan siang",
  judul: "Kebaya brokat dengan selendang oranye",
  rows: [
    ["Atasan", "Kebaya brokat putih"],
    ["Bawahan", "Kain batik lilit cokelat"],
    ["Alas kaki", "Selop krem bertumit rendah"],
  ] as [string, string][],
  palet: ["#F4EFEA", "#D9772B", "#6B3A2A", "#C9A86A"],
};

export type Category = { slug: string; name: string; blurb: string; prompt: string; photo: Photo };

export const CATEGORIES: Category[] = [
  { slug: "kuliah", name: "Kuliah", blurb: "Nyaman dipakai seharian di kampus", prompt: "Outfit kuliah yang nyaman tapi tetap stylish untuk seharian di kampus", photo: byId(34738075) },
  { slug: "kerja", name: "Kerja", blurb: "Rapi untuk rapat, tidak kaku", prompt: "Outfit kerja kantor yang profesional tapi tidak kaku", photo: byId(31240956) },
  { slug: "jalan-jalan", name: "Jalan-jalan", blurb: "Ringan, gampang gerak, enak difoto", prompt: "Outfit jalan-jalan yang ringan dan enak difoto", photo: byId(18136997) },
  { slug: "kondangan", name: "Kondangan", blurb: "Pernikahan, wisuda, acara adat", prompt: "Outfit kondangan atau acara adat", photo: byId(19794206) },
  { slug: "santai", name: "Santai", blurb: "Akhir pekan, nongkrong, ngopi", prompt: "Outfit santai akhir pekan untuk nongkrong di kafe", photo: byId(37073965) },
  { slug: "statement", name: "Statement", blurb: "Berani dengan motif dan warna", prompt: "Outfit statement yang berani dengan warna dan motif", photo: byId(6682427) },
];

/** Contoh lookbook di halaman depan: setiap foto unik di halaman depan. */
export type Look = { photo: Photo; judul: string; acara: string; atasan: string; bawahan: string; palet: string[]; q: string };

export const LOOKS: Look[] = [
  { photo: byId(37166936), judul: "Kemeja linen putih", acara: "Santai", atasan: "Kemeja linen putih longgar", bawahan: "Celana kain krem", palet: ["#F4F1EA", "#D8C7A8", "#2B2B2B"], q: "Outfit ngopi pakai kemeja linen putih yang adem" },
  { photo: byId(8666085), judul: "Kemeja navy & chino", acara: "Interview", atasan: "Kemeja navy lengan panjang", bawahan: "Chino krem", palet: ["#1F2A44", "#E6D8BF", "#7A4E32"], q: "Outfit interview kerja pertama untuk cowok, rapi tapi tidak kaku" },
  { photo: byId(35760971), judul: "Kardigan pink & rok putih", acara: "Kencan", atasan: "Kardigan rajut pink muda", bawahan: "Rok plisket putih", palet: ["#E8B4B0", "#F5F1EA", "#3A2E2A"], q: "Outfit kencan sore dengan kardigan pink" },
  { photo: byId(38632686), judul: "Kaus oversized & kargo", acara: "Kuliah", atasan: "Kaus oversized putih", bawahan: "Celana kargo krem", palet: ["#F3F3F0", "#CDB79A", "#2A2A2A"], q: "Outfit kuliah cowok kaus oversized dan celana kargo" },
  { photo: byId(7262857), judul: "Kaus putih & jeans lurus", acara: "Jalan-jalan", atasan: "Kaus putih pas badan", bawahan: "Jeans lurus biru muda", palet: ["#F3F3F0", "#8FA3B8", "#1E1E1E"], q: "Outfit jalan-jalan kaus putih dan jeans" },
  { photo: byId(24205645), judul: "Blus pink & celana bahan", acara: "Kerja", atasan: "Blus pink lengan panjang", bawahan: "Celana bahan hitam", palet: ["#E7A9B4", "#1C1C1C", "#F7F5F0"], q: "Outfit kerja kantor blus pink dan celana bahan" },
  { photo: byId(31092583), judul: "Pinafore abu & kemeja putih", acara: "Kuliah", atasan: "Kemeja putih lengan panjang", bawahan: "Dress pinafore abu", palet: ["#F2F2EF", "#8C8C8A", "#2A2A2A"], q: "Outfit kuliah dress pinafore abu dengan kemeja putih" },
  { photo: byId(40394441), judul: "Toga & hijab pink", acara: "Wisuda", atasan: "Kebaya putih di balik toga", bawahan: "Rok batik", palet: ["#E7A9B4", "#1C1C1C", "#C9A86A"], q: "Outfit wisuda berhijab dengan kebaya di balik toga" },
  { photo: byId(33716011), judul: "Setelan olahraga biru muda", acara: "Olahraga", atasan: "Jaket track biru muda", bawahan: "Celana track senada", palet: ["#A9CBE0", "#F2F4F6", "#5B7A99"], q: "Outfit olahraga pagi yang tetap rapi untuk berhijab" },
  { photo: byId(34615727), judul: "Kemeja pink oversized", acara: "Santai", atasan: "Kemeja pink oversized", bawahan: "Rok hitam panjang", palet: ["#D9A3A0", "#1F1F1F", "#6D6A66"], q: "Outfit santai berhijab dengan kemeja pink oversized" },
  { photo: byId(34816619), judul: "Gamis gradasi biru", acara: "Kondangan", atasan: "Gamis gradasi biru ke putih", bawahan: "Satu potong dengan atasan", palet: ["#3E3A78", "#C9D3EA", "#F2EFF6"], q: "Outfit kondangan malam dengan gamis warna gradasi" },
  { photo: byId(33540663), judul: "Kebaya brokat & obi oranye", acara: "Wisuda", atasan: "Kebaya brokat putih", bawahan: "Kain songket merah", palet: ["#F3EEE8", "#D9772B", "#7A3B2E"], q: "Outfit wisuda kebaya brokat modern" },
];
