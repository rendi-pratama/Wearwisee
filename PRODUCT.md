# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Anak muda Indonesia — mahasiswa dan pekerja muda — yang bingung mau memakai apa untuk acara tertentu (kuliah, kerja, kondangan/formal, jalan-jalan, santai). Mereka membuka Wearwise di HP atau laptop sesaat sebelum acara atau saat merencanakan outfit.

Audiens kedua: dosen/penguji yang menilai proyek ini sebagai tugas website.

## Product Purpose

Wearwise adalah "mesin pencari khusus fashion" berbasis AI. Pengguna menceritakan kebutuhannya (acara, gaya, warna favorit, suasana hati, opsional foto referensi), lalu mendapat tiga kombinasi outfit lengkap (atasan, bawahan, alas kaki, aksesori), palet warna, tips, dan foto inspirasi. Sukses = pengguna mencoba pencarian dalam hitungan detik setelah datang, dan pulang dengan ide outfit yang bisa langsung dipakai.

## Positioning

Wearwise mencarikan inspirasi dari cerita pengguna dan tidak menjual pakaian. Atas permintaan klien, ada fitur tambahan "Coba pakai" (virtual try-on via Perfect Corp / YouCam API) untuk melihat outfit hasil rekomendasi di foto pengguna; foto pengguna dihapus otomatis setelah 24 jam.

## Operating Context

- Akun dengan 3 kuota pencarian gratis; kuota tambahan dibeli dalam paket (15× dan 50×, harga diatur admin).
- Pembayaran: QRIS, GoPay, DANA (via QRIS), ShopeePay, transfer bank (VA) melalui Midtrans Sandbox, atau mode simulasi untuk demo offline.
- Admin memantau pengguna, transaksi, pendapatan, sisa kuota, dan mengelola paket/harga.
- Berjalan hanya di lokal (localhost) sebagai tugas; tidak di-deploy.

## Capabilities and Constraints

- Next.js 16 (App Router) + TypeScript/TSX, Tailwind CSS 4, SQLite bawaan Node (`node:sqlite`).
- AI: Claude API (structured output) atau mode jawaban contoh; foto inspirasi dari Pexels API atau foto bawaan Pexels.
- Bahasa antarmuka: Bahasa Indonesia, santai tapi sopan.
- Harus nyaman dipakai di HP dan laptop.

## Brand Commitments

- Nama: Wearwise.
- Pengguna menolak gaya "Apple style" / iOS dan desain yang terlihat seperti template.
- Arah visual yang dipilih pengguna: standar kategori toko fashion online (bersih, latar putih, grid foto), dijalankan dengan kerapian setara Zalora dan Lookbook. Ini preferensi tetap.

## Evidence on Hand

- Foto fashion berlisensi Pexels (daftar dan halaman sumber di `src/lib/photos.ts`).
- Tidak ada testimoni, jumlah pengguna, logo media, atau klaim performa nyata. Jangan mengarang angka, testimoni, atau partner.

## Product Principles

1. Pencarian dulu: alat cari adalah hal pertama yang bisa disentuh pengunjung.
2. Tunjukkan, jangan klaim: hasil rekomendasi (outfit nyata, foto, warna) adalah bukti terbaik.
3. Realistis untuk Indonesia: iklim tropis, barang yang mudah dicari, bahasa sehari-hari.
4. Jujur soal mode: mode contoh dan simulasi selalu diberi label.
