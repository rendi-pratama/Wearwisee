import Link from "next/link";
import { all, type Package } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { CATEGORIES, HERO } from "@/lib/photos";
import { rupiah } from "@/lib/format";

const STEPS = [
  { n: "1", title: "Ceritakan", text: "Tulis kebutuhanmu: acara, gaya, warna favorit, suasana hati. Boleh tambah foto referensi." },
  { n: "2", title: "AI memahami", text: "Wearwise membaca permintaanmu dan menyusun kombinasi yang realistis untuk iklim tropis." },
  { n: "3", title: "Dapat inspirasi", text: "Tiga kombinasi outfit lengkap, palet warna, tips, dan foto inspirasi yang relevan." },
];

export default async function HomePage() {
  const user = await getCurrentUser();
  const packages = all<Package>("SELECT * FROM packages WHERE is_active = 1 ORDER BY price");
  const startHref = user ? "/cari" : "/daftar";

  return (
    <>
      {/* Hero: foto penuh + scrim + judul */}
      <section className="relative isolate overflow-hidden">
        <img src={HERO.src} alt={HERO.alt} className="absolute inset-0 -z-10 h-full w-full object-cover object-[50%_25%]" />
        <div className="scrim absolute inset-0 -z-10" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/70 via-black/30 to-transparent" />
        <div className="mx-auto flex min-h-[520px] max-w-6xl flex-col justify-end px-4 pb-14 pt-24 sm:min-h-[600px]">
          <p className="eyebrow !text-orange">AI Fashion Finder</p>
          <h1 className="mt-2 max-w-2xl font-display text-[44px] font-bold leading-[1.05] tracking-[-1px] sm:text-[64px] lg:text-[80px] lg:leading-[84px]">
            Cerita dulu. Outfit menyusul.
          </h1>
          <p className="mt-4 max-w-xl text-[19px] leading-[27px] text-white/80 sm:text-[21px] sm:leading-[29px]">
            Bilang mau ke mana dan ingin terlihat seperti apa. Wearwise mencarikan kombinasi pakaian dan inspirasi
            gambarnya, seperti mesin pencari khusus fashion.
          </p>

          {/* Kotak pencarian langsung dari halaman depan */}
          <form action="/cari" className="mt-8 flex w-full max-w-xl flex-col gap-2 rounded-[22px] bg-[rgba(29,29,31,0.8)] p-2 backdrop-blur-xl sm:flex-row">
            <label htmlFor="hero-q" className="sr-only">Cari outfit</label>
            <input
              id="hero-q"
              name="q"
              placeholder="Contoh: outfit kuliah hari Senin, warna earth tone"
              className="min-w-0 flex-1 bg-transparent px-4 py-3 text-[17px] outline-none placeholder:text-label-2"
            />
            <button className="btn btn-primary">Cari outfit</button>
          </form>
          <p className="mt-3 text-[13px] text-white/60">
            {user ? `Sisa kuotamu: ${user.quota} pencarian.` : "Daftar gratis, langsung dapat 3 kali pencarian."}
          </p>
        </div>
      </section>

      {/* Kategori: bento foto */}
      <section className="mx-auto max-w-6xl px-4 pt-16">
        <p className="eyebrow">Kategori</p>
        <h2 className="mt-1 font-display text-[34px] font-bold leading-[41px]">Mulai dari acaramu</h2>
        <div className="mt-6 grid auto-rows-[220px] grid-cols-2 gap-3 sm:auto-rows-[260px] lg:grid-cols-4">
          {CATEGORIES.map((c, i) => (
            <Link
              key={c.slug}
              href={`/cari?q=${encodeURIComponent(c.prompt)}&activity=${encodeURIComponent(c.name)}`}
              className={`group relative isolate overflow-hidden rounded-[22px] ${
                i === 0 ? "col-span-2 row-span-2" : i === 3 ? "col-span-2" : ""
              }`}
            >
              <img
                src={c.photo.src}
                alt={c.photo.alt}
                loading="lazy"
                className="absolute inset-0 -z-10 h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="scrim absolute inset-0 -z-10" />
              <div className="flex h-full flex-col justify-end p-5">
                <h3 className={`font-display font-bold ${i === 0 ? "text-[34px]" : "text-[22px]"}`}>{c.name}</h3>
                <p className="mt-1 text-[15px] leading-5 text-white/80">{c.blurb}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Cara kerja: diagram 3 langkah */}
      <section className="mx-auto max-w-6xl px-4 pt-20">
        <p className="eyebrow">Cara kerja</p>
        <h2 className="mt-1 font-display text-[34px] font-bold leading-[41px]">Tiga langkah, tanpa ribet</h2>
        <ol className="mt-6 grid gap-3 md:grid-cols-[1fr_auto_1fr_auto_1fr] md:items-stretch">
          {STEPS.map((s, i) => (
            <li key={s.n} className="contents">
              <div className={`rounded-[14px] p-5 ${i === 1 ? "bg-blue" : "bg-card"}`}>
                <span className={`text-[13px] font-semibold ${i === 1 ? "text-white/80" : "text-muted"}`}>Langkah {s.n}</span>
                <h3 className="mt-1 text-[20px] font-semibold">{s.title}</h3>
                <p className={`mt-2 text-[15px] leading-5 ${i === 1 ? "text-white/85" : "text-label-2"}`}>{s.text}</p>
              </div>
              {i < STEPS.length - 1 && (
                <div aria-hidden className="flex items-center justify-center text-[22px] text-muted md:px-1">
                  <span className="rotate-90 md:rotate-0">→</span>
                </div>
              )}
            </li>
          ))}
        </ol>
      </section>

      {/* Angka singkat */}
      <section className="mx-auto grid max-w-6xl gap-3 px-4 pt-6 sm:grid-cols-3">
        {[
          { value: "3", label: "pencarian gratis untuk akun baru" },
          { value: "3", label: "kombinasi outfit di setiap hasil" },
          { value: "5 MB", label: "batas foto referensi yang bisa diunggah" },
        ].map((s) => (
          <div key={s.label} className="card p-6">
            <p className="font-display text-[64px] font-bold leading-[64px] tracking-[-1.5px] text-blue tabular-nums">{s.value}</p>
            <p className="mt-2 text-[15px] text-label-2">{s.label}</p>
          </div>
        ))}
      </section>

      {/* Harga */}
      <section className="mx-auto max-w-6xl px-4 pt-20">
        <p className="eyebrow">Harga</p>
        <h2 className="mt-1 font-display text-[34px] font-bold leading-[41px]">Kuota habis? Tambah kapan saja</h2>
        <p className="mt-2 max-w-xl text-label-2">Bayar lewat QRIS, GoPay, DANA, atau transfer bank. Kuota masuk otomatis setelah pembayaran terkonfirmasi.</p>
        <div className="mt-6 grid gap-3 md:grid-cols-3">
          <div className="card p-6">
            <h3 className="text-[20px] font-semibold">Gratis</h3>
            <p className="mt-3 font-display text-[40px] font-bold">Rp0</p>
            <p className="text-label-2">3 pencarian untuk akun baru</p>
            <Link href={startHref} className="btn btn-secondary mt-6 w-full">{user ? "Mulai cari" : "Daftar gratis"}</Link>
          </div>
          {packages.map((p, i) => (
            <div key={p.id} className={`rounded-[22px] p-6 ${i === packages.length - 1 ? "bg-blue" : "bg-card"}`}>
              <h3 className="text-[20px] font-semibold">{p.name}</h3>
              <p className="mt-3 font-display text-[40px] font-bold">{rupiah(p.price)}</p>
              <p className={i === packages.length - 1 ? "text-white/80" : "text-label-2"}>
                {p.quota_amount} pencarian · {rupiah(Math.round(p.price / p.quota_amount))}/pencarian
              </p>
              <Link
                href="/kuota"
                className={`btn mt-6 w-full ${i === packages.length - 1 ? "bg-white text-black hover:bg-white/90" : "btn-primary"}`}
              >
                Beli paket
              </Link>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
