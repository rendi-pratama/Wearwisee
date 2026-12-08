"use client";

import Link from "next/link";
import { useState, type CSSProperties, type ReactNode } from "react";
import type { Photo } from "@/lib/photos";
import { Icon } from "./Icon";

function tryonHref(p: Photo, judul: string): string {
  return `/tryon?ref=${encodeURIComponent(p.src)}&judul=${encodeURIComponent(judul)}`;
}

/**
 * Foto outfit: 1 besar + 3 kecil. Klik foto kecil = tukar ke posisi besar,
 * dan tombol "Coba pakai" selalu memakai foto yang sedang besar.
 */
export function OutfitCard({ photos, judul, index = 0, children }: { photos: Photo[]; judul: string; index?: number; children: ReactNode }) {
  const [order, setOrder] = useState(photos);
  const [main, ...rest] = order;
  const thumbs = rest.slice(0, 3);

  function pick(i: number) {
    // Tukar posisi foto kecil ke-i dengan foto besar.
    setOrder((o) => {
      const next = [...o];
      [next[0], next[i + 1]] = [next[i + 1], next[0]];
      return next;
    });
  }

  return (
    <article className="rise" style={{ "--i": index } as CSSProperties}>
      {main && (
        <div className="overflow-hidden rounded-[8px]">
          <a href={main.page} target="_blank" rel="noreferrer" title={`${main.alt} (buka sumber foto)`} className="zoom-on-hover block overflow-hidden bg-mist">
            {/* key berganti saat foto ditukar, jadi foto baru memudar masuk (pose ke pose). */}
            <img key={main.src} src={main.src} alt={main.alt} loading="lazy" className="swap aspect-[4/5] w-full object-cover" />
          </a>
          {thumbs.length > 0 && (
            <div className="mt-1 grid grid-cols-3 gap-1">
              {thumbs.map((p, i) => (
                <button
                  key={p.src}
                  type="button"
                  onClick={() => pick(i)}
                  title="Pilih foto ini untuk dicoba pakai"
                  aria-label={`Pilih foto: ${p.alt}`}
                  className="block cursor-pointer overflow-hidden bg-mist transition-[opacity,transform] duration-[120ms] ease-out hover:opacity-80 active:scale-95"
                >
                  <img src={p.src} alt="" loading="lazy" className="aspect-square w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
      {thumbs.length > 0 && <p className="mt-2 text-[12px] text-muted">Klik foto kecil untuk memilih yang mau dicoba</p>}
      {children}
      {main && (
        <Link href={tryonHref(main, judul)} className="btn btn-secondary mt-4 w-full">
          <Icon name="user" size={16} />
          Coba pakai di fotoku
        </Link>
      )}
    </article>
  );
}
