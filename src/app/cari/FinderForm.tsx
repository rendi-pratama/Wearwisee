"use client";

import Link from "next/link";
import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { ResultView } from "@/components/ResultView";
import { Icon } from "@/components/Icon";
import { ACTIVITIES, COLORS, MAX_COLORS, MOODS, STYLES } from "@/lib/options";
import { LOOKS } from "@/lib/photos";
import { searchAction, type FinderState } from "./actions";

type Props = { initialQuery?: string; initialActivity?: string; quota: number };
type MenuId = "activity" | "style" | "mood" | "color";

const OPTION =
  "inline-flex h-9 items-center rounded-[8px] border border-line bg-card px-3 text-[14px] text-sub transition-colors duration-150 hover:text-ink peer-checked:border-soga peer-checked:bg-soga/10 peer-checked:text-soga peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-soga";

/** Tombol filter yang membuka panel pilihan, seperti filter di aplikasi belanja. */
function FilterMenu({
  id,
  label,
  value,
  open,
  onToggle,
  onClear,
  children,
}: {
  id: MenuId;
  label: string;
  value?: string;
  open: boolean;
  onToggle: (id: MenuId) => void;
  onClear: () => void;
  children: React.ReactNode;
}) {
  const active = Boolean(value);
  return (
    // HP: panel menempel ke baris filter (selebar kotak); desktop: menempel ke tombolnya.
    <div className="sm:relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={`menu-${id}`}
        onClick={() => onToggle(id)}
        className={`inline-flex h-9 max-w-[240px] items-center gap-2 rounded-[8px] border px-3 text-[14px] transition-colors duration-150 ${
          active ? "border-soga/40 bg-soga/5 text-soga" : "border-line bg-card text-sub hover:text-ink"
        }`}
      >
        <span className="truncate">{active ? value : label}</span>
        <Icon name="chevronDown" size={16} className={`shrink-0 transition-transform duration-150 ${open ? "rotate-180" : ""}`} />
      </button>
      {/* Panel tetap ada di DOM saat tertutup agar pilihannya ikut terkirim bersama form */}
      <div
        id={`menu-${id}`}
        hidden={!open}
        className="absolute inset-x-0 top-full z-30 mt-2 rounded-[12px] border border-line bg-card p-4 shadow-[0_8px_24px_rgba(31,27,22,0.08)] sm:inset-x-auto sm:left-0 sm:w-[360px]"
      >
        <div className="mb-3 flex items-center justify-between">
          <p className="text-[14px] font-medium">{label}</p>
          {active && (
            <button type="button" onClick={onClear} className="text-[13px] text-muted transition-colors hover:text-ink">
              Hapus pilihan
            </button>
          )}
        </div>
        {children}
      </div>
    </div>
  );
}

export function FinderForm({ initialQuery, initialActivity, quota }: Props) {
  const [state, formAction, pending] = useActionState<FinderState, FormData>(searchAction, { status: "idle" });
  const [query, setQuery] = useState(initialQuery ?? "");
  const [activity, setActivity] = useState(initialActivity && ACTIVITIES.includes(initialActivity) ? initialActivity : "");
  const [style, setStyle] = useState("");
  const [mood, setMood] = useState("");
  const [colors, setColors] = useState<string[]>([]);
  const [otherColor, setOtherColor] = useState("");
  const [preview, setPreview] = useState<string | null>(null);
  const [open, setOpen] = useState<MenuId | null>(null);

  const barRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const queryRef = useRef<HTMLTextAreaElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  // Tutup panel filter saat klik di luar atau menekan Escape.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) setOpen(null);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Gulir ke hasil setelah pencarian selesai.
  useEffect(() => {
    if (state.status === "done") resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [state]);

  // Bersihkan URL pratinjau foto agar tidak bocor memori.
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const toggle = (id: MenuId) => setOpen((cur) => (cur === id ? null : id));
  const currentQuota = state.status === "done" ? state.quotaLeft : quota;
  const colorLabel = [...colors, otherColor.trim()].filter(Boolean).join(", ");

  // Kirim lewat onSubmit (bukan prop action) supaya React tidak mengosongkan filter & foto setelah mencari.
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setOpen(null);
    const data = new FormData(e.currentTarget);
    startTransition(() => formAction(data));
  }

  function pickIdea(q: string, acara: string) {
    setQuery(q);
    if (ACTIVITIES.includes(acara)) setActivity(acara);
    window.scrollTo({ top: 0, behavior: "smooth" });
    queryRef.current?.focus({ preventScroll: true });
  }

  return (
    <div>
      <form onSubmit={submit} className="box focus-within:border-[rgba(31,27,22,0.2)]">
        <label htmlFor="query" className="sr-only">Ceritakan kebutuhanmu</label>
        <textarea
          ref={queryRef}
          id="query"
          name="query"
          required
          minLength={5}
          maxLength={500}
          rows={3}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ceritakan acaramu. Contoh: presentasi tugas akhir di depan dosen, ingin rapi tapi tidak terlalu formal"
          className="block w-full resize-none rounded-t-[12px] bg-transparent px-5 pb-2 pt-5 text-[16px] leading-7 outline-none placeholder:text-muted sm:text-[18px]"
        />

        <div ref={barRef} className="relative flex flex-col gap-3 border-t border-line px-4 py-3 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-2">
            <FilterMenu id="activity" label="Acara" value={activity} open={open === "activity"} onToggle={toggle} onClear={() => setActivity("")}>
              <div className="flex flex-wrap gap-2">
                {ACTIVITIES.map((o) => (
                  <label key={o} className="cursor-pointer">
                    <input type="radio" name="activity" value={o} checked={activity === o} onChange={() => { setActivity(o); setOpen(null); }} className="peer sr-only" />
                    <span className={OPTION}>{o}</span>
                  </label>
                ))}
              </div>
            </FilterMenu>

            <FilterMenu id="style" label="Gaya" value={style} open={open === "style"} onToggle={toggle} onClear={() => setStyle("")}>
              <div className="flex flex-wrap gap-2">
                {STYLES.map((o) => (
                  <label key={o} className="cursor-pointer">
                    <input type="radio" name="style" value={o} checked={style === o} onChange={() => { setStyle(o); setOpen(null); }} className="peer sr-only" />
                    <span className={OPTION}>{o}</span>
                  </label>
                ))}
              </div>
            </FilterMenu>

            <FilterMenu id="mood" label="Suasana hati" value={mood} open={open === "mood"} onToggle={toggle} onClear={() => setMood("")}>
              <div className="-mx-2 flex flex-col">
                {MOODS.map((m) => (
                  <label key={m.value} className="flex cursor-pointer items-start gap-3 rounded-[8px] px-2 py-2 transition-colors hover:bg-mist has-[:checked]:bg-soga/10">
                    <input
                      type="radio"
                      name="mood"
                      value={m.value}
                      checked={mood === m.value}
                      onChange={() => { setMood(m.value); setOpen(null); }}
                      className="mt-1 h-4 w-4 accent-[#9a3b1b]"
                    />
                    <span>
                      <span className="block text-[14px] font-medium">{m.value}</span>
                      <span className="block text-[13px] text-muted">{m.hint}</span>
                    </span>
                  </label>
                ))}
              </div>
            </FilterMenu>

            <FilterMenu
              id="color"
              label="Warna"
              value={colorLabel}
              open={open === "color"}
              onToggle={toggle}
              onClear={() => { setColors([]); setOtherColor(""); }}
            >
              <p className="-mt-1 mb-3 text-[13px] text-muted">Pilih sampai {MAX_COLORS} warna</p>
              <div className="grid grid-cols-4 gap-x-2 gap-y-3">
                {COLORS.map((c) => {
                  const checked = colors.includes(c.name);
                  const full = !checked && colors.length >= MAX_COLORS;
                  return (
                    <label key={c.name} className={`flex flex-col items-center gap-1 ${full ? "cursor-not-allowed opacity-40" : "cursor-pointer"}`}>
                      <input
                        type="checkbox"
                        name="color"
                        value={c.name}
                        checked={checked}
                        disabled={full}
                        onChange={() => setColors((cur) => (checked ? cur.filter((x) => x !== c.name) : [...cur, c.name]))}
                        className="peer sr-only"
                      />
                      <span
                        className="flex h-9 w-9 items-center justify-center rounded-full ring-1 ring-[rgba(31,27,22,0.12)] ring-inset transition-shadow peer-checked:ring-2 peer-checked:ring-soga peer-checked:ring-offset-2 peer-checked:ring-offset-card peer-focus-visible:outline-2 peer-focus-visible:outline-soga"
                        style={{ backgroundColor: c.hex }}
                      >
                        {checked && <Icon name="check" size={16} className={c.name === "Putih" || c.name === "Krem" ? "text-ink" : "text-white"} />}
                      </span>
                      <span className="text-center text-[12px] leading-4 text-sub">{c.name}</span>
                    </label>
                  );
                })}
              </div>
              <label htmlFor="color_other" className="mt-4 block text-[13px] text-muted">Warna lain</label>
              <input
                id="color_other"
                name="color_other"
                value={otherColor}
                onChange={(e) => setOtherColor(e.target.value)}
                maxLength={30}
                placeholder="Contoh: terracotta"
                className="field mt-1 !py-2"
              />
            </FilterMenu>

            {/* Foto referensi */}
            <div className="flex items-center">
              <label
                htmlFor="image"
                className={`inline-flex h-9 cursor-pointer items-center gap-2 rounded-[8px] border px-3 text-[14px] transition-colors duration-150 ${
                  preview ? "border-soga/40 bg-soga/5 text-soga" : "border-line bg-card text-sub hover:text-ink"
                }`}
              >
                {preview ? (
                  <img src={preview} alt="Pratinjau foto referensi" className="h-6 w-6 rounded-[4px] object-cover" />
                ) : (
                  <Icon name="image" size={16} />
                )}
                {preview ? "Foto terpasang" : "Foto referensi"}
              </label>
              {preview && (
                <button
                  type="button"
                  aria-label="Hapus foto referensi"
                  onClick={() => { setPreview(null); if (fileRef.current) fileRef.current.value = ""; }}
                  className="ml-1 flex h-9 w-9 items-center justify-center rounded-[8px] text-muted transition-colors hover:bg-mist hover:text-ink"
                >
                  <Icon name="x" size={16} />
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
                  if (f && f.size > 5 * 1024 * 1024) {
                    alert("Ukuran foto maksimal 5 MB");
                    e.target.value = "";
                    return;
                  }
                  setPreview(f ? URL.createObjectURL(f) : null);
                }}
              />
            </div>
          </div>

          <button type="submit" disabled={pending} aria-busy={pending} className="btn btn-primary w-full sm:ml-auto sm:w-auto sm:min-w-44">
            {pending ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent" aria-hidden />
                Merangkai outfit
              </>
            ) : (
              <>
                <Icon name="search" size={16} />
                Cari outfit
              </>
            )}
          </button>
        </div>
      </form>

      <p className="mt-3 text-[13px] text-muted">
        1 pencarian memakai 1 kuota. Sisa kuotamu <span className="font-medium text-ink tabular-nums">{currentQuota}</span>
      </p>

      {state.status === "error" && (
        <div role="alert" className="mt-4 flex flex-col gap-3 rounded-[8px] border border-sale/30 bg-sale/5 px-4 py-3 text-[14px] text-sale sm:flex-row sm:items-center sm:justify-between">
          <span>{state.message}</span>
          {state.outOfQuota && <Link href="/kuota" className="btn btn-primary !h-9">Beli kuota</Link>}
        </div>
      )}

      <div ref={resultRef} className="scroll-mt-32 pt-12">
        {pending && (
          <div aria-live="polite" aria-label="Sedang memuat rekomendasi" className="grid gap-6 md:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i}>
                <div className="aspect-[4/5] animate-pulse rounded-[8px] bg-mist" />
                <div className="mt-1 grid grid-cols-3 gap-1">
                  {[0, 1, 2].map((j) => <div key={j} className="aspect-square animate-pulse rounded-[4px] bg-mist" />)}
                </div>
                <div className="mt-4 h-4 w-2/3 animate-pulse rounded-[4px] bg-mist" />
                <div className="mt-2 h-3 w-1/2 animate-pulse rounded-[4px] bg-mist" />
              </div>
            ))}
          </div>
        )}

        {!pending && state.status === "done" && state.reused && (
          <p role="status" className="mb-6 rounded-[8px] border border-line bg-card px-4 py-3 text-[14px] text-sub">
            Pencarian ini sudah pernah dibuat, jadi hasilnya diambil dari simpanan. Kuota tidak terpakai
          </p>
        )}
        {!pending && state.status === "done" && <ResultView result={state.result} />}

        {!pending && state.status !== "done" && (
          <section>
            <h2 className="heading text-[22px]">Ide untuk dicoba</h2>
            <p className="mt-1 text-[14px] text-sub">Pilih satu tampilan, permintaannya langsung terisi</p>
            <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
              {LOOKS.slice(0, 8).map((l) => (
                <li key={l.judul}>
                  <button type="button" onClick={() => pickIdea(l.q, l.acara)} className="group block w-full text-left">
                    <img src={l.photo.src} alt={l.photo.alt} loading="lazy" className="aspect-[3/4] w-full rounded-[8px] bg-mist object-cover transition-opacity duration-150 group-hover:opacity-90" />
                    <p className="mt-3 text-[15px] font-medium transition-colors group-hover:text-soga">{l.judul}</p>
                    <p className="mt-1 text-[13px] text-muted">{l.acara}</p>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
