"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { SubmitButton } from "@/components/SubmitButton";
import { ResultView } from "@/components/ResultView";
import { searchAction, type FinderState } from "./actions";

const ACTIVITIES = ["Kuliah", "Kerja", "Jalan-jalan", "Formal", "Santai", "Olahraga", "Kencan"];
const STYLES = ["Kasual", "Minimalis", "Streetwear", "Klasik", "Feminin", "Edgy", "Vintage", "Sporty"];
const MOODS = ["Percaya diri", "Santai", "Ceria", "Kalem", "Berani", "Elegan"];

type Props = { initialQuery?: string; initialActivity?: string; quota: number };

/** Pilihan berbentuk chip; memakai radio agar tetap terkirim lewat form biasa. */
function ChipGroup({ name, label, options, defaultValue }: { name: string; label: string; options: string[]; defaultValue?: string }) {
  return (
    <fieldset>
      <legend className="label">{label} <span className="font-normal text-muted">(opsional)</span></legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={o} className="cursor-pointer">
            <input type="radio" name={name} value={o} defaultChecked={o === defaultValue} className="peer sr-only" />
            <span className="inline-block rounded-full bg-card-2 px-3.5 py-1.5 text-[15px] text-label-2 transition peer-checked:bg-blue peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-blue hover:text-label">
              {o}
            </span>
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
    <div className="space-y-8">
      <form action={formAction} onReset={() => setPreview(null)} className="card space-y-6 p-6 sm:p-8">
        <div>
          <label htmlFor="query" className="label">Outfit seperti apa yang kamu cari?</label>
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
            className="field resize-y"
          />
        </div>

        <ChipGroup name="activity" label="Aktivitas" options={ACTIVITIES} defaultValue={initialActivity} />
        <ChipGroup name="style" label="Gaya" options={STYLES} />
        <ChipGroup name="mood" label="Suasana hati" options={MOODS} />

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor="color" className="label">Warna favorit <span className="font-normal text-muted">(opsional)</span></label>
            <input id="color" name="color" maxLength={40} placeholder="Contoh: hijau sage, earth tone" className="field" />
          </div>
          <div>
            <span className="label">Foto referensi <span className="font-normal text-muted">(opsional, maks. 5 MB)</span></span>
            <div className="flex items-center gap-3">
              {preview && <img src={preview} alt="Pratinjau foto referensi" className="h-12 w-12 rounded-[10px] object-cover" />}
              <label htmlFor="image" className="btn btn-secondary cursor-pointer !text-[15px]">
                {preview ? "Ganti foto" : "Pilih foto"}
              </label>
              {preview && (
                <button
                  type="button"
                  className="text-[15px] text-red"
                  onClick={() => { setPreview(null); if (fileRef.current) fileRef.current.value = ""; }}
                >
                  Hapus
                </button>
              )}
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
        </div>

        {state.status === "error" && (
          <div role="alert" className="flex flex-col gap-3 rounded-[14px] bg-red/15 px-4 py-3 text-[15px] text-red sm:flex-row sm:items-center sm:justify-between">
            <span>{state.message}</span>
            {state.outOfQuota && <Link href="/kuota" className="btn btn-primary !py-1.5 !text-[15px]">Beli kuota</Link>}
          </div>
        )}

        <div className="flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[13px] text-muted">
            Satu pencarian memakai 1 kuota. Sisa: <span className="font-semibold text-label tabular-nums">{currentQuota}</span>
          </p>
          <SubmitButton pendingText="Wearwise sedang meracik…" className="sm:min-w-56">
            Cari inspirasi outfit
          </SubmitButton>
        </div>
      </form>

      {pending && (
        <div className="grid gap-4 lg:grid-cols-3" aria-live="polite" aria-label="Sedang memuat rekomendasi">
          {[0, 1, 2].map((i) => (
            <div key={i} className="card h-96 animate-pulse" />
          ))}
        </div>
      )}

      <div ref={resultRef} className="scroll-mt-20">
        {!pending && state.status === "done" && <ResultView result={state.result} />}
      </div>
    </div>
  );
}
