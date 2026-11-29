/** Foto Pexels (lisensi bebas pakai). `page` = halaman sumber untuk kredit. */
export type Photo = { src: string; alt: string; credit: string; page: string };

const px = (id: number, w = 1200) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;

export const HERO: Photo = {
  src: px(40546116, 1600),
  alt: "Pria bermantel gelap dengan dasi merah berdiri di malam hari",
  credit: "Pexels",
  page: "https://www.pexels.com/photo/moody-portrait-of-young-man-in-dark-coat-40546116/",
};

export type Category = { slug: string; name: string; blurb: string; prompt: string; photo: Photo };

export const CATEGORIES: Category[] = [
  {
    slug: "kuliah",
    name: "Kuliah",
    blurb: "Rapi, nyaman dipakai seharian, tetap punya gaya.",
    prompt: "Outfit kuliah yang nyaman tapi tetap stylish untuk seharian di kampus",
    photo: {
      src: px(8199202, 900),
      alt: "Mahasiswa menuruni tangga kampus dengan jaket denim dan blazer",
      credit: "Pexels",
      page: "https://www.pexels.com/photo/students-on-stairs-8199202/",
    },
  },
  {
    slug: "kerja",
    name: "Kerja",
    blurb: "Profesional tanpa terlihat kaku.",
    prompt: "Outfit kerja kantor yang profesional tapi tidak kaku",
    photo: {
      src: px(32669984, 900),
      alt: "Pasangan berjas dan setelan blazer cokelat di depan gedung",
      credit: "Pexels",
      page: "https://www.pexels.com/photo/stylish-business-professionals-standing-outdoors-32669984/",
    },
  },
  {
    slug: "jalan-jalan",
    name: "Jalan-jalan",
    blurb: "Ringan, gampang gerak, enak difoto.",
    prompt: "Outfit jalan-jalan keliling kota yang ringan dan enak difoto",
    photo: {
      src: px(18053307, 900),
      alt: "Perempuan berkemeja biru dan rok hitam berjalan di jalan berbatu",
      credit: "Pexels",
      page: "https://www.pexels.com/search/travel%20outfit/",
    },
  },
  {
    slug: "formal",
    name: "Formal",
    blurb: "Untuk kondangan, wisuda, dan acara resmi.",
    prompt: "Outfit formal untuk acara resmi malam hari",
    photo: {
      src: px(29779684, 900),
      alt: "Pasangan berbusana formal hitam dan jas biru gelap",
      credit: "Pexels",
      page: "https://www.pexels.com/photo/elegant-couple-in-evening-formal-attire-29779684/",
    },
  },
  {
    slug: "santai",
    name: "Santai",
    blurb: "Akhir pekan, nongkrong, ngopi.",
    prompt: "Outfit santai akhir pekan untuk nongkrong di kafe",
    photo: {
      src: px(16420839, 900),
      alt: "Perempuan berblazer abu-abu dan jeans berjalan di tengah kota",
      credit: "Pexels",
      page: "https://www.pexels.com/photo/young-fashionable-woman-posing-on-the-street-in-city-16420840/",
    },
  },
  {
    slug: "statement",
    name: "Statement",
    blurb: "Berani tampil beda dengan warna dan motif.",
    prompt: "Outfit statement yang berani dengan warna dan motif mencolok",
    photo: {
      src: px(33606964, 900),
      alt: "Perempuan berkain motif garis biru dan celana hitam di luar ruangan",
      credit: "Pexels",
      page: "https://www.pexels.com/photo/stylish-woman-posing-outdoors-in-vibrant-attire-33606964/",
    },
  },
];

/** Foto cadangan untuk hasil pencarian saat Pexels API key belum diisi. */
export const FALLBACK_GALLERY: Photo[] = [
  ...CATEGORIES.map((c) => c.photo),
  {
    src: px(29817609, 900),
    alt: "Perempuan berjaket kulit hitam di depan dinding bata",
    credit: "Pexels",
    page: "https://www.pexels.com/photo/moody-portrait-of-young-woman-in-leather-attire-29817609/",
  },
  {
    src: px(34521381, 900),
    alt: "Perempuan bermantel bulu dengan pencahayaan hangat",
    credit: "Pexels",
    page: "https://www.pexels.com/photo/moody-portrait-of-woman-in-fur-coat-34521381/",
  },
];
