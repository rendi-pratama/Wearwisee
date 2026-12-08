"use client";

import { useSyncExternalStore } from "react";
import { Icon } from "./Icon";

// Kelas "dark" di <html> dipasang oleh skrip di layout sebelum halaman tampil.
const subscribe = (cb: () => void) => {
  window.addEventListener("themechange", cb);
  return () => window.removeEventListener("themechange", cb);
};
const isDark = () => document.documentElement.classList.contains("dark");

export function ThemeToggle({ className = "", withLabel = false }: { className?: string; withLabel?: boolean }) {
  const dark = useSyncExternalStore(subscribe, isDark, () => false);

  function toggle() {
    const root = document.documentElement;
    const next = !root.classList.contains("dark");
    // Matikan transisi sebentar agar semua warna berganti serentak, bukan merambat.
    root.classList.add("theme-switching");
    root.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {}
    window.dispatchEvent(new Event("themechange"));
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("theme-switching")));
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Pakai tema terang" : "Pakai tema gelap"}
      title={dark ? "Tema terang" : "Tema gelap"}
      className={`${withLabel ? "-ml-2 gap-2 px-2" : "w-10 justify-center"} h-10 items-center rounded-[8px] transition-[color,background-color,transform] duration-[120ms] ease-out hover:bg-mist hover:text-ink active:scale-[0.97] ${className || "flex"}`}
    >
      <Icon name={dark ? "sun" : "moon"} size={16} />
      {withLabel && <span>{dark ? "Tema terang" : "Tema gelap"}</span>}
    </button>
  );
}
