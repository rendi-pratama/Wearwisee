import Link from "next/link";
import { one } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { byId, CATEGORIES, HERO, HERO_RESULT, LOOKS, type Look } from "@/lib/photos";
import { rupiah } from "@/lib/format";
import { getSettings } from "@/lib/settings";
import { Icon } from "@/components/Icon";
import { PaletteStrip } from "@/components/PaletteStrip";
import { Parallax } from "@/components/Parallax";
import { HowItWorks } from "@/components/HowItWorks";

function LookCard({ look }: { look: Look }) {
  return (
    <Link href={`/cari?q=${encodeURIComponent(look.q)}`} className="group mb-8 block break-inside-avoid">
      <img src={look.photo.src} alt={look.photo.alt} loading="lazy" className="w-full rounded-[8px] bg-mist object-cover transition-opacity duration-150 group-hover:opacity-90" />
      <div className="mt-3 flex items-center justify-between gap-3">
        <p className="text-[15px] font-medium transition-colors group-hover:text-soga">{look.judul}</p>
        <PaletteStrip colors={look.palet} size={10} />
      </div>
      <p className="mt-1 text-[13px] leading-5 text-muted">
        <span className="text-sub">{look.acara}</span> {look.atasan}, {look.bawahan.toLowerCase()}
      </p>
    </Link>
  );
}

/** Contoh untuk bagian "Cara kerja": foto yang belum dipakai di bagian lain halaman depan. */
const STEP_PHOTOS = [byId(40529589), byId(27642612), byId(7164499)] as const;
const STEP_RESULT = {
  photo: STEP_PHOTOS[2],
  judul: "Rajut hitam & celana putih",
  rows: [
    ["Atasan", "Rajut tipis hitam"],
    ["Bawahan", "Celana bahan putih"],
    ["Alas kaki", "Loafers cokelat tua"],
  ] as [string, string][],
  palet: ["#1C1C1C", "#F7F5F0", "#7A4E32"],
};

/* Kecepatan parallax tiap kolom lookbook, agar grid terasa bergelombang saat di-scroll. */
const COLUMN_SPEEDS = [0, 0.12, 0.04];

export default async function HomePage() {
  const user = await getCurrentUser();
  const cheapest = one<{ price: number }>("SELECT MIN(price) AS price FROM packages WHERE is_active = 1");
  const columns = COLUMN_SPEEDS.map((_, c) => LOOKS.filter((__, i) => i % COLUMN_SPEEDS.length === c));

  return (
    <>
      {/* Hero: teks dan form di kiri, contoh hasil Wearwise di kanan */}
      <section className="container-page grid items-center gap-12 py-12 lg:min-h-[calc(100svh-108px)] lg:grid-cols-[1fr_1fr] lg:gap-16 lg:py-16">
        <div className="max-w-xl">
          <h1 className="heading text-[40px] leading-[1.06] tracking-[-0.02em] sm:text-[56px] sm:tracking-[-0.03em] xl:text-[64px]">
            Bilang mau ke mana, Wearwise pilihkan outfitnya
          </h1>
          <p className="mt-6 max-w-[36rem] text-[18px] leading-[28px] text-sub">
            Ceritakan acaramu dalam satu kalimat. Kamu dapat tiga kombinasi lengkap dari atasan sampai alas kaki, lengkap
            dengan palet warna dan foto inspirasi.
          </p>

          <form action="/cari" className="mt-8 flex flex-col gap-3 sm:flex-row">
            <label htmlFor="hero-q" className="sr-only">Outfit seperti apa yang kamu cari</label>
            <div className="relative flex-1">
              <Icon name="search" size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
              <input id="hero-q" name="q" placeholder="Contoh: kondangan siang, batik" className="field h-12 pl-11" />
            </div>
            <button className="btn btn-primary h-12 px-6">Cari outfit</button>
          </form>

          <p className="mt-4 text-[13px] text-muted">
            {user ? `Sisa kuotamu ${user.quota} pencarian` : "Gratis 3 pencarian setelah daftar"}
          </p>
        </div>

        <figure className="relative mx-auto w-full max-w-[520px] lg:mr-0">
          {/* Parallax: foto bergerak lebih lambat di dalam bingkainya */}
          <div className="overflow-hidden rounded-[12px] bg-mist">
            <Parallax speed={0.12}>
              <img src={HERO.src} alt={HERO.alt} className="aspect-[4/5] w-full scale-[1.15] object-cover object-top" />
            </Parallax>
          </div>
          {/* Kartu contoh hasil bergerak sedikit lebih cepat, terasa melayang di atas foto */}
          <Parallax speed={-0.08} className="absolute inset-x-4 bottom-4 sm:inset-x-auto sm:-left-12 sm:bottom-8 sm:w-[320px]">
            <figcaption className="rounded-[12px] border border-line bg-card p-5 shadow-[0_8px_24px_rgba(31,27,22,0.08)]">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[13px] text-muted">Contoh hasil untuk {HERO_RESULT.acara.toLowerCase()}</span>
                <PaletteStrip colors={HERO_RESULT.palet} />
              </div>
              <p className="mt-2 text-[16px] font-medium leading-6">{HERO_RESULT.judul}</p>
              <dl className="mt-3 border-t border-line text-[13px]">
                {HERO_RESULT.rows.map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[72px_1fr] gap-3 border-b border-line py-2 last:border-b-0">
                    <dt className="text-muted">{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </figcaption>
          </Parallax>
        </figure>
      </section>

      {/* Kategori acara */}
      <section className="container-page pt-16">
        <div className="flex items-end justify-between gap-4">
          <h2 className="heading text-[28px] sm:text-[32px]">Mulai dari acaramu</h2>
          <Link href="/cari" className="hidden text-[14px] text-sub transition-colors hover:text-ink sm:block">Cari bebas</Link>
        </div>
        <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-6">
          {CATEGORIES.map((c) => (
            <li key={c.slug}>
              <Link href={`/cari?q=${encodeURIComponent(c.prompt)}&activity=${encodeURIComponent(c.name)}`} className="group block">
                <img src={c.photo.src} alt={c.photo.alt} loading="lazy" className="aspect-[3/4] w-full rounded-[8px] bg-mist object-cover transition-opacity duration-150 group-hover:opacity-90" />
                <p className="mt-3 text-[15px] font-medium transition-colors group-hover:text-soga">{c.name}</p>
                <p className="mt-1 text-[13px] leading-5 text-muted">{c.blurb}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Cara kerja: kolom kiri pinned, panel kanan lewat satu per satu */}
      <HowItWorks photos={[STEP_PHOTOS[0], STEP_PHOTOS[1], STEP_PHOTOS[2]]} result={STEP_RESULT} />

      {/* Lookbook: judul pinned di kiri, kolom foto ber-parallax di kanan */}
      <section className="container-page pt-24">
        <div className="grid gap-8 lg:grid-cols-[260px_1fr] lg:gap-16">
          <div className="lg:sticky lg:top-[140px] lg:h-fit">
            <h2 className="heading text-[28px] sm:text-[36px]">Lookbook</h2>
            <p className="mt-2 max-w-xs text-[15px] leading-6 text-sub">
              Dua belas tampilan untuk berbagai acara. Pilih satu untuk mencari yang mirip
            </p>
            <Link href="/cari" className="btn btn-secondary mt-6 hidden lg:inline-flex">Cari bebas</Link>
          </div>

          {/* Desktop: 3 kolom dengan kecepatan berbeda */}
          <div className="hidden grid-cols-3 gap-6 lg:grid">
            {columns.map((col, c) => (
              <div key={c} className={c === 1 ? "pt-16" : ""}>
                <Parallax speed={COLUMN_SPEEDS[c]}>
                  {col.map((l) => (
                    <LookCard key={l.judul} look={l} />
                  ))}
                </Parallax>
              </div>
            ))}
          </div>

          {/* HP & tablet: masonry biasa tanpa parallax */}
          <div className="columns-2 gap-4 md:columns-3 lg:hidden">
            {LOOKS.map((l) => (
              <LookCard key={l.judul} look={l} />
            ))}
          </div>
        </div>
      </section>

      {/* Strip layanan */}
      <section className="container-page pt-16">
        <ul className="grid divide-y divide-line rounded-[12px] border border-line bg-card md:grid-cols-3 md:divide-x md:divide-y-0">
          <li className="p-6">
            <p className="text-[15px] font-medium">Coba pakai di fotomu</p>
            <p className="mt-1 text-[14px] leading-[22px] text-sub">
              Lihat outfit pilihan di fotomu sendiri. Foto yang diunggah dihapus otomatis setelah 24 jam.{" "}
              <Link href="/tryon" className="link">Coba sekarang</Link>
            </p>
          </li>
          <li className="p-6">
            <p className="text-[15px] font-medium">{getSettings().free_quota} pencarian gratis</p>
            <p className="mt-1 text-[14px] leading-[22px] text-sub">
              Setiap akun baru langsung bisa mencoba.{" "}
              {!user && <Link href="/daftar" className="link">Daftar</Link>}
            </p>
          </li>
          <li className="p-6">
            <p className="text-[15px] font-medium">
              Kuota mulai {cheapest?.price ? rupiah(cheapest.price) : "-"}
            </p>
            <p className="mt-1 text-[14px] leading-[22px] text-sub">
              Bayar dengan QRIS, GoPay, DANA, ShopeePay, atau transfer bank.{" "}
              <Link href="/kuota" className="link">Lihat paket</Link>
            </p>
          </li>
        </ul>
      </section>
    </>
  );
}
