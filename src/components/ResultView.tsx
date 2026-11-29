import type { Recommendation } from "@/lib/ai";
import type { Photo } from "@/lib/photos";

export type SearchResult = { rec: Recommendation; photos: Photo[][] };

/** Tampilan hasil rekomendasi. Dipakai di halaman Cari dan halaman Riwayat. */
export function ResultView({ result }: { result: SearchResult }) {
  const { rec, photos } = result;
  return (
    <div className="space-y-4">
      <div className="card p-6">
        <p className="eyebrow">Rekomendasi untukmu</p>
        <p className="mt-2 text-[19px] leading-[27px]">{rec.ringkasan}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          {rec.palet_warna.map((w) => (
            <div key={w.hex + w.nama} className="flex items-center gap-2 rounded-full bg-card-2 py-1 pl-1 pr-3">
              <span className="h-6 w-6 rounded-full border border-white/15" style={{ backgroundColor: w.hex }} />
              <span className="text-[13px]">{w.nama}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {rec.outfits.map((o, i) => (
          <article key={o.judul + i} className="card overflow-hidden">
            <div className="grid h-64 grid-cols-2 gap-0.5">
              {(photos[i] ?? []).slice(0, 2).map((p, j) => (
                <a key={p.src + j} href={p.page} target="_blank" rel="noreferrer" className="relative block overflow-hidden" title={`Foto: ${p.credit}`}>
                  <img src={p.src} alt={p.alt} loading="lazy" className="h-full w-full object-cover transition hover:scale-105" />
                </a>
              ))}
            </div>
            <div className="p-5">
              <p className="eyebrow">Outfit {i + 1}</p>
              <h3 className="mt-1 text-[22px] font-bold leading-7">{o.judul}</h3>
              <p className="mt-2 text-[15px] leading-5 text-label-2">{o.deskripsi}</p>
              <dl className="mt-4 divide-y divide-separator/60 text-[15px]">
                {[
                  ["Atasan", o.atasan],
                  ["Bawahan", o.bawahan],
                  ["Alas kaki", o.alas_kaki],
                ].map(([k, v]) => (
                  <div key={k} className="flex gap-3 py-2">
                    <dt className="w-24 shrink-0 text-muted">{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
              {o.aksesori.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {o.aksesori.map((a) => (
                    <span key={a} className="chip">{a}</span>
                  ))}
                </div>
              )}
              <p className="mt-3 text-[12px] text-muted">
                Foto: {(photos[i] ?? []).slice(0, 2).map((p) => p.credit).join(", ")}
              </p>
            </div>
          </article>
        ))}
      </div>

      <div className="card p-6">
        <p className="eyebrow">Tips</p>
        <ul className="mt-3 space-y-2">
          {rec.tips.map((t) => (
            <li key={t} className="flex gap-3 text-[15px] leading-5">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue" />
              <span>{t}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
