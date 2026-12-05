"use client";

import { useEffect, useRef, useState } from "react";
import type { Photo } from "@/lib/photos";
import { PaletteStrip } from "./PaletteStrip";
import { Parallax } from "./Parallax";

type Look = { photo: Photo; judul: string; rows: [string, string][]; palet: string[] };

const STEPS = [
  { title: "Ceritakan acaramu", text: "Satu kalimat sudah cukup. Tambahkan acara, gaya, atau foto referensi bila ada" },
  { title: "Atur suasana dan warna", text: "Pilih suasana hati dan sampai tiga warna favorit, seperti memilih filter di toko online" },
  { title: "Dapat tiga kombinasi", text: "Atasan sampai alas kaki, palet warna, tips, dan foto inspirasi yang sesuai" },
];

/**
 * Bagian "Cara kerja" dengan kolom kiri yang menempel (pinned) di desktop.
 * Panel di kanan lewat satu per satu; langkah yang sedang terlihat menyala.
 */
export function HowItWorks({ photos, result }: { photos: [Photo, Photo, Photo]; result: Look }) {
  const [active, setActive] = useState(0);
  const panels = useRef<(HTMLDivElement | null)[]>([]);

  // Langkah aktif = panel terakhir yang bagian atasnya sudah melewati tengah layar.
  useEffect(() => {
    const update = () => {
      const middle = window.innerHeight / 2;
      let current = 0;
      panels.current.forEach((p, i) => {
        if (p && p.getBoundingClientRect().top <= middle) current = i;
      });
      setActive(current);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const visuals = [
    // 1. Cerita
    <div key="1" className="relative">
      <div className="overflow-hidden rounded-[12px] bg-mist">
        <Parallax speed={0.1}>
          <img src={photos[0].src} alt={photos[0].alt} loading="lazy" className="aspect-[4/5] w-full scale-[1.15] object-cover" />
        </Parallax>
      </div>
      <Parallax speed={-0.06} className="absolute inset-x-4 bottom-6 sm:-left-10 sm:right-auto sm:w-[340px]">
        <div className="rounded-[12px] border border-line bg-card p-5 shadow-[0_8px_24px_rgba(31,27,22,0.08)]">
          <p className="text-[13px] text-muted">Ceritakan kebutuhanmu</p>
          <p className="mt-2 text-[16px] leading-6">Presentasi tugas akhir di kampus, ingin rapi tapi tidak kaku</p>
          <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4 text-[13px]">
            <span className="rounded-[8px] border border-soga/40 bg-soga/5 px-3 py-1.5 text-soga">Kuliah</span>
            <span className="rounded-[8px] border border-line px-3 py-1.5 text-sub">Gaya</span>
            <span className="rounded-[8px] border border-line px-3 py-1.5 text-sub">Foto referensi</span>
          </div>
        </div>
      </Parallax>
    </div>,
    // 2. Suasana & warna
    <div key="2" className="relative">
      <div className="overflow-hidden rounded-[12px] bg-mist">
        <Parallax speed={0.1}>
          <img src={photos[1].src} alt={photos[1].alt} loading="lazy" className="aspect-[4/5] w-full scale-[1.15] object-cover" />
        </Parallax>
      </div>
      <Parallax speed={-0.06} className="absolute inset-x-4 bottom-6 sm:-left-10 sm:right-auto sm:w-[320px]">
        <div className="rounded-[12px] border border-line bg-card p-5 shadow-[0_8px_24px_rgba(31,27,22,0.08)]">
          <p className="text-[14px] font-medium">Suasana hati</p>
          <div className="mt-2 rounded-[8px] bg-soga/10 px-3 py-2">
            <p className="text-[14px] font-medium text-soga">Percaya diri</p>
            <p className="text-[13px] text-sub">Siap presentasi atau interview</p>
          </div>
          <p className="mt-4 text-[14px] font-medium">Warna</p>
          <div className="mt-2 flex gap-3">
            {[
              ["Navy", "#1F2A44", true],
              ["Krem", "#E6D8BF", true],
              ["Cokelat", "#7A4E32", false],
              ["Hitam", "#1C1C1C", false],
            ].map(([n, hex, on]) => (
              <span key={n as string} className="flex flex-col items-center gap-1 text-[12px] text-sub">
                <span
                  className={`h-8 w-8 rounded-full ring-inset ${on ? "ring-2 ring-soga ring-offset-2 ring-offset-card" : "ring-1 ring-[rgba(31,27,22,0.12)]"}`}
                  style={{ backgroundColor: hex as string }}
                />
                {n as string}
              </span>
            ))}
          </div>
        </div>
      </Parallax>
    </div>,
    // 3. Hasil
    <div key="3" className="relative">
      <div className="overflow-hidden rounded-[12px] bg-mist">
        <Parallax speed={0.1}>
          <img src={photos[2].src} alt={photos[2].alt} loading="lazy" className="aspect-[4/5] w-full scale-[1.15] object-cover" />
        </Parallax>
      </div>
      <Parallax speed={-0.06} className="absolute inset-x-4 bottom-6 sm:-left-10 sm:right-auto sm:w-[320px]">
        <div className="rounded-[12px] border border-line bg-card p-5 shadow-[0_8px_24px_rgba(31,27,22,0.08)]">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[13px] text-muted">Kombinasi 1 dari 3</span>
            <PaletteStrip colors={result.palet} />
          </div>
          <p className="mt-2 text-[16px] font-medium">{result.judul}</p>
          <dl className="mt-3 border-t border-line text-[13px]">
            {result.rows.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[72px_1fr] gap-3 border-b border-line py-2 last:border-b-0">
                <dt className="text-muted">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Parallax>
    </div>,
  ];

  return (
    <section className="container-page pt-24">
      <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        {/* Kolom kiri: menempel saat panel kanan di-scroll */}
        <div className="lg:sticky lg:top-[calc(50vh-180px)] lg:h-fit">
          <h2 className="heading text-[28px] leading-[1.15] sm:text-[36px]">Dari cerita ke outfit dalam tiga langkah</h2>
          <ol className="mt-8 hidden lg:block">
            {STEPS.map((s, i) => (
              <li key={s.title} className="relative border-l border-line py-4 pl-6">
                {/* Garis aktif bergeser mengikuti langkah */}
                <span
                  className={`absolute -left-px top-0 h-full w-0.5 transition-colors duration-300 ${i === active ? "bg-soga" : "bg-transparent"}`}
                  aria-hidden
                />
                <p className={`text-[13px] tabular-nums transition-colors duration-300 ${i === active ? "text-soga" : "text-muted"}`}>Langkah {i + 1}</p>
                <p className={`mt-1 text-[18px] font-medium transition-colors duration-300 ${i === active ? "text-ink" : "text-muted"}`}>{s.title}</p>
                <p className={`mt-1 max-w-sm text-[14px] leading-[22px] transition-colors duration-300 ${i === active ? "text-sub" : "text-muted/70"}`}>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>

        {/* Kolom kanan: panel yang lewat satu per satu */}
        <div className="flex flex-col gap-16 lg:gap-0">
          {visuals.map((v, i) => (
            <div
              key={i}
              ref={(el) => { panels.current[i] = el; }}
              data-step={i}
              className="lg:flex lg:min-h-[90vh] lg:items-center"
            >
              <div className="w-full max-w-[520px] lg:ml-auto">
                {/* Judul langkah untuk HP (di desktop tampil di kolom kiri) */}
                <div className="mb-5 lg:hidden">
                  <p className="text-[13px] text-soga">Langkah {i + 1}</p>
                  <p className="mt-1 text-[18px] font-medium">{STEPS[i].title}</p>
                  <p className="mt-1 text-[14px] leading-[22px] text-sub">{STEPS[i].text}</p>
                </div>
                {v}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
