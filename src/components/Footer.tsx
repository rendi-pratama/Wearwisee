export function Footer() {
  return (
    <footer className="mt-16 border-t border-separator/60">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-[13px] text-muted sm:flex-row sm:justify-between">
        <p>© {new Date().getFullYear()} Wearwise · Tugas website, berjalan di lokal.</p>
        <p>
          Foto:{" "}
          <a href="https://www.pexels.com" target="_blank" rel="noreferrer" className="underline hover:text-label">
            Pexels
          </a>{" "}
          · Rekomendasi AI: Claude
        </p>
      </div>
    </footer>
  );
}
