"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { SubmitButton } from "@/components/SubmitButton";
import { ResultView } from "@/components/ResultView";
import { Icon } from "@/components/Icon";
import { searchAction, type FinderState } from "./actions";

const ACTIVITIES = ["Kuliah", "Kerja", "Jalan-jalan", "Formal", "Santai", "Olahraga", "Kencan"];
const STYLES = ["Kasual", "Minimalis", "Streetwear", "Klasik", "Feminin", "Edgy", "Vintage", "Sporty"];
const MOODS = ["Percaya diri", "Santai", "Ceria", "Kalem", "Berani", "Elegan"];
const EXAMPLES = [
  "Presentasi tugas akhir di kampus, ingin rapi tapi tidak kaku",
  "Kondangan siang dengan dress code batik",
  "Interview kerja pertama di startup",
  "Ngopi santai akhir pekan, cuaca panas",
];

type Props = { initialQuery?: string; initialActivity?: string; quota: number };

/** Filter berbentuk chip seperti di toko online; memakai radio agar terkirim lewat form biasa. */
// Pilihan aktif memakai aksen soga (aksen = tanda pilihan).
const CHIP =
  "inline-flex h-8 items-center rounded-[8px] border border-line bg-card px-3 text-[13px] text-sub transition-colors duration-150 hover:text-ink peer-checked:border-soga peer-checked:bg-soga/10 peer-checked:text-soga peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-soga";

function ChipGroup({ name, label, options, defaultValue }: { name: string; label: string; options: string[]; defaultValue?: string }) {
  return (
    <fieldset className="border-t border-line py-5">
      <legend className="label float-left w-full">{label}</legend>
      <div className="clear-both flex flex-wrap gap-2">
        {["", ...options].map((o) => (
          <label key={o || "semua"} className="cursor-pointer">
            <input type="radio" name={name} value={o} defaultChecked={o === (defaultValue ?? "")} className="peer sr-only" />
            <span className={CHIP}>{o || "Semua"}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function FinderForm({ initialQuery, initialActivity, quota }: Props) {
  const [state, formAction, pending] = useActionState<FinderState, FormData>(searchAction, { status: "idle" });
  const [preview, setPreview] = useState<string | null>(null);
  // Teks dibuat "controlled" agar tidak ikut terhapus saat React mereset form setelah submit.
  const [query, setQuery] = useState(initialQuery ?? "");
  const fileRef = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  // Gulir ke hasil setelah pencarian selesai.
  useEffect(() => {
    if (state.status === "done") resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [state]);

  // Bersihkan URL pratinjau foto agar tidak bocor memori.
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const currentQuota = state.status === "done" ? state.quotaLeft : quota;

  return (
    <form
      action={formAction}
      onReset={() => setPreview(null)}
      className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-12 lg:gap-y-0"
    >
      {/* Cerita (HP: paling atas; desktop: kolom kanan atas) */}
      <div className="min-w-0 lg:col-start-2 lg:row-start-1">
        <label htmlFor="query" className="label">Ceritakan kebutuhanmu</label>
        <textarea
          id="query"
          name="query"
          required
          minLength={5}
          maxLength={500}
          rows={3}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Contoh: mau presentasi tugas akhir di depan dosen, ingin terlihat rapi tapi tidak terlalu formal"
          className="field resize-y text-[17px] leading-7"
        />
      </div>

      {/* Filter (HP: di bawah cerita, bisa dilipat; desktop: kolom kiri) */}
      <aside className="lg:col-start-1 lg:row-span-2 lg:row-start-1">
        <div className="flex items-center justify-between pb-3">
          <h2 className="text-[15px] font-medium">Filter</h2>
          <span className="text-[13px] text-muted">Opsional</span>
        </div>
        <ChipGroup name="activity" label="Acara" options={ACTIVITIES} defaultValue={initialActivity} />
        <ChipGroup name="style" label="Gaya" options={STYLES} />
        <ChipGroup name="mood" label="Suasana hati" options={MOODS} />
        <div className="border-t border-line py-5">
          <label htmlFor="color" className="label">Warna favorit</label>
          <input id="color" name="color" maxLength={40} placeholder="Contoh: hijau sage" className="field" />
        </div>
        <div className="border-y border-line py-5">
          <span className="label">Foto referensi</span>
          <div className="flex items-center gap-3">
            {preview ? (
              <img src={preview} alt="Pratinjau foto referensi" className="h-16 w-12 object-cover" />
            ) : (
              <span className="flex h-16 w-12 items-center justify-center border border-dashed border-line text-muted">
                <Icon name="image" size={18} />
              </span>
            )}
            <div className="flex flex-col items-start gap-1">
              <label htmlFor="image" className="link cursor-pointer text-[14px]">
                {preview ? "Ganti foto" : "Unggah foto"}
              </label>
              {preview ? (
                <button
                  type="button"
                  className="text-[13px] text-sale hover:underline"
                  onClick={() => { setPreview(null); if (fileRef.current) fileRef.current.value = ""; }}
                >
                  Hapus
                </button>
              ) : (
                <span className="text-[12px] text-muted">JPG, PNG, WebP. Maks. 5 MB</span>
              )}
            </div>
            <input
              ref={fileRef}
              id="image"
              name="image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                setPreview(f ? URL.createObjectURL(f) : null);
              }}
            />
          </div>
        </div>
      </aside>

      {/* Tombol cari dan hasil */}
      <div className="min-w-0 lg:col-start-2 lg:row-start-2">
        {state.status === "error" && (
          <div role="alert" className="mt-4 flex flex-col gap-3 rounded-[8px] border border-sale/30 bg-sale/5 px-4 py-3 text-[14px] text-sale sm:flex-row sm:items-center sm:justify-between">
            <span>{state.message}</span>
            {state.outOfQuota && <Link href="/kuota" className="btn btn-primary h-10">Beli kuota</Link>}
          </div>
        )}

        <div className="mt-4 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[13px] text-muted">
            1 pencarian memakai 1 kuota · sisa <span className="font-medium text-ink tabular-nums">{currentQuota}</span>
          </p>
          <SubmitButton pendingText="Merangkai outfit…" className="sm:min-w-60">
            <Icon name="search" size={18} />
            Cari outfit
          </SubmitButton>
        </div>

        <div ref={resultRef} className="scroll-mt-40 pt-10">
          {pending && (
            <div aria-live="polite" aria-label="Sedang memuat rekomendasi" className="grid gap-6 md:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div key={i}>
                  <div className="aspect-[3/4] animate-pulse rounded-[8px] bg-mist" />
                  <div className="mt-4 h-4 w-2/3 animate-pulse rounded-[4px] bg-mist" />
                  <div className="mt-2 h-3 w-1/2 animate-pulse rounded-[4px] bg-mist" />
                </div>
              ))}
            </div>
          )}
          {!pending && state.status === "done" && <ResultView result={state.result} />}
          {!pending && state.status !== "done" && (
            <div className="rounded-[12px] border border-dashed border-line px-6 py-10">
              <p className="text-[15px] font-medium">Belum ada ide? Mulai dari salah satu ini</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {EXAMPLES.map((e) => (
                  <button key={e} type="button" onClick={() => setQuery(e)} className="btn btn-secondary !h-9 !px-3 !text-[14px] !font-normal">
                    {e}
                  </button>
                ))}
              </div>
              <p className="mt-4 text-[13px] text-muted">Hasilnya tiga kombinasi outfit, palet warna, tips, dan foto inspirasi</p>
            </div>
          )}
        </div>
      </div>
    </form>
  );
}
