import type { Recommendation } from "@/lib/ai";
import type { Photo } from "@/lib/photos";
import { Icon } from "./Icon";
import { PaletteStrip } from "./PaletteStrip";

/** `mode` dicatat sejak versi ini; pencarian lama tidak memilikinya. */
export type SearchResult = { rec: Recommendation; photos: Photo[][]; mode?: "contoh" | "claude" };

/** Tampilan hasil rekomendasi bergaya lookbook. Dipakai di halaman Cari dan Riwayat. */
export function ResultView({ result }: { result: SearchResult }) {
  const { rec, photos, mode } = result;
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
          const pics = (photos[i] ?? []).slice(0, 2);
          return (
            <article key={o.judul + i}>
              <div className="grid grid-cols-2 gap-1 overflow-hidden rounded-[8px]">
                {pics.map((p, j) => (
                  <a key={p.src + j} href={p.page} target="_blank" rel="noreferrer" className="block bg-mist transition-opacity hover:opacity-90" title={`Foto: ${p.credit}`}>
                    <img src={p.src} alt={p.alt} loading="lazy" className="aspect-[3/4] w-full object-cover" />
                  </a>
                ))}
              </div>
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
              <p className="mt-3 text-[12px] text-muted">Foto {[...new Set(pics.map((p) => p.credit))].join(", ")}</p>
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
    </div>
  );
}
