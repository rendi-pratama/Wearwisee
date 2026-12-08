"use client";

import { useSyncExternalStore } from "react";
import { Icon } from "./Icon";

// Kelas "dark" di <html> dipasang oleh skrip di layout sebelum halaman tampil.
const subscribe = (cb: () => void) => {
  window.addEventListener("themechange", cb);
  return () => window.removeEventListener("themechange", cb);
};
const isDark = () => document.documentElement.classList.contains("dark");

export function ThemeToggle() {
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
      className="nav-btn"
    >
      <Icon name={dark ? "sun" : "moon"} size={16} />
    </button>
  );
}
