# Wearwise — AI Fashion Finder

Platform pencarian dan rekomendasi outfit berbasis AI. Pengguna menceritakan kebutuhan fashion-nya
(acara, gaya, warna, suasana hati, foto referensi), lalu Wearwise memberikan 3 kombinasi outfit,
palet warna, tips, dan foto inspirasi.

Dibuat dengan **Next.js 16 + TypeScript (TSX)**, **Tailwind CSS 4**, dan **SQLite** bawaan Node.js (`node:sqlite`).
Proyek ini hanya untuk dijalankan di **lokal**.

## Cara menjalankan

Butuh **Node.js 24 atau lebih baru** (memakai `node:sqlite`).

```bash
npm install
cp .env.example .env        # Windows PowerShell: Copy-Item .env.example .env
# isi SESSION_SECRET di .env dengan 32+ karakter acak
npm run dev
```

Buka http://localhost:3000. Database `data/wearwise.db` dibuat otomatis saat pertama kali dijalankan,
lengkap dengan paket kuota (15× dan 50×) dan akun admin.

## Akun

| Peran | Cara mendapatkan |
|---|---|
| Admin | Dibuat otomatis dari `ADMIN_EMAIL` / `ADMIN_PASSWORD` di `.env` |
| Pengguna | Daftar sendiri di `/daftar`, otomatis mendapat 3 kuota gratis |

## Mode (diatur di `.env`)

| Variabel | Nilai | Keterangan |
|---|---|---|
| `AI_MODE` | `contoh` | Jawaban contoh yang sudah disiapkan. Gratis, tanpa internet. |
| | `claude` | Claude API sungguhan (isi `ANTHROPIC_API_KEY`). Bisa membaca foto referensi. |
| `PAYMENT_MODE` | `simulasi` | Halaman bayar palsu (QRIS, GoPay, DANA, ShopeePay, Transfer Bank). |
| | `midtrans` | Midtrans Snap **Sandbox** (isi `MIDTRANS_SERVER_KEY`). Uang tidak sungguhan. |
| `PEXELS_API_KEY` | (opsional) | Foto inspirasi sesuai hasil AI. Kosong = pakai foto bawaan. |

## Fitur & lokasi kode

| Fitur | File utama |
|---|---|
| Halaman depan | `src/app/page.tsx` |
| Daftar / login / logout | `src/app/(auth)/` · `src/lib/session.ts` |
| AI Fashion Finder | `src/app/cari/` · `src/lib/ai.ts` · `src/lib/pexels.ts` |
| Kuota (potong atomik) | `src/lib/quota.ts` |
| Beli kuota & pembayaran | `src/app/kuota/` · `src/app/bayar/` · `src/lib/payment.ts` |
| Profil & riwayat | `src/app/profil/` · `src/app/riwayat/[id]/` |
| Dashboard admin | `src/app/admin/` |
| Skema database | `src/lib/db.ts` |

## Skenario demo

1. Daftar akun baru → kuota 3.
2. Cari outfit 3 kali → kuota habis, muncul tombol "Beli kuota".
3. Beli Paket Hemat → bayar di halaman simulasi → kuota otomatis +15.
4. Keluar, masuk sebagai admin → lihat pendapatan, transaksi, ubah harga paket.

## Catatan keamanan

- Password di-hash dengan bcrypt; sesi disimpan di cookie terenkripsi (`httpOnly`).
- Kuota dipotong dengan satu query `UPDATE ... WHERE quota > 0`, jadi tidak bisa minus walau tombol diklik cepat berkali-kali.
- Pembayaran ditandai lunas hanya jika statusnya masih `PENDING`, jadi kuota tidak bisa bertambah dua kali.
- Di mode Midtrans, status pembayaran ditanyakan langsung ke API Midtrans dan nominalnya dicocokkan.
- Semua halaman & aksi admin dicek di server (`requireAdmin()`).

Foto: [Pexels](https://www.pexels.com).
