# Rencana Pengerjaan Wearwise (Next.js + TypeScript/TSX)

> **Lingkup:** tugas website, hanya berjalan di **lokal** (`localhost:3000`). Tidak ada deploy dan tidak ada pembayaran sungguhan.

## Keputusan teknis

| Bagian | Pilihan |
|---|---|
| Framework | **Next.js (App Router) + TypeScript** — halaman ditulis dalam file `.tsx` |
| Tampilan | **Tailwind CSS** (+ shadcn/ui untuk tombol, form, kartu, tabel) |
| Database | **SQLite** bawaan Node.js (`node:sqlite`), file `data/wearwise.db`. *(Awalnya Prisma, diganti karena npm 12 memblokir install script Prisma.)* |
| Login | **bcryptjs** (hash password) + **iron-session** (sesi di cookie terenkripsi) |
| Validasi form | **Zod** |
| AI | **Claude API** (`@anthropic-ai/sdk`): memahami teks + foto referensi, menyusun rekomendasi outfit |
| Gambar inspirasi | **Pexels API** (gratis, lisensi foto jelas) |
| Pembayaran | **Midtrans Snap Sandbox** (`midtrans-client`, SDK resmi Node.js) + mode **Simulasi** offline |

Catatan pembayaran: Midtrans Snap mendukung QRIS, GoPay, ShopeePay, dan transfer bank (Virtual Account).
**DANA bisa membayar lewat QRIS**, jadi DANA tetap bisa dipakai.

### Mode lokal (diatur lewat `.env`)

| Variabel | Pilihan | Kegunaan |
|---|---|---|
| `PAYMENT_MODE` | `midtrans` / `simulasi` | `simulasi` = halaman bayar palsu dengan tombol "Bayar" (bisa dipakai tanpa internet) |
| `AI_MODE` | `claude` / `contoh` | `contoh` = jawaban AI contoh yang sudah disiapkan (gratis, aman untuk presentasi kalau internet bermasalah) |

### Struktur folder (perkiraan)

```
wearwise/
├── prisma/
│   ├── schema.prisma        # tabel users, packages, transactions, searches
│   └── seed.ts              # admin, paket 15x & 50x, data contoh
├── src/
│   ├── app/
│   │   ├── page.tsx             # halaman depan
│   │   ├── (auth)/login/page.tsx
│   │   ├── (auth)/daftar/page.tsx
│   │   ├── cari/page.tsx        # AI Fashion Finder
│   │   ├── kuota/page.tsx       # beli kuota
│   │   ├── profil/page.tsx
│   │   ├── admin/...            # dashboard admin
│   │   └── api/payment/...      # buat transaksi, cek status
│   ├── components/              # Navbar, OutfitCard, PackageCard, dll.
│   └── lib/
│       ├── db.ts                # Prisma client
│       ├── session.ts           # iron-session + getCurrentUser()
│       ├── quota.ts             # potong & tambah kuota
│       ├── ai.ts                # Claude / mode contoh
│       ├── pexels.ts
│       └── payment.ts           # Midtrans / mode simulasi
└── .env
```

---

## Fase 0: Persiapan (tanpa coding)

- [ ] Install **Node.js LTS** (sudah termasuk `npm`)
- [ ] Install **VS Code** + ekstensi Prisma dan Tailwind CSS IntelliSense
- [ ] Daftar akun **Midtrans** → pakai **Sandbox** saja (gratis, tidak perlu verifikasi bisnis)
- [ ] Daftar **Pexels** → buat API key
- [ ] Daftar **Anthropic Console** → buat API key (bisa menyusul, karena ada `AI_MODE=contoh`)

**Selesai jika:** `node --version` dan `npm --version` jalan.

---

## Fase 1: Kerangka proyek

- [ ] `npx create-next-app@latest wearwise` (TypeScript, Tailwind, App Router, folder `src/`)
- [ ] Install paket: `prisma`, `@prisma/client`, `bcryptjs`, `iron-session`, `zod`, `@anthropic-ai/sdk`, `midtrans-client`
- [ ] Setup shadcn/ui
- [ ] Buat `.env` dan `.env.example` (tanpa isi rahasia)
- [ ] Layout dasar: `Navbar` + `Footer` di `layout.tsx`
- [ ] Halaman `not-found.tsx` dan `error.tsx`

**Selesai jika:** `npm run dev` menampilkan halaman ber-layout di `http://localhost:3000`.

---

## Fase 2: Database (skema awal)

```
User         id, email (unik), passwordHash, name, role ('USER'|'ADMIN'),
             quota (default 3), createdAt
Package      id, name, quotaAmount, price, isActive
Transaction  id, orderId (unik), userId, packageId, amount,
             status ('PENDING'|'PAID'|'EXPIRED'|'FAILED'), paymentType,
             paidAt, createdAt
Search       id, userId, queryText, style, color, mood, activity,
             imagePath, aiResult (JSON sebagai String), createdAt
```

- [ ] Tulis `schema.prisma`, jalankan `npx prisma migrate dev`
- [ ] `seed.ts`: akun admin, paket **15x** dan **50x** (harga ditentukan nanti)
- [ ] Buka `npx prisma studio` untuk melihat isi database

**Selesai jika:** tabel dan data seed terlihat di Prisma Studio.

---

## Fase 3: Halaman depan & UI

- [ ] Hero: identitas Wearwise + tombol "Coba Gratis"
- [ ] Bagian kategori fashion (kuliah, kerja, jalan-jalan, formal, dll.)
- [ ] Galeri inspirasi outfit
- [ ] Bagian harga paket (dibaca dari tabel `Package`)
- [ ] Uji tampilan di lebar HP (375px) dan laptop (DevTools → mode perangkat)

**Selesai jika:** halaman depan rapi di HP dan laptop.

---

## Fase 4: Sistem akun + 3 kuota gratis

- [ ] Halaman **Daftar** + Server Action (validasi Zod, password minimal 8 karakter, hash bcrypt)
- [ ] Halaman **Login / Logout**
- [ ] `getCurrentUser()` dan `requireAdmin()` di `lib/session.ts`
- [ ] `middleware.ts`: arahkan ke `/login` jika belum login saat membuka `/cari`, `/kuota`, `/profil`, `/admin`
- [ ] Akun baru otomatis mendapat `quota = 3`
- [ ] Halaman **Profil**: sisa kuota + riwayat pencarian + riwayat pembelian
- [ ] Sisa kuota tampil di navbar

**Selesai jika:** bisa daftar → login → melihat "Sisa kuota: 3".

---

## Fase 5: AI Fashion Finder (fitur utama)

- [ ] Form pencarian: teks bebas + pilihan aktivitas, gaya, warna favorit, mood + upload foto (opsional)
- [ ] Validasi upload: hanya JPG/PNG/WebP, maksimal ~5 MB, simpan ke folder `uploads/`
- [ ] `lib/ai.ts`: kirim teks + foto ke Claude, minta jawaban **JSON terstruktur**
      (ringkasan gaya, 3–5 kombinasi outfit: atasan, bawahan, sepatu, aksesori; kata kunci gambar; tips),
      lalu validasi dengan Zod
- [ ] `lib/pexels.ts`: cari gambar memakai kata kunci dari AI
- [ ] Tampilkan hasil: kartu kombinasi outfit + galeri gambar (dengan kredit fotografer Pexels)
- [ ] `lib/quota.ts`: **potong kuota secara atomik** (`updateMany` dengan syarat `quota > 0`)
- [ ] Simpan ke tabel `Search`
- [ ] Jika kuota 0 → arahkan ke halaman beli kuota
- [ ] Tampilan loading saat AI sedang memproses

**Selesai jika:** satu pencarian menampilkan rekomendasi + gambar, dan kuota berkurang 1.

---

## Fase 6: Pembelian kuota & pembayaran otomatis (lokal)

- [ ] Halaman paket: pilih 15x atau 50x
- [ ] `POST /api/payment/create`: simpan `Transaction` (status `PENDING`) → minta **Snap token** ke Midtrans Sandbox → tampilkan popup Snap
- [ ] **Konfirmasi tanpa webhook** (karena Midtrans tidak bisa memanggil `localhost`):
  - [ ] Setelah popup selesai, browser memanggil `POST /api/payment/check/[orderId]`
  - [ ] Server **menanyakan sendiri status transaksi ke API Midtrans** (jangan percaya data dari browser)
  - [ ] Halaman "menunggu pembayaran" mengecek ulang otomatis tiap beberapa detik
- [ ] `markPaid(orderId)` dalam **`prisma.$transaction`**: ubah status jadi `PAID` **hanya jika sebelumnya `PENDING`**, lalu tambah kuota user. Pengecekan berulang tidak boleh menambah kuota dua kali.
- [ ] Mode `PAYMENT_MODE=simulasi`: halaman bayar palsu yang memanggil `markPaid` yang sama
- [ ] Halaman "Pembayaran berhasil / menunggu / gagal"
- [ ] Uji metode di Sandbox (QRIS, GoPay, VA bank) dengan simulator Midtrans
- [ ] *(Opsional, nilai tambah)* webhook `POST /api/payment/notify` dengan verifikasi `signature_key` (SHA-512), diuji lewat tunnel ngrok/cloudflared

**Selesai jika:** membayar di Sandbox (atau mode simulasi) → kuota otomatis bertambah tanpa diubah manual oleh admin.

---

## Fase 7: Dashboard admin

- [ ] Ringkasan: total user, total transaksi, total pendapatan (hanya yang `PAID`), grafik pendapatan per bulan
- [ ] Daftar user (cari email, lihat & ubah kuota manual)
- [ ] Riwayat transaksi (filter status & tanggal)
- [ ] Kelola paket: tambah, ubah harga/jumlah kuota, nonaktifkan
- [ ] Semua halaman dan aksi admin dicek dengan `requireAdmin()` di server, bukan hanya disembunyikan di tampilan

**Selesai jika:** admin bisa melihat semua angka dan mengubah harga paket.

---

## Fase 8: Pengamanan & penyempurnaan

- [ ] Cookie sesi `httpOnly` + `sameSite: 'lax'`
- [ ] Batas percobaan login sederhana
- [ ] Pesan error yang ramah (AI gagal, gambar tidak ditemukan, pembayaran kedaluwarsa)
- [ ] Uji manual: kuota habis, klik "Cari" berkali-kali dengan cepat, cek status pembayaran berulang

---

## Fase 9: Persiapan demo / pengumpulan tugas

- [ ] Data contoh (seed): 1 admin, beberapa user, beberapa transaksi, supaya dashboard admin tidak kosong
- [ ] `README.md`: cara install (`npm install`), isi `.env.example`, `npx prisma migrate dev`, `npm run dev`, akun demo
- [ ] Skenario demo: daftar → 3x cari outfit → kuota habis → beli paket → kuota bertambah → buka dashboard admin
- [ ] Coba jalankan dari folder bersih agar yakin bisa dijalankan dosen/penguji
- [ ] Siapkan `AI_MODE=contoh` dan `PAYMENT_MODE=simulasi` sebagai cadangan kalau internet saat presentasi bermasalah

---

## Urutan & ketergantungan

```
0 → 1 → 2 → 3 ─┐
             └→ 4 → 5 → 6 → 7 → 8 → 9
```

Fase 3 (UI) bisa dikerjakan bersamaan dengan Fase 4 karena tidak saling bergantung.
