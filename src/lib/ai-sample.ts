import type { FinderInput, Recommendation } from "./ai";
import { COLORS } from "./options";

/*
 * Mode tanpa AI (AI_MODE=contoh).
 * Kalimat pencarian dibaca dengan aturan sederhana: acara, gender, hijab, waktu, dan cuaca.
 * Outfit dipilih dari koleksi per acara, lalu kata kunci bahasa Inggris dari acara dan outfit
 * dipakai untuk mencari foto di Unsplash. Kalimat yang berbeda menghasilkan susunan berbeda.
 */

type Outfit = Recommendation["outfits"][number];
type Gender = "pria" | "wanita";

/** Satu baris = satu outfit. Aksesori dipisah "|". */
function o(judul: string, deskripsi: string, atasan: string, bawahan: string, alas_kaki: string, aksesori: string, kata_kunci_gambar: string): Outfit {
  return { judul, deskripsi, atasan, bawahan, alas_kaki, aksesori: aksesori.split("|").filter(Boolean), kata_kunci_gambar };
}

type Occasion = {
  label: string;
  match: RegExp;
  /** Kata kunci foto bahasa Inggris untuk acara ini. */
  en: string;
  palet: { nama: string; hex: string }[];
  tips: string[];
  pria: Outfit[];
  wanita: Outfit[];
  hijab: Outfit[];
};

const c = (nama: string, hex: string) => ({ nama, hex });

/* Urutan penting: acara yang lebih spesifik dicek lebih dulu. */
const OCCASIONS: Occasion[] = [
  {
    label: "Olahraga",
    match: /olahraga|gym|fitness|\blari\b|jogging|\bbola\b|futsal|basket|badminton|bulu ?tangkis|voli|renang|yoga|pilates|sepeda|gowes|senam|tenis|padel|workout/,
    en: "sport athletic",
    palet: [c("Hitam", "#1C1C1C"), c("Abu-abu", "#9A9A96"), c("Biru muda", "#9DBCD9"), c("Putih", "#F7F5F0")],
    tips: [
      "Pilih bahan dry-fit atau poliester yang cepat kering, hindari katun tebal karena menyerap keringat",
      "Sesuaikan sepatu dengan lapangan: sepatu futsal untuk lantai, sepatu bola bertapak pul untuk rumput",
      "Bawa kaus ganti dan handuk kecil, terutama kalau langsung lanjut aktivitas lain",
    ],
    pria: [
      o("Jersey Latihan", "Ringan dan cepat kering untuk lari dan duel di lapangan.", "Jersey dry-fit lengan pendek", "Celana pendek training", "Sepatu bola atau futsal", "Kaus kaki bola panjang|Deker", "soccer football training jersey man"),
      o("Training Set Hitam", "Setelan gelap yang tidak memperlihatkan keringat.", "Kaus training hitam", "Celana jogger training", "Sepatu lari", "Jam tangan sport|Botol minum", "black training set running man"),
      o("Tank Top Gym", "Bebas bergerak untuk angkat beban.", "Tank top dry-fit", "Celana pendek gym", "Sepatu training datar", "Sarung tangan gym|Handuk kecil", "gym workout outfit man"),
      o("Kaus Lari Cerah", "Warna terang mudah terlihat saat lari pagi atau sore.", "Kaus lari neon", "Celana pendek lari dengan inner", "Sepatu lari bantalan empuk", "Topi lari|Ban lengan HP", "running outfit man bright"),
    ],
    wanita: [
      o("Jersey & Legging", "Nyaman untuk futsal atau latihan bola.", "Jersey dry-fit", "Legging pendek di balik celana pendek", "Sepatu futsal", "Ikat rambut|Kaus kaki panjang", "women soccer football training outfit"),
      o("Sport Bra & Jaket Tipis", "Bisa dilepas pasang sesuai intensitas latihan.", "Sport bra + jaket zip tipis", "Legging high waist", "Sepatu training", "Botol minum|Tas pinggang", "women gym workout outfit legging"),
      o("Kaus Longgar & Bike Shorts", "Santai tapi tetap sigap untuk badminton atau yoga.", "Kaus longgar dry-fit", "Bike shorts", "Sepatu indoor", "Bandana|Handuk kecil", "women athleisure bike shorts outfit"),
      o("Set Lari Pastel", "Ringan untuk jogging pagi.", "Kaus lari pas badan pastel", "Celana pendek lari", "Sepatu lari", "Topi visor|Jam tangan sport", "women running outfit pastel"),
    ],
    hijab: [
      o("Hijab Sport & Jersey Panjang", "Menutup tapi tetap leluasa bergerak di lapangan.", "Jersey lengan panjang dry-fit", "Celana training longgar", "Sepatu futsal", "Hijab sport instan|Manset tangan", "hijab sport outfit women"),
      o("Tunik Sport & Jogger", "Tunik menutup pinggul, jogger tidak membatasi langkah.", "Tunik sport bahan dry-fit", "Celana jogger", "Sepatu lari", "Hijab sport|Botol minum", "muslim women activewear hijab running"),
      o("Setelan Olahraga Longgar", "Setelan senada yang rapi untuk senam atau jalan pagi.", "Jaket track longgar", "Celana track senada", "Sepatu training", "Hijab instan bahan jersey|Kaus kaki", "hijab tracksuit women"),
    ],
  },
  {
    label: "Mendaki",
    match: /gunung|mendaki|hiking|camping|kemah|trekking|outbound|air terjun|alam terbuka|naik bukit/,
    en: "hiking outdoor",
    palet: [c("Olive", "#6B6E3F"), c("Cokelat", "#7A4E32"), c("Krem", "#E6D8BF"), c("Hitam", "#1C1C1C")],
    tips: [
      "Pakai sistem lapisan: kaus cepat kering, lapisan hangat, lalu jaket tahan angin dan air",
      "Sepatu hiking bertapak kasar jauh lebih aman daripada sneakers di jalur basah",
      "Hindari jeans: berat saat basah dan lama kering",
    ],
    pria: [
      o("Lapisan Gunung", "Hangat di puncak, bisa dibuka saat menanjak.", "Kaus dry-fit + fleece", "Celana hiking quick-dry", "Sepatu hiking", "Jaket windbreaker|Kupluk|Tas carrier", "hiking outfit man mountain"),
      o("Kemeja Outdoor", "Kemeja ripstop melindungi dari matahari dan ranting.", "Kemeja outdoor ripstop", "Celana kargo outdoor", "Sepatu trail", "Topi rimba|Botol minum", "outdoor shirt trekking man"),
      o("Jaket Hujan & Kargo", "Siap untuk jalur basah dan hujan mendadak.", "Kaus lengan panjang + jaket hujan", "Celana kargo quick-dry", "Sepatu hiking waterproof", "Gaiter|Ponco|Headlamp", "rain jacket hiking man"),
      o("Kemah Santai", "Nyaman untuk malam di perkemahan.", "Hoodie fleece", "Jogger outdoor", "Sandal gunung", "Kupluk|Senter", "camping outfit man cozy"),
    ],
    wanita: [
      o("Lapisan Gunung", "Lapisan tipis yang mudah diatur saat suhu berubah.", "Kaus dry-fit + fleece", "Legging hiking atau celana quick-dry", "Sepatu hiking", "Jaket windbreaker|Kupluk|Daypack", "women hiking outfit mountain"),
      o("Kemeja Flanel Outdoor", "Hangat dan tetap enak difoto di alam.", "Kemeja flanel", "Celana kargo outdoor", "Sepatu trail", "Topi bucket|Botol minum", "women flannel hiking outfit"),
      o("Jaket Hujan Cerah", "Warna cerah mudah terlihat di jalur.", "Kaus lengan panjang + jaket hujan cerah", "Celana hiking", "Sepatu hiking waterproof", "Ponco|Headlamp", "women rain jacket hiking"),
      o("Kemah Santai", "Hangat untuk api unggun.", "Sweater rajut", "Jogger fleece", "Sandal gunung", "Kupluk|Selimut tipis", "women camping outfit cozy"),
    ],
    hijab: [
      o("Hijab Outdoor Berlapis", "Lapisan longgar yang menutup dan hangat.", "Kaus panjang dry-fit + jaket fleece longgar", "Celana hiking longgar", "Sepatu hiking", "Hijab instan bahan jersey|Topi rimba", "hijab hiking outfit women"),
      o("Tunik Outdoor & Kargo", "Tunik menutup pinggul, kargo kuat untuk jalur.", "Tunik outdoor ripstop", "Celana kargo", "Sepatu trail", "Hijab sport|Daypack", "muslim women outdoor trekking hijab"),
      o("Parka & Rok Celana", "Rok celana tetap leluasa saat menanjak.", "Parka tahan angin", "Rok celana bahan quick-dry", "Sepatu hiking waterproof", "Hijab bergo|Ponco", "hijab women parka outdoor"),
    ],
  },
  {
    label: "Pantai",
    match: /pantai|beach|\blaut\b|pulau|snorkel|diving|bali|lombok|labuan bajo|kolam renang|pool party/,
    en: "beach summer",
    palet: [c("Putih", "#F7F5F0"), c("Biru muda", "#9DBCD9"), c("Krem", "#E6D8BF"), c("Terracotta", "#B5583B")],
    tips: [
      "Linen dan katun tipis paling adem di bawah matahari pantai",
      "Pakai sandal atau espadrille, sepatu tertutup akan kemasukan pasir",
      "Jangan lupa topi lebar dan kacamata hitam",
    ],
    pria: [
      o("Kemeja Pantai", "Kemeja motif tipis yang adem dan santai.", "Kemeja resort motif tropis", "Celana pendek linen", "Sandal kulit", "Kacamata hitam|Topi bucket", "beach shirt summer outfit man"),
      o("Linen Putih", "Putih bersih yang terlihat segar di foto pantai.", "Kemeja linen putih", "Celana linen krem", "Espadrille", "Gelang tali|Kacamata hitam", "white linen beach outfit man"),
      o("Kaus & Board Shorts", "Siap langsung main air.", "Kaus tanpa lengan", "Board shorts", "Sandal jepit", "Topi|Tas anti air", "board shorts beach man"),
      o("Polo Rajut Sore", "Rapi untuk makan malam di tepi pantai.", "Polo rajut", "Celana chino pendek", "Loafers kanvas", "Jam tangan|Kacamata hitam", "knit polo summer evening man"),
    ],
    wanita: [
      o("Sundress Linen", "Gaun ringan yang adem dan mengalir saat berangin.", "Sundress linen", "Satu potong dengan atasan", "Sandal tali", "Topi jerami lebar|Tas rotan", "women sundress beach outfit"),
      o("Kemeja Linen & Shorts", "Santai dan mudah dipakai main air.", "Kemeja linen oversized", "Celana pendek linen", "Sandal datar", "Kacamata hitam|Tote bag", "women linen shirt shorts beach"),
      o("Kaftan Pantai", "Menutup tapi tetap ringan.", "Kaftan motif tipis", "Satu potong dengan atasan", "Espadrille", "Anting besar|Topi jerami", "women kaftan beach resort"),
      o("Set Rajut Sore", "Cantik untuk sunset dan makan malam.", "Atasan rajut tipis", "Rok midi rajut", "Sandal hak rendah", "Kalung kerang|Clutch", "women knit set summer evening"),
    ],
    hijab: [
      o("Kaftan & Hijab Satin", "Ringan dan mengalir, nyaman di udara panas.", "Kaftan panjang", "Celana kulot linen", "Sandal datar", "Hijab satin|Kacamata hitam", "hijab kaftan beach women"),
      o("Kemeja Linen Panjang", "Linen adem dengan potongan longgar.", "Kemeja linen panjang", "Rok plisket", "Espadrille", "Pashmina katun|Topi jerami", "hijab women linen summer outfit"),
      o("Dress Maxi Pastel", "Maxi dress lengan panjang untuk foto sunset.", "Maxi dress lengan panjang", "Satu potong dengan atasan", "Sandal tali", "Hijab voal pastel|Tas rotan", "hijab maxi dress beach"),
    ],
  },
  {
    label: "Ibadah & lebaran",
    match: /lebaran|idul|\bied\b|pengajian|ibadah|masjid|tarawih|halal ?bihalal|silaturahmi|natal|gereja|imlek|syukuran/,
    en: "eid modest festive",
    palet: [c("Hijau sage", "#A3B49A"), c("Krem", "#E6D8BF"), c("Putih", "#F7F5F0"), c("Cokelat", "#7A4E32")],
    tips: [
      "Pilih warna lembut dan senada satu keluarga kalau ingin foto bersama",
      "Bahan katun atau rayon lebih nyaman untuk duduk lama",
      "Siapkan alas kaki yang mudah dilepas pasang untuk berkunjung ke banyak rumah",
    ],
    pria: [
      o("Koko Modern", "Koko berpotongan rapi yang tetap santai.", "Baju koko lengan panjang", "Celana bahan", "Sandal kulit", "Peci|Sarung (opsional)", "man koko shirt eid modest"),
      o("Kurta Krem", "Kurta panjang yang sederhana dan sejuk.", "Kurta krem", "Celana senada", "Sandal slip-on", "Peci rajut", "man kurta eid outfit"),
      o("Kemeja Batik Lengan Panjang", "Batik halus untuk acara keluarga besar.", "Kemeja batik lengan panjang", "Celana bahan gelap", "Loafers", "Jam tangan", "man batik shirt formal"),
    ],
    wanita: [
      o("Kebaya Kutubaru", "Anggun untuk silaturahmi.", "Kebaya kutubaru", "Rok batik", "Selop", "Anting kecil|Tas tangan", "women kebaya outfit"),
      o("Dress Midi Kalem", "Sederhana dan sopan untuk acara keluarga.", "Dress midi lengan panjang", "Satu potong dengan atasan", "Flat shoes", "Clutch|Kalung tipis", "women modest midi dress"),
      o("Blus & Rok Plisket", "Mudah dipadukan dan nyaman dipakai seharian.", "Blus lengan panjang", "Rok plisket", "Mules", "Tas selempang kecil", "women blouse pleated skirt modest"),
    ],
    hijab: [
      o("Gamis Sage", "Gamis warna lembut yang adem dipakai seharian.", "Gamis rayon sage", "Satu potong dengan atasan", "Flat shoes", "Hijab pashmina senada|Tas tangan", "hijab gamis eid outfit"),
      o("Tunik & Kulot", "Rapi, longgar, dan mudah bergerak.", "Tunik panjang bordir", "Celana kulot", "Sandal hak rendah", "Hijab segi empat voal", "hijab tunic culottes outfit"),
      o("Abaya Krem", "Abaya potongan lurus yang elegan.", "Abaya krem", "Satu potong dengan atasan", "Selop", "Hijab satin|Clutch", "abaya hijab elegant women"),
    ],
  },
  {
    label: "Kondangan & formal",
    match: /kondangan|nikah|resepsi|pernikahan|wisuda|pesta|gala|formal|acara adat|lamaran|tunangan|prom|black tie/,
    en: "formal wedding guest",
    palet: [c("Navy", "#1F2A44"), c("Merah marun", "#6E1E2A"), c("Krem", "#E6D8BF"), c("Emas", "#C9A86A")],
    tips: [
      "Cek tema warna undangan; hindari putih polos agar tidak menyaingi pengantin",
      "Bahan yang jatuh seperti satin atau crepe terlihat lebih mewah di foto",
      "Untuk acara siang pilih warna lebih terang, malam boleh lebih gelap dan berkilau",
    ],
    pria: [
      o("Batik Lengan Panjang", "Pilihan aman untuk kondangan di Indonesia.", "Kemeja batik lengan panjang", "Celana bahan hitam", "Pantofel", "Jam tangan kulit", "man batik formal wedding"),
      o("Jas Gelap Klasik", "Rapi untuk resepsi malam di gedung.", "Kemeja putih + jas navy", "Celana jas senada", "Oxford hitam", "Dasi|Pocket square", "man navy suit wedding guest"),
      o("Beskap Modern", "Sentuhan adat untuk resepsi tradisional.", "Beskap atau kemeja kerah shanghai", "Kain jarik atau celana bahan", "Selop", "Blangkon (opsional)", "man traditional javanese formal"),
      o("Smart Formal Tanpa Jas", "Untuk kondangan siang yang tidak terlalu formal.", "Kemeja satin gelap", "Celana bahan", "Loafers", "Jam tangan", "man dress shirt formal"),
    ],
    wanita: [
      o("Kebaya Brokat", "Anggun dan sesuai acara adat.", "Kebaya brokat", "Rok batik lilit", "Heels rendah", "Anting|Clutch", "women kebaya wedding guest"),
      o("Gaun Satin Midi", "Jatuh cantik dan terlihat mewah.", "Gaun satin midi", "Satu potong dengan atasan", "Heels", "Clutch|Anting mutiara", "women satin midi dress wedding guest"),
      o("Dress Plisket Pastel", "Ringan untuk kondangan siang.", "Dress plisket pastel", "Satu potong dengan atasan", "Block heels", "Tas tangan|Kalung tipis", "women pastel pleated dress formal"),
      o("Setelan Blazer Elegan", "Alternatif modern tanpa gaun.", "Blazer + camisole satin", "Celana kulot satin", "Heels", "Anting statement", "women elegant blazer set formal"),
    ],
    hijab: [
      o("Kebaya Brokat Hijab", "Kebaya panjang dengan rok lilit yang anggun.", "Kebaya brokat panjang", "Rok batik lilit", "Heels rendah", "Pashmina satin|Bros|Clutch", "hijab kebaya wedding guest"),
      o("Gamis Satin", "Satu potong yang jatuh mewah dan menutup.", "Gamis satin", "Satu potong dengan atasan", "Heels", "Hijab satin senada|Clutch", "hijab satin gown formal"),
      o("Tunik Brokat & Rok Plisket", "Ringan untuk kondangan siang.", "Tunik brokat", "Rok plisket", "Flat shoes", "Pashmina ceruti|Tas tangan", "hijab lace tunic pleated skirt formal"),
    ],
  },
  {
    label: "Kerja & interview",
    match: /kerja|kantor|meeting|rapat|interview|wawancara|magang|seminar|presentasi klien|ngantor|kerja kelompok/,
    en: "office workwear",
    palet: [c("Navy", "#1F2A44"), c("Putih", "#F7F5F0"), c("Abu-abu", "#9A9A96"), c("Krem", "#E6D8BF")],
    tips: [
      "Untuk interview, pilih satu tingkat lebih rapi dari pakaian karyawan di sana",
      "Pastikan pakaian disetrika dan pas badan; ini lebih penting daripada merek",
      "Warna netral membuat perhatian tertuju pada kamu, bukan pakaianmu",
    ],
    pria: [
      o("Kemeja Navy & Chino", "Rapi tapi tidak kaku untuk kantor modern.", "Kemeja navy lengan panjang", "Chino krem", "Loafers", "Jam tangan|Ikat pinggang kulit", "man office smart casual shirt chino"),
      o("Blazer Tanpa Dasi", "Siap meeting dan interview.", "Kemeja putih + blazer abu", "Celana bahan abu tua", "Derby cokelat", "Tas kerja", "man blazer business casual"),
      o("Polo Rapi", "Untuk kantor santai atau startup.", "Polo shirt polos", "Celana bahan", "Sneakers putih bersih", "Jam tangan", "man polo office casual"),
      o("Kemeja Putih Klasik", "Aman untuk interview pertama.", "Kemeja putih lengan panjang", "Celana bahan hitam", "Pantofel", "Dasi tipis (opsional)", "man white shirt interview outfit"),
    ],
    wanita: [
      o("Blus & Celana Bahan", "Profesional dan nyaman seharian.", "Blus satin", "Celana bahan high waist", "Loafers", "Jam tangan|Tote kerja", "women office blouse trousers"),
      o("Blazer Netral", "Terlihat percaya diri saat presentasi.", "Blazer krem + kaus polos", "Celana kulot", "Heels rendah", "Anting kecil", "women neutral blazer workwear"),
      o("Kemeja & Rok Pensil", "Klasik dan rapi untuk interview.", "Kemeja putih", "Rok pensil", "Pumps", "Tas kerja", "women shirt pencil skirt interview"),
      o("Knit & Wide Pants", "Smart casual untuk kantor kreatif.", "Atasan rajut tipis", "Wide pants", "Mules", "Kalung tipis", "women knit wide pants office"),
    ],
    hijab: [
      o("Blazer & Kulot Hijab", "Rapi dan profesional untuk interview.", "Blazer + inner panjang", "Celana kulot", "Loafers", "Hijab segi empat polos|Tas kerja", "hijab office blazer women"),
      o("Tunik Kerja", "Tunik rapi yang menutup pinggul.", "Tunik kemeja", "Celana bahan", "Flat shoes", "Pashmina katun", "hijab workwear tunic"),
      o("Kemeja & Rok Plisket", "Feminin tapi tetap formal.", "Kemeja panjang", "Rok plisket", "Pumps rendah", "Hijab voal netral|Jam tangan", "hijab shirt pleated skirt office"),
    ],
  },
  {
    label: "Kuliah",
    match: /kuliah|kampus|kelas|sekolah|presentasi|praktikum|ospek|sidang|seminar proposal|dosen/,
    en: "college campus casual",
    palet: [c("Navy", "#1F2A44"), c("Putih Gading", "#F2EDE4"), c("Denim", "#4A6A8A"), c("Cokelat Kopi", "#6B4A35")],
    tips: [
      "Pilih bahan yang tidak mudah kusut untuk dipakai seharian",
      "Bawa outer tipis, ruang kelas ber-AC bisa terasa dingin",
      "Sneakers putih cocok dengan hampir semua outfit kampus",
    ],
    pria: [
      o("Smart Casual Kampus", "Rapi untuk presentasi, tetap santai di kelas.", "Kemeja oxford", "Chino", "Sneakers putih", "Ransel|Jam tangan", "man college smart casual outfit"),
      o("Kaus & Kargo", "Nyaman untuk kuliah seharian.", "Kaus oversized", "Celana kargo", "Sneakers", "Tote bag|Topi", "man oversized tee cargo pants"),
      o("Layer Denim", "Jaket denim menambah gaya tanpa ribet.", "Kaus polos + jaket denim", "Celana bahan hitam", "Sneakers kanvas", "Ransel", "man denim jacket college"),
      o("Polo & Jeans", "Sederhana dan selalu aman.", "Polo shirt", "Jeans lurus", "Sneakers", "Jam tangan", "man polo jeans casual"),
    ],
    wanita: [
      o("Kemeja & Jeans", "Klasik untuk kuliah dan nongkrong setelahnya.", "Kemeja oversized", "Jeans lurus", "Sneakers putih", "Tote bag", "women oversized shirt jeans college"),
      o("Knit & Rok Midi", "Feminin dan nyaman di kelas.", "Atasan rajut", "Rok midi", "Flat shoes", "Tas selempang", "women knit midi skirt campus"),
      o("Pinafore & Kemeja", "Manis dan rapi untuk presentasi.", "Kemeja putih", "Dress pinafore", "Loafers", "Jam tangan", "women pinafore dress shirt"),
      o("Kardigan & Kulot", "Hangat di ruang AC, tetap santai.", "Kaus + kardigan", "Celana kulot", "Sneakers", "Ransel kecil", "women cardigan culottes casual"),
    ],
    hijab: [
      o("Kemeja Oversized Hijab", "Longgar dan menutup, cocok seharian di kampus.", "Kemeja oversized panjang", "Celana kulot", "Sneakers", "Pashmina jersey|Tote bag", "hijab college outfit oversized shirt"),
      o("Tunik & Jeans Longgar", "Kasual dan mudah dipadukan.", "Tunik polos", "Jeans longgar", "Sneakers putih", "Hijab segi empat|Ransel", "hijab tunic jeans casual"),
      o("Kardigan & Rok Plisket", "Feminin untuk presentasi.", "Inner panjang + kardigan", "Rok plisket", "Flat shoes", "Hijab voal|Tas selempang", "hijab cardigan pleated skirt"),
    ],
  },
  {
    label: "Kencan & makan malam",
    match: /kencan|\bdate\b|dating|pacar|makan malam|dinner|romantis|anniversary|valentine|candle ?light|rooftop/,
    en: "date night dinner",
    palet: [c("Hitam", "#1C1C1C"), c("Merah marun", "#6E1E2A"), c("Krem", "#E6D8BF"), c("Pink", "#E7A9B4")],
    tips: [
      "Satu item yang berkesan (warna atau bahan) sudah cukup, sisanya sederhana",
      "Untuk rooftop malam, bawa outer karena angin cukup dingin",
      "Parfum tipis dan sepatu bersih sering lebih diperhatikan daripada pakaiannya",
    ],
    pria: [
      o("Kemeja Hitam Rapi", "Simpel tapi terlihat niat.", "Kemeja hitam", "Celana bahan krem", "Loafers", "Jam tangan kulit", "man black shirt date night"),
      o("Knit Polo", "Halus dan dewasa untuk makan malam.", "Polo rajut", "Celana bahan", "Loafers suede", "Gelang", "man knit polo evening outfit"),
      o("Blazer Santai", "Cocok untuk restoran yang lebih formal.", "Kaus polos + blazer", "Jeans gelap", "Chelsea boots", "Jam tangan", "man casual blazer dinner"),
    ],
    wanita: [
      o("Slip Dress & Outer", "Elegan untuk makan malam romantis.", "Slip dress satin", "Satu potong dengan atasan", "Heels tali", "Blazer tipis|Clutch", "women satin slip dress date night"),
      o("Kardigan Pink & Rok", "Manis untuk kencan sore.", "Kardigan rajut pink", "Rok plisket putih", "Mary jane", "Tas bahu kecil", "women pink cardigan skirt date"),
      o("Atasan Off-shoulder", "Feminin dan cantik di foto.", "Atasan off-shoulder", "Celana high waist", "Heels", "Anting|Clutch", "women off shoulder top evening"),
    ],
    hijab: [
      o("Dress Satin Hijab", "Jatuh cantik untuk makan malam.", "Dress satin lengan panjang", "Satu potong dengan atasan", "Heels rendah", "Hijab satin|Clutch", "hijab satin dress dinner"),
      o("Kardigan & Rok Plisket", "Manis dan kalem untuk kencan.", "Inner panjang + kardigan", "Rok plisket", "Mary jane", "Pashmina ceruti|Tas bahu", "hijab cardigan skirt date"),
      o("Blazer & Kulot Satin", "Modern dan elegan.", "Blazer + inner satin", "Kulot satin", "Mules", "Hijab segi empat|Anting", "hijab blazer satin outfit evening"),
    ],
  },
  {
    label: "Jalan-jalan",
    match: /jalan-jalan|jalan jalan|liburan|traveling|travel|wisata|\bmall\b|museum|konser|festival|city tour|staycation|kota tua|road ?trip|piknik/,
    en: "travel city casual",
    palet: [c("Putih", "#F7F5F0"), c("Biru muda", "#9DBCD9"), c("Krem", "#E6D8BF"), c("Hitam", "#1C1C1C")],
    tips: [
      "Utamakan alas kaki yang sudah nyaman dipakai jalan jauh",
      "Tas selempang lebih aman dan praktis di tempat ramai",
      "Satu warna terang membuat foto perjalanan lebih hidup",
    ],
    pria: [
      o("Kaus & Jeans Lurus", "Sederhana dan nyaman untuk jalan seharian.", "Kaus putih pas badan", "Jeans lurus", "Sneakers", "Tas selempang|Kacamata hitam", "man white tee jeans street"),
      o("Overshirt Earth Tone", "Lapisan yang mudah dilepas saat panas.", "Kaus + overshirt", "Chino", "Sneakers kanvas", "Topi", "man overshirt travel outfit"),
      o("Street Monokrom", "Hitam total untuk konser atau festival.", "Kaus oversized hitam", "Celana kargo hitam", "Sneakers chunky", "Topi bucket", "man black streetwear concert"),
    ],
    wanita: [
      o("Kaus & Jeans", "Selalu aman untuk jalan dan foto.", "Kaus putih", "Jeans lurus", "Sneakers putih", "Tas selempang|Kacamata hitam", "women white tee jeans travel"),
      o("Dress Kasual", "Ringan dan cantik di foto.", "Dress katun midi", "Satu potong dengan atasan", "Sandal datar", "Topi|Tote bag", "women casual dress travel"),
      o("Kemeja & Shorts", "Adem untuk cuaca panas.", "Kemeja linen", "Celana pendek", "Sneakers", "Kacamata hitam", "women linen shirt shorts city"),
    ],
    hijab: [
      o("Kemeja Linen & Kulot", "Adem untuk jalan seharian.", "Kemeja linen panjang", "Celana kulot", "Sneakers", "Pashmina katun|Tas selempang", "hijab travel outfit linen"),
      o("Dress Kasual Hijab", "Praktis satu potong, tinggal tambah outer.", "Dress katun lengan panjang", "Satu potong dengan atasan", "Sandal datar", "Hijab instan|Tote bag", "hijab casual dress city"),
      o("Hoodie & Jogger", "Nyaman untuk konser atau road trip.", "Hoodie longgar", "Celana jogger", "Sneakers chunky", "Hijab jersey|Tas pinggang", "hijab streetwear hoodie"),
    ],
  },
  {
    label: "Santai",
    match: /santai|nongkrong|ngopi|kafe|cafe|weekend|akhir pekan|rumah|nugas|hangout|main ke/,
    en: "casual weekend",
    palet: [c("Krem", "#E6D8BF"), c("Olive", "#6B6E3F"), c("Putih", "#F7F5F0"), c("Cokelat", "#7A4E32")],
    tips: [
      "Mulai dari satu potong favorit, lalu padukan warna netral di sekitarnya",
      "Aturan mudah: maksimal tiga warna dalam satu outfit",
    ],
    pria: [
      o("Linen Santai", "Adem dipakai seharian di cuaca panas.", "Kemeja linen krem", "Celana pendek chino", "Sandal kulit", "Kacamata hitam", "man linen shirt casual"),
      o("Kaus & Kargo", "Santai untuk nongkrong.", "Kaus oversized", "Celana kargo", "Sneakers", "Topi", "man casual tee cargo"),
      o("Earth Tone Layer", "Hangat dan kalem.", "Kaus + overshirt terracotta", "Jeans biru tua", "Boots suede", "Gelang kayu", "man earth tone layered outfit"),
    ],
    wanita: [
      o("Kemeja Linen Putih", "Adem dan tetap rapi untuk ngopi.", "Kemeja linen putih", "Celana kain krem", "Sandal datar", "Tote bag", "women white linen shirt cafe"),
      o("Kaus & Rok Denim", "Santai dan manis.", "Kaus ringer", "Rok denim", "Sneakers", "Tas selempang", "women tee denim skirt casual"),
      o("Kardigan Rajut", "Nyaman untuk kafe ber-AC.", "Kaus + kardigan rajut", "Jeans", "Loafers", "Jepit rambut", "women knit cardigan casual"),
    ],
    hijab: [
      o("Kemeja Pink Oversized", "Santai dan cerah.", "Kemeja oversized pink", "Rok hitam panjang", "Sneakers", "Hijab segi empat", "hijab oversized shirt casual"),
      o("Tunik & Kulot", "Paling nyaman untuk nongkrong.", "Tunik katun", "Celana kulot", "Sandal datar", "Pashmina jersey", "hijab tunic culottes casual"),
      o("Kardigan & Jeans", "Hangat untuk kafe ber-AC.", "Inner panjang + kardigan", "Jeans longgar", "Loafers", "Hijab instan", "hijab cardigan jeans outfit"),
    ],
  },
];

const DEFAULT = OCCASIONS.find((x) => x.label === "Santai")!;

/** Pilihan "Acara" di filter dipetakan ke koleksi di atas. */
const ACTIVITY_TO_LABEL: Record<string, string> = {
  kuliah: "Kuliah",
  kerja: "Kerja & interview",
  interview: "Kerja & interview",
  "jalan-jalan": "Jalan-jalan",
  kondangan: "Kondangan & formal",
  wisuda: "Kondangan & formal",
  santai: "Santai",
  olahraga: "Olahraga",
  kencan: "Kencan & makan malam",
};

export type ParsedQuery = { occasion: Occasion; gender?: Gender; hijab: boolean; night: boolean; rain: boolean; hot: boolean };

export const HIJAB_RE = /hijab|jilbab|kerudung|berhijab|muslimah|akhwat|syar.?i|gamis|niqab|cadar/;
export const MALE_RE = /\b(cowok|cowo|pria|laki|laki-laki|mas|bapak|suami|ayah|abang|bro)\b/;
export const FEMALE_RE = /\b(cewek|cewe|wanita|perempuan|mbak|ibu|istri|gadis|ladies)\b/;

export function parseQuery(input: FinderInput): ParsedQuery {
  const text = input.query.toLowerCase();
  const fromFilter = input.activity ? OCCASIONS.find((x) => x.label === ACTIVITY_TO_LABEL[input.activity!.toLowerCase()]) : undefined;
  const occasion = fromFilter ?? OCCASIONS.find((x) => x.match.test(text)) ?? DEFAULT;
  const hijab = HIJAB_RE.test(text);
  const gender: Gender | undefined = hijab || FEMALE_RE.test(text) ? "wanita" : MALE_RE.test(text) ? "pria" : undefined;
  return {
    occasion,
    gender,
    hijab,
    night: /malam|night|sore/.test(text),
    rain: /hujan|gerimis|musim hujan|basah/.test(text),
    hot: /panas|terik|siang|gerah/.test(text),
  };
}

/** Angka tetap dari teks: kalimat yang sama selalu memberi susunan yang sama, kalimat lain berbeda. */
function hash(s: string): number {
  let h = 0;
  for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
}

function rotate<T>(list: T[], n: number, start: number): T[] {
  return Array.from({ length: Math.min(n, list.length) }, (_, i) => list[(start + i) % list.length]);
}

/** Kata spesifik di kalimat → kata kunci foto bahasa Inggris. Dipakai untuk mendahulukan outfit yang paling cocok. */
const KEYWORDS: [RegExp, string][] = [
  [/\bbola\b|sepak ?bola/, "soccer"],
  [/futsal/, "futsal soccer"],
  [/basket/, "basketball"],
  [/badminton|bulu ?tangkis/, "badminton"],
  [/renang|berenang/, "swimming"],
  [/yoga|pilates/, "yoga"],
  [/\blari\b|jogging|marathon/, "running"],
  [/gym|fitness|angkat beban/, "gym"],
  [/sepeda|gowes/, "cycling"],
  [/tenis|padel/, "tennis"],
  [/voli/, "volleyball"],
  [/camping|kemah/, "camping"],
  [/hujan|gerimis/, "rain"],
  [/konser|festival/, "concert"],
  [/museum/, "museum"],
  [/rooftop/, "rooftop"],
  [/batik/, "batik"],
  [/kebaya/, "kebaya"],
  [/interview|wawancara/, "interview"],
  [/wisuda/, "graduation"],
  [/denim|jeans/, "denim"],
  [/linen/, "linen"],
];

function keywordsOf(text: string): string[] {
  return [...new Set(KEYWORDS.filter(([re]) => re.test(text)).flatMap(([, en]) => en.split(" ")))];
}

/** Outfit yang kata kuncinya cocok dengan kalimat didahulukan; sisanya diputar sesuai seed. */
function rank(list: Outfit[], words: string[], seed: number): Outfit[] {
  const rotated = rotate(list, list.length, seed);
  const hit = (x: Outfit) => words.some((w) => `${x.kata_kunci_gambar} ${x.judul}`.toLowerCase().includes(w));
  return [...rotated.filter(hit), ...rotated.filter((x) => !hit(x))];
}

function pickOutfits(p: ParsedQuery, seed: number, words: string[]): Outfit[] {
  const occ = p.occasion;
  if (p.hijab) return rank(occ.hijab, words, seed).slice(0, 3);
  if (p.gender === "pria") return rank(occ.pria, words, seed).slice(0, 3);
  if (p.gender === "wanita") return rank(occ.wanita, words, seed).slice(0, 3);
  // Gender tidak disebut: campur pria dan wanita.
  const a = rank(occ.wanita, words, seed);
  const b = rank(occ.pria, words, seed + 1);
  return seed % 2 === 0 ? [a[0], b[0], a[1]] : [b[0], a[0], b[1]];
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
  const p = parseQuery(input);
  const text = input.query.toLowerCase();
  const seed = hash(text);
  const words = keywordsOf(text);
  const outfits = pickOutfits(p, seed, words).map((x) => ({
    ...x,
    // Foto dicari di Unsplash dari kata spesifik kalimatmu + outfit + acara, bukan kata kunci tetap.
    kata_kunci_gambar: [...words, ...x.kata_kunci_gambar.split(" "), ...p.occasion.en.split(" ")]
      .filter((w, i, all) => all.indexOf(w) === i)
      .slice(0, 5)
      .join(" "),
  }));

  // Warna pilihan pengguna diletakkan paling depan di palet.
  const chosen = (input.color ?? "")
    .split(",")
    .map((name) => COLORS.find((x) => x.name.toLowerCase() === name.trim().toLowerCase()))
    .filter((x): x is (typeof COLORS)[number] => Boolean(x))
    .map((x) => ({ nama: x.name, hex: x.hex }));
  const palette = [...chosen, ...p.occasion.palet.filter((x) => !chosen.some((y) => y.nama === x.nama))].slice(0, 5);

  const tips = [...p.occasion.tips];
  if (p.rain) tips.unshift("Sedang musim hujan: pilih alas kaki anti licin dan bawa jaket tipis tahan air");
  if (p.hot) tips.unshift("Cuaca panas: pilih katun atau linen berwarna terang");
  if (p.night && !p.hot) tips.push("Untuk acara malam, warna gelap dan bahan sedikit berkilau terlihat lebih pas");
  if (input.mood && MOOD_TIPS[input.mood]) tips.unshift(MOOD_TIPS[input.mood]);
  if (input.image) tips.push("Foto referensimu diterima. Di mode Claude, foto ini ikut dianalisis");

  const untuk = p.hijab ? "berhijab" : p.gender ?? "pria dan wanita";
  const extra: string[] = [];
  if (input.style) extra.push(`gaya ${input.style.toLowerCase()}`);
  if (input.color) extra.push(`warna ${input.color.toLowerCase()}`);

  return {
    ringkasan:
      `Untuk "${input.query}", kami membacanya sebagai acara ${p.occasion.label.toLowerCase()} (${untuk})` +
      (extra.length ? ` dengan ${extra.join(" dan ")}` : "") +
      `. Berikut tiga kombinasi yang cocok.`,
    palet_warna: palette,
    outfits,
    tips: tips.slice(0, 4),
  };
}
