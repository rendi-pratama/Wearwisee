import Link from "next/link";
import type { Recommendation } from "@/lib/ai";
import type { Photo } from "@/lib/photos";
import { Icon } from "./Icon";
import { PaletteStrip } from "./PaletteStrip";

/** `mode` dan `gallery` dicatat sejak versi ini; pencarian lama tidak memilikinya. */
export type SearchResult = { rec: Recommendation; photos: Photo[][]; gallery?: Photo[]; mode?: "contoh" | "claude" };

function PhotoLink({ p, className }: { p: Photo; className: string }) {
  return (
    <a href={p.page} target="_blank" rel="noreferrer" title={p.alt} className="block overflow-hidden bg-mist transition-opacity duration-150 hover:opacity-90">
      <img src={p.src} alt={p.alt} loading="lazy" className={`w-full object-cover ${className}`} />
    </a>
  );
}

/** Tampilan hasil rekomendasi bergaya lookbook. Dipakai di halaman Cari dan Riwayat. */
export function ResultView({ result }: { result: SearchResult }) {
  const { rec, photos, gallery, mode } = result;
  return (
    <div>
      <div className="flex flex-col gap-4 border-b border-line pb-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="heading text-[24px] leading-[30px]">Rekomendasi untukmu</h2>
            {mode === "contoh" && (
              <span className="badge bg-mist text-sub" title="AI_MODE=contoh: jawaban disiapkan, bukan dari AI sungguhan">
                Mode contoh
              </span>
            )}
          </div>
          <p className="mt-2 text-[15px] leading-[24px] text-sub">{rec.ringkasan}</p>
        </div>
        <div className="shrink-0">
          <PaletteStrip colors={rec.palet_warna.map((w) => w.hex)} size={20} label={`Palet warna: ${rec.palet_warna.map((w) => w.nama).join(", ")}`} />
          <p className="mt-2 text-[12px] text-muted">{rec.palet_warna.map((w) => w.nama).join(" · ")}</p>
        </div>
      </div>

      <div className="mt-8 grid gap-x-6 gap-y-12 md:grid-cols-3">
        {rec.outfits.map((o, i) => {
          const [main, ...rest] = photos[i] ?? [];
          return (
            <article key={o.judul + i}>
              {main && (
                <div className="overflow-hidden rounded-[8px]">
                  <PhotoLink p={main} className="aspect-[4/5]" />
                  {rest.length > 0 && (
                    <div className="mt-1 grid grid-cols-3 gap-1">
                      {rest.slice(0, 3).map((p) => (
                        <PhotoLink key={p.src} p={p} className="aspect-square" />
                      ))}
                    </div>
                  )}
                </div>
              )}
              <h3 className="mt-4 text-[17px] font-medium leading-6">
                <span className="text-muted tabular-nums">{i + 1}. </span>
                {o.judul}
              </h3>
              <p className="mt-1 text-[14px] leading-[22px] text-sub">{o.deskripsi}</p>
              <dl className="mt-4 border-t border-line text-[14px]">
                {[
                  ["Atasan", o.atasan],
                  ["Bawahan", o.bawahan],
                  ["Alas kaki", o.alas_kaki],
                ].map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[80px_1fr] gap-3 border-b border-line py-2">
                    <dt className="text-muted">{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
              {o.aksesori.length > 0 && (
                <ul className="mt-3 flex flex-wrap gap-1" aria-label="Aksesori">
                  {o.aksesori.map((a) => (
                    <li key={a} className="chip">{a}</li>
                  ))}
                </ul>
              )}
              {main && (
                <Link
                  href={`/tryon?ref=${encodeURIComponent(main.src)}&judul=${encodeURIComponent(o.judul)}`}
                  className="btn btn-secondary mt-4 w-full"
                >
                  <Icon name="user" size={16} />
                  Coba pakai di fotoku
                </Link>
              )}
            </article>
          );
        })}
      </div>

      <div className="mt-12 rounded-[12px] bg-mist p-6">
        <h3 className="text-[15px] font-medium">Tips</h3>
        <ul className="mt-3 grid gap-3 md:grid-cols-2">
          {rec.tips.map((t) => (
            <li key={t} className="flex gap-2 text-[14px] leading-[22px] text-sub">
              <Icon name="check" size={16} className="mt-[3px] shrink-0 text-muted" />
              <span>{t}</span>
            </li>
          ))}
        </ul>
      </div>

      {gallery && gallery.length > 0 && (
        <section className="mt-12">
          <h3 className="heading text-[22px]">Inspirasi lain</h3>
          <p className="mt-1 text-[14px] text-sub">Foto dengan suasana serupa untuk referensi tambahan</p>
          <div className="mt-6 columns-2 gap-3 md:columns-4">
            {gallery.map((p) => (
              <a
                key={p.src}
                href={p.page}
                target="_blank"
                rel="noreferrer"
                title={p.alt}
                className="mb-3 block break-inside-avoid overflow-hidden rounded-[8px] bg-mist transition-opacity duration-150 hover:opacity-90"
              >
                <img src={p.src} alt={p.alt} loading="lazy" className="w-full object-cover" />
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
