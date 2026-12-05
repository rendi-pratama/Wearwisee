"use client";

import { useEffect, useRef } from "react";

/**
 * Menggeser isi secara vertikal sebanding dengan posisi scroll (efek parallax).
 * speed > 0: bergerak lebih lambat dari halaman; speed < 0: lebih cepat.
 * Posisi dihitung dari elemen induk agar transform milik sendiri tidak ikut terhitung.
 * Mati otomatis bila pengguna memilih "kurangi gerakan".
 */
export function Parallax({
  children,
  speed = 0.12,
  mobileSpeed,
  className = "",
}: {
  children: React.ReactNode;
  speed?: number;
  /** Kecepatan di layar < 1024px. Default: setengah dari speed. */
  mobileSpeed?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const parent = el?.parentElement;
    if (!el || !parent) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = parent.getBoundingClientRect();
      // Jarak tengah elemen ke tengah layar; 0 saat elemen tepat di tengah.
      const offset = rect.top + rect.height / 2 - window.innerHeight / 2;
      const s = window.innerWidth < 1024 ? (mobileSpeed ?? speed / 2) : speed;
      el.style.transform = `translate3d(0, ${(offset * s).toFixed(1)}px, 0)`;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, [speed, mobileSpeed]);

  return (
    <div ref={ref} className={`will-change-transform ${className}`}>
      {children}
    </div>
  );
}
