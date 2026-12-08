import type { CSSProperties } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CATEGORIES, categoryBySlug, libraryIn, looksIn, type Photo } from "@/lib/photos";
import { searchUnsplash } from "@/lib/unsplash";
import type { PhotoHints } from "@/lib/pexels";
import { Icon } from "@/components/Icon";
import { PaletteStrip } from "@/components/PaletteStrip";
import { FilterLinks } from "@/components/dash";

type Params = Promise<{ slug: string }>;
type SP = Promise<{ untuk?: string }>;

const FOR = {
  semua: { label: "Semua", hints: {} as PhotoHints },
  wanita: { label: "Wanita", hints: { gender: "wanita" } as PhotoHints },
  pria: { label: "Pria", hints: { gender: "pria" } as PhotoHints },
  hijab: { label: "Berhijab", hints: { gender: "wanita", hijab: true } as PhotoHints },
} as const;
type ForKey = keyof typeof FOR;

export async function generateMetadata({ params }: { params: Params }) {
  const c = categoryBySlug((await params).slug);
  return { title: c ? `Outfit ${c.name.toLowerCase()} — Wearwise` : "Kategori — Wearwise" };
}

/** Cocokkan foto perpustakaan dengan filter (pakai tag gender/hijab). */
function fits(p: Photo, key: ForKey) {
  const t = p.tags ?? [];
  if (key === "pria") return t.includes("pria");
  if (key === "wanita") return t.includes("wanita");
  if (key === "hijab") return t.includes("hijab");
  return true;
}

const tryonHref = (src: string, judul: string) => `/tryon?ref=${encodeURIComponent(src)}&judul=${encodeURIComponent(judul)}`;

export default async function KategoriPage({ params, searchParams }: { params: Params; searchParams: SP }) {
  const c = categoryBySlug((await params).slug);
  if (!c) notFound();
  const sp = await searchParams;
  const key: ForKey = sp.untuk && sp.untuk in FOR ? (sp.untuk as ForKey) : "semua";

  const looks = looksIn(c).filter((l) => fits(l.photo, key));
  const used = new Set(looks.map((l) => l.photo.src));
  const fromLibrary = libraryIn(c).filter((p) => fits(p, key) && !used.has(p.src));
  // Galeri tambahan dari Unsplash (disimpan 6 jam). Kalau API tidak tersedia, cukup foto bawaan.
  const fromUnsplash = (await searchUnsplash(c.en, { ...FOR[key].hints, activity: c.slug })) ?? [];
  const seen = new Set<string>();
  const gallery = [...fromLibrary, ...fromUnsplash].filter((p) => {
    const id = p.page || p.src;
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });

  const others = CATEGORIES.filter((x) => x.slug !== c.slug);
  const filterHref = (k: ForKey) => `/kategori/${c.slug}${k === "semua" ? "" : `?untuk=${k}`}`;

  return (
    <div className="container-page py-8">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-[13px] text-muted">
        <Link href="/" className="transition-colors hover:text-ink">Beranda</Link>
        <Icon name="chevronRight" size={14} />
        <span className="text-ink">{c.name}</span>
      </nav>

      <header className="mt-6 flex flex-col gap-6 border-b border-line pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <h1 className="heading text-[32px] leading-[1.15] sm:text-[40px]">Outfit {c.name.toLowerCase()}</h1>
          <p className="mt-3 text-[16px] leading-6 text-sub">{c.blurb}. Pilih contoh di bawah untuk dicoba di fotomu, atau minta Wearwise merangkai yang sesuai acaramu</p>
        </div>
        <div className="shrink-0">
          <Link href={`/cari?q=${encodeURIComponent(c.prompt)}&activity=${encodeURIComponent(c.name)}`} className="btn btn-primary">
            <Icon name="search" size={16} />
            Rangkai untukku
          </Link>
          <p className="mt-2 text-[13px] text-muted lg:text-right">Memakai 1 kuota pencarian</p>
        </div>
      </header>

      <div className="mt-6">
        <FilterLinks
          active={key}
          items={(Object.keys(FOR) as ForKey[]).map((k) => ({ key: k, label: FOR[k].label, href: filterHref(k) }))}
        />
      </div>

      {looks.length > 0 && (
        <section className="mt-10">
          <h2 className="heading text-[22px]">Outfit siap pakai</h2>
          <p className="mt-1 text-[14px] text-sub">Lengkap dengan atasan, bawahan, dan palet warnanya</p>
          <ul className="mt-6 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {looks.map((l, i) => (
              <li key={l.judul} className="rise flex flex-col" style={{ "--i": i } as CSSProperties}>
                <Link href={tryonHref(l.photo.src, l.judul)} className="zoom-on-hover block overflow-hidden rounded-[12px] bg-mist" aria-label={`Coba pakai ${l.judul}`}>
                  <img src={l.photo.src} alt={l.photo.alt} loading="lazy" className="aspect-[4/5] w-full object-cover" />
                </Link>
                <div className="mt-4 flex items-center justify-between gap-3">
                  <h3 className="text-[16px] font-medium">{l.judul}</h3>
                  <PaletteStrip colors={l.palet} size={12} />
                </div>
                <dl className="mt-3 divide-y divide-line border-y border-line text-[14px]">
                  <div className="flex justify-between gap-4 py-2">
                    <dt className="text-muted">Atasan</dt>
                    <dd className="text-right">{l.atasan}</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2">
                    <dt className="text-muted">Bawahan</dt>
                    <dd className="text-right">{l.bawahan}</dd>
                  </div>
                </dl>
                <div className="mt-4 flex gap-2">
                  <Link href={tryonHref(l.photo.src, l.judul)} className="btn btn-secondary !h-9 flex-1 !text-[14px]">
                    <Icon name="user" size={16} />
                    Coba pakai
                  </Link>
                  <Link href={`/cari?q=${encodeURIComponent(l.q)}`} className="btn btn-secondary !h-9 flex-1 !text-[14px]">
                    Cari yang mirip
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-14">
        <h2 className="heading text-[22px]">Inspirasi {c.name.toLowerCase()}</h2>
        <p className="mt-1 text-[14px] text-sub">Klik foto untuk membuka sumbernya, atau coba pakai langsung</p>
        {gallery.length === 0 ? (
          <p className="mt-6 rounded-[12px] border border-line bg-card px-5 py-6 text-[14px] text-muted">
            Belum ada foto untuk filter ini. <Link href={filterHref("semua")} className="link">Lihat semua</Link>
          </p>
        ) : (
          <div className="mt-6 columns-2 gap-3 md:columns-3 lg:columns-4">
            {gallery.map((p, i) => (
              <figure key={p.src} className="rise mb-3 break-inside-avoid" style={{ "--i": i } as CSSProperties}>
                <div className="relative overflow-hidden rounded-[8px] bg-mist">
                  <a href={p.page} target="_blank" rel="noreferrer" title={`${p.alt} (buka sumber foto)`} className="zoom-on-hover block overflow-hidden">
                    <img src={p.src} alt={p.alt} loading="lazy" className="w-full object-cover" />
                  </a>
                  <Link
                    href={tryonHref(p.src, `Inspirasi ${c.name.toLowerCase()}`)}
                    className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-[8px] bg-paper/95 px-2.5 py-1.5 text-[12px] font-medium text-ink shadow-sm transition-colors hover:bg-paper"
                  >
                    <Icon name="user" size={14} />
                    Coba pakai
                  </Link>
                </div>
                <figcaption className="mt-1 truncate text-[12px] text-muted">{p.credit}</figcaption>
              </figure>
            ))}
          </div>
        )}
      </section>

      <section className="mt-16 border-t border-line pt-8">
        <h2 className="text-[15px] font-medium">Acara lain</h2>
        <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-5">
          {others.map((o) => (
            <li key={o.slug}>
              <Link href={`/kategori/${o.slug}`} className="group block">
                <img src={o.photo.src} alt={o.photo.alt} loading="lazy" className="aspect-[4/5] w-full rounded-[8px] bg-mist object-cover transition-opacity group-hover:opacity-90" />
                <p className="mt-2 text-[14px] font-medium group-hover:text-soga">{o.name}</p>
                <p className="text-[13px] text-muted">{o.blurb}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
