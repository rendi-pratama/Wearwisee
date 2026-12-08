"use client";

import { useEffect } from "react";

/** Tombol "/" untuk langsung mengetik di kolom cari, pola yang sudah dikenal dari banyak situs (hukum Jakob). */
export function SearchShortcut({ target }: { target: string }) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName))) return;
      const input = document.getElementById(target) as HTMLInputElement | null;
      if (!input || input.offsetParent === null) return;
      e.preventDefault();
      input.focus();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [target]);
  return null;
}
