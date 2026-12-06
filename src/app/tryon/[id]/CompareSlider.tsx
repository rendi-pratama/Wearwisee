"use client";

import { useState } from "react";

/** Slider sebelum/sesudah: geser untuk membandingkan foto asli dan hasil try-on. */
export function CompareSlider({ before, after }: { before: string; after: string }) {
  const [pos, setPos] = useState(50);
  return (
    <div className="relative aspect-[4/5] w-full select-none overflow-hidden rounded-[12px] bg-mist">
      <img src={after} alt="Hasil try-on" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        <img src={before} alt="Foto asli" className="h-full w-full object-cover" />
      </div>
      <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-[0_0_0_1px_rgba(31,27,22,0.2)]" style={{ left: `${pos}%` }} />
      <span className="absolute left-3 top-3 rounded-[4px] bg-black/55 px-2 py-0.5 text-[12px] text-white">Sebelum</span>
      <span className="absolute right-3 top-3 rounded-[4px] bg-black/55 px-2 py-0.5 text-[12px] text-white">Sesudah</span>
      <label className="sr-only" htmlFor="compare">Geser untuk membandingkan</label>
      <input
        id="compare"
        type="range"
        min={0}
        max={100}
        value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
      />
    </div>
  );
}
