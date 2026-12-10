import type { CSSProperties } from "react";
import Link from "next/link";
import type { Recommendation } from "@/lib/ai";
import type { Photo } from "@/lib/photos";
import { Icon } from "./Icon";
import { OutfitCard } from "./OutfitCard";
import { PaletteStrip } from "./PaletteStrip";

/** `mode` dan `gallery` dicatat sejak versi ini; pencarian lama tidak memilikinya. */
export type SearchResult = { rec: Recommendation; photos: Photo[][]; gallery?: Photo[]; mode?: "contoh" | "claude" | "unsplash" };

/** Tampilan hasil rekomendasi bergaya lookbook. Dipakai di halaman Cari dan Riwayat. */
export function ResultView({ result }: { result: SearchResult }) {
  const { rec, photos, gallery, mode } = result;
  // Pencarian langsung ke Unsplash: hanya foto, tanpa rangkaian outfit.
  const direct = rec.outfits.length === 0;
  return (
    <div>
      <div className="flex flex-col gap-4 border-b border-line pb-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="heading text-[24px] leading-[30px]">{direct ? "Hasil pencarian" : "Rekomendasi untukmu"}</h2>
            {mode === "unsplash" && (
              <span className="badge bg-mist text-sub" title="Kalimatmu dikirim apa adanya ke pencarian Unsplash">
                Langsung dari Unsplash
              </span>
            )}
            {mode === "contoh" && (
              <span className="badge bg-mist text-sub" title="Dirangkai dari kata kunci kalimatmu, foto dari Unsplash. Isi ANTHROPIC_API_KEY dan AI_MODE=claude untuk jawaban AI">
                Tanpa AI
              </span>
            )}
          </div>
          <p className="mt-2 text-[15px] leading-[24px] text-sub">{rec.ringkasan}</p>
        </div>
        {rec.palet_warna.length > 0 && (
          <div className="shrink-0">
            <PaletteStrip colors={rec.palet_warna.map((w) => w.hex)} size={20} label={`Palet warna: ${rec.palet_warna.map((w) => w.nama).join(", ")}`} />
            <p className="mt-2 text-[12px] text-muted">{rec.palet_warna.map((w) => w.nama).join(", ")}</p>
          </div>
        )}
      </div>

      {!direct && (
      <div className="mt-8 grid gap-x-6 gap-y-12 md:grid-cols-3">
        {rec.outfits.map((o, i) => (
          <OutfitCard key={o.judul + i + (photos[i]?.[0]?.src ?? "")} photos={photos[i] ?? []} judul={o.judul} index={i}>
            <h3 className="mt-4 text-[18px] font-medium leading-6">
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
          </OutfitCard>
        ))}
      </div>

      )}

      {rec.tips.length > 0 && (
      <div className="mt-12 rounded-[12px] border border-line bg-card p-6">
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
      )}

      {gallery && gallery.length > 0 && (
        <section className={direct ? "mt-8" : "mt-12"}>
          {!direct && (
            <>
              <h3 className="heading text-[22px]">Inspirasi lain</h3>
              <p className="mt-1 text-[14px] text-sub">Foto dengan suasana serupa untuk referensi tambahan</p>
            </>
          )}
          <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
            {gallery.map((p, i) => (
              <div key={p.src} className="rise relative overflow-hidden rounded-[8px] bg-mist" style={{ "--i": direct ? i : i + 3 } as CSSProperties}>
                <a href={p.page} target="_blank" rel="noreferrer" title={`${p.alt} (buka sumber foto)`} className="zoom-on-hover block overflow-hidden">
                  <img src={p.src} alt={p.alt} loading="lazy" className="aspect-[3/4] w-full object-cover" />
                </a>
                <Link
                  href={`/tryon?ref=${encodeURIComponent(p.src)}&judul=${encodeURIComponent(direct ? "Hasil pencarian" : "Inspirasi lain")}`}
                  className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-[8px] bg-card/95 px-2.5 py-1.5 text-[12px] font-medium text-ink shadow-sm transition-colors hover:bg-card"
                >
                  <Icon name="user" size={14} />
                  Coba pakai
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
