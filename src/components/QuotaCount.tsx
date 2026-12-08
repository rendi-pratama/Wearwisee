"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Angka kuota di header. Saat nilainya berubah (habis dipakai atau baru dibeli), angkanya
 * berdenyut sekali dengan warna aksen: aksi sekunder yang menegaskan hasil aksi utama.
 */
export function QuotaCount({ value }: { value: number }) {
  const prev = useRef(value);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (prev.current !== value) {
      prev.current = value;
      setTick((t) => t + 1);
    }
  }, [value]);
  return (
    <span key={tick} className={`font-medium tabular-nums ${tick > 0 ? "pop" : ""} ${value > 0 ? "text-ink" : "text-sale"}`}>
      {value}
    </span>
  );
}
