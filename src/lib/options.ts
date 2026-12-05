/* Pilihan filter pencarian. Dipakai di form (klien) dan di server, jadi tanpa import server. */

export const ACTIVITIES = ["Kuliah", "Kerja", "Interview", "Jalan-jalan", "Kondangan", "Wisuda", "Santai", "Olahraga", "Kencan"];

export const STYLES = ["Kasual", "Minimalis", "Streetwear", "Klasik", "Feminin", "Smart casual", "Vintage", "Sporty", "Tradisional"];

/** Suasana hati beserta gambaran situasinya, agar mudah dipilih. */
export const MOODS: { value: string; hint: string }[] = [
  { value: "Percaya diri", hint: "Siap presentasi atau interview" },
  { value: "Santai", hint: "Tidak mau ribet, yang penting nyaman" },
  { value: "Kalem", hint: "Rapi dan tidak mencolok" },
  { value: "Ceria", hint: "Warna cerah, suasana senang" },
  { value: "Berani", hint: "Ingin tampil beda" },
  { value: "Elegan", hint: "Terlihat dewasa dan berkelas" },
];

/** Swatch warna seperti filter warna di toko online. */
export const COLORS: { name: string; hex: string }[] = [
  { name: "Hitam", hex: "#1C1C1C" },
  { name: "Putih", hex: "#F7F5F0" },
  { name: "Krem", hex: "#E6D8BF" },
  { name: "Cokelat", hex: "#7A4E32" },
  { name: "Abu-abu", hex: "#9A9A96" },
  { name: "Navy", hex: "#1F2A44" },
  { name: "Biru muda", hex: "#9DBCD9" },
  { name: "Hijau sage", hex: "#A3B49A" },
  { name: "Olive", hex: "#6B6E3F" },
  { name: "Merah marun", hex: "#6E1E2A" },
  { name: "Pink", hex: "#E7A9B4" },
  { name: "Mustard", hex: "#D4A537" },
];

export const MAX_COLORS = 3;
