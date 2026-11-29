/** Foto Pexels (lisensi bebas pakai). `page` = halaman sumber untuk kredit. */
export type Photo = { src: string; alt: string; credit: string; page: string };

const px = (id: number, w = 1200) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;

const photo = (id: number, alt: string, page: string, w = 900): Photo => ({ src: px(id, w), alt, credit: "Pexels", page });

/** Foto hero: sekaligus contoh hasil Wearwise untuk kondangan siang. */
export const HERO: Photo = photo(
  33401792,
  "Perempuan berkebaya brokat putih dengan selendang oranye",
  "https://www.pexels.com/photo/traditional-indonesian-kebaya-fashion-portrait-33401792/",
  1400,
);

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
  {
    slug: "kuliah",
    name: "Kuliah",
    blurb: "Nyaman dipakai seharian di kampus",
    prompt: "Outfit kuliah yang nyaman tapi tetap stylish untuk seharian di kampus",
    photo: photo(34738075, "Perempuan berompi rajut dan celana kargo hijau di jalan kampus", "https://www.pexels.com/photo/teenage-girl-posing-outdoors-in-casual-attire-34738076/"),
  },
  {
    slug: "kerja",
    name: "Kerja",
    blurb: "Rapi untuk rapat, tidak kaku",
    prompt: "Outfit kerja kantor yang profesional tapi tidak kaku",
    photo: photo(31240956, "Perempuan berhijab dengan setelan blazer krem", "https://www.pexels.com/photo/stylish-woman-in-hijab-waving-outdoors-31240956/"),
  },
  {
    slug: "jalan-jalan",
    name: "Jalan-jalan",
    blurb: "Ringan, gampang gerak, enak difoto",
    prompt: "Outfit jalan-jalan yang ringan dan enak difoto",
    photo: photo(18136997, "Pria berkemeja batik membawa kamera di tepi pantai", "https://www.pexels.com/photo/sony-digital-camera-slung-over-the-shoulder-of-a-man-standing-on-the-seashore-18136997/"),
  },
  {
    slug: "formal",
    name: "Formal",
    blurb: "Kondangan, wisuda, acara adat",
    prompt: "Outfit formal untuk kondangan atau acara adat",
    photo: photo(19794206, "Pria berbeskap hitam dan kain batik", "https://www.pexels.com/photo/man-in-traditional-clothing-19794206/"),
  },
  {
    slug: "santai",
    name: "Santai",
    blurb: "Akhir pekan, nongkrong, ngopi",
    prompt: "Outfit santai akhir pekan untuk nongkrong di kafe",
    photo: photo(37073965, "Perempuan bertopi dengan kemeja longgar di jalan berpohon", "https://www.pexels.com/photo/casual-urban-fashion-in-tree-lined-avenue-37262398/"),
  },
  {
    slug: "statement",
    name: "Statement",
    blurb: "Berani dengan motif dan warna",
    prompt: "Outfit statement yang berani dengan warna dan motif",
    photo: photo(6682427, "Perempuan berhijab dengan kimono bermotif bunga", "https://www.pexels.com/photo/a-woman-wearing-a-hijab-while-carrying-a-sling-bag-6682427/"),
  },
];

/** Contoh lookbook di halaman depan: setiap foto unik dan tidak dipakai di bagian lain halaman depan. */
export type Look = {
  photo: Photo;
  judul: string;
  acara: string;
  atasan: string;
  bawahan: string;
  palet: string[];
  q: string;
};

export const LOOKS: Look[] = [
  {
    photo: photo(37166936, "Perempuan berkemeja linen putih longgar", "https://www.pexels.com/search/white%20linen%20beach%20shirt%20mens/"),
    judul: "Kemeja linen putih",
    acara: "Ngopi",
    atasan: "Kemeja linen putih longgar",
    bawahan: "Celana kain krem",
    palet: ["#F4F1EA", "#D8C7A8", "#2B2B2B"],
    q: "Outfit ngopi pakai kemeja linen putih yang adem",
  },
  {
    photo: photo(35760971, "Perempuan berkardigan pink dan rok putih", "https://www.pexels.com/photo/stylish-woman-enjoying-a-sunny-day-outdoors-35760982/"),
    judul: "Kardigan pink & rok putih",
    acara: "Kencan",
    atasan: "Kardigan rajut pink muda",
    bawahan: "Rok plisket putih",
    palet: ["#E8B4B0", "#F5F1EA", "#3A2E2A"],
    q: "Outfit kencan sore dengan kardigan pink",
  },
  {
    photo: photo(7262857, "Perempuan berkaus putih dan jeans di jalan kota", "https://www.pexels.com/photo/asian-woman-standing-on-asphalt-road-7262857/"),
    judul: "Kaus putih & jeans lurus",
    acara: "Jalan-jalan",
    atasan: "Kaus putih pas badan",
    bawahan: "Jeans lurus biru muda",
    palet: ["#F3F3F0", "#8FA3B8", "#1E1E1E"],
    q: "Outfit jalan-jalan kaus putih dan jeans",
  },
  {
    photo: photo(31092583, "Perempuan dengan dress pinafore abu dan kemeja putih", "https://www.pexels.com/search/asian%20fashion/"),
    judul: "Pinafore abu & kemeja putih",
    acara: "Kuliah",
    atasan: "Kemeja putih lengan panjang",
    bawahan: "Dress pinafore abu",
    palet: ["#F2F2EF", "#8C8C8A", "#2A2A2A"],
    q: "Outfit kuliah dress pinafore abu dengan kemeja putih",
  },
  {
    photo: photo(33716011, "Perempuan berhijab dengan setelan olahraga biru muda", "https://www.pexels.com/photo/trendy-woman-in-blue-hijab-and-stylish-outfit-33716011/"),
    judul: "Setelan olahraga biru muda",
    acara: "Olahraga",
    atasan: "Jaket track biru muda",
    bawahan: "Celana track senada",
    palet: ["#A9CBE0", "#F2F4F6", "#5B7A99"],
    q: "Outfit olahraga pagi yang tetap rapi untuk berhijab",
  },
  {
    photo: photo(34615727, "Perempuan berhijab hitam dengan kemeja pink oversized", "https://www.pexels.com/photo/confident-woman-in-hijab-and-stylish-outfit-outdoors-34615727/"),
    judul: "Kemeja pink oversized",
    acara: "Santai",
    atasan: "Kemeja pink oversized",
    bawahan: "Rok hitam panjang",
    palet: ["#D9A3A0", "#1F1F1F", "#6D6A66"],
    q: "Outfit santai berhijab dengan kemeja pink oversized",
  },
  {
    photo: photo(34816619, "Perempuan berhijab ungu dengan gamis gradasi biru", "https://www.pexels.com/photo/graceful-woman-in-elegant-hijab-fashion-34816619/"),
    judul: "Gamis gradasi biru",
    acara: "Kondangan",
    atasan: "Gamis gradasi biru ke putih",
    bawahan: "Satu potong dengan atasan",
    palet: ["#3E3A78", "#C9D3EA", "#F2EFF6"],
    q: "Outfit kondangan malam dengan gamis warna gradasi",
  },
  {
    photo: photo(33540663, "Perempuan berkebaya brokat putih di depan tanaman", "https://www.pexels.com/photo/traditional-indonesian-kebaya-attire-portrait-33540663/"),
    judul: "Kebaya brokat & obi oranye",
    acara: "Wisuda",
    atasan: "Kebaya brokat putih",
    bawahan: "Kain songket merah",
    palet: ["#F3EEE8", "#D9772B", "#7A3B2E"],
    q: "Outfit wisuda kebaya brokat modern",
  },
];

/** Foto cadangan untuk hasil pencarian saat Pexels API key belum diisi. */
export const FALLBACK_GALLERY: Photo[] = [
  photo(8199202, "Mahasiswa menuruni tangga kampus dengan jaket denim dan blazer", "https://www.pexels.com/photo/students-on-stairs-8199202/"),
  photo(32669984, "Pasangan berjas dan setelan blazer cokelat di depan gedung", "https://www.pexels.com/photo/stylish-business-professionals-standing-outdoors-32669984/"),
  photo(18053307, "Perempuan berkemeja biru dan rok hitam berjalan di jalan berbatu", "https://www.pexels.com/search/travel%20outfit/"),
  photo(16420839, "Perempuan berblazer abu-abu dan jeans berjalan di tengah kota", "https://www.pexels.com/photo/young-fashionable-woman-posing-on-the-street-in-city-16420840/"),
  photo(33606964, "Perempuan berkain motif garis biru dan celana hitam", "https://www.pexels.com/photo/stylish-woman-posing-outdoors-in-vibrant-attire-33606964/"),
  photo(29779684, "Pasangan berbusana formal hitam dan jas biru gelap", "https://www.pexels.com/photo/elegant-couple-in-evening-formal-attire-29779684/"),
  ...CATEGORIES.map((c) => c.photo),
  ...LOOKS.map((l) => l.photo),
];
