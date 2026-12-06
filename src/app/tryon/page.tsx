import Link from "next/link";
import { requireUser } from "@/lib/session";
import { LOOKS, originalUrl } from "@/lib/photos";
import { tryonCost, tryonMode } from "@/lib/tryon";
import { all, type Tryon } from "@/lib/db";
import { tanggal } from "@/lib/format";
import { Icon } from "@/components/Icon";
import { TryonForm } from "./TryonForm";

export const metadata = { title: "Coba Pakai — Wearwise" };

type SP = Promise<{ ref?: string; judul?: string }>;

export default async function TryonPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const user = await requireUser("/tryon");
  const valid = sp.ref && originalUrl(sp.ref).startsWith("https://images.pexels.com/photos/");
  const history = all<Tryon>("SELECT * FROM tryons WHERE user_id = ? ORDER BY id DESC LIMIT 8", user.id);
  const mode = tryonMode();

  return (
    <div className="container-page py-8">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-[13px] text-muted">
        <Link href="/" className="transition-colors hover:text-ink">Beranda</Link>
        <Icon name="chevronRight" size={14} />
        <span className="text-ink">Coba pakai</span>
      </nav>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <h1 className="heading text-[32px] leading-[1.15] sm:text-[36px]">Coba pakai</h1>
        {mode === "contoh" && <span className="badge bg-mist text-sub">Mode contoh</span>}
      </div>
      <p className="mt-2 max-w-2xl text-[15px] leading-[24px] text-sub">
        Lihat outfit pilihan di fotomu sendiri. Hasil adalah gambaran AI, bukan jaminan ukuran atau kecocokan badan
      </p>

      {valid ? (
        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          <figure>
            <p className="label">Outfit</p>
            <img src={sp.ref} alt={sp.judul ?? "Outfit pilihan"} className="aspect-[4/5] w-full rounded-[8px] bg-mist object-cover" />
            <figcaption className="mt-3 flex items-center justify-between gap-3">
              <span className="text-[15px] font-medium">{sp.judul ?? "Outfit pilihan"}</span>
              <Link href="/tryon" className="text-[14px] text-sub transition-colors hover:text-ink">Ganti outfit</Link>
            </figcaption>
          </figure>
          <TryonForm refSrc={sp.ref!} judul={sp.judul ?? "Outfit pilihan"} cost={tryonCost()} quota={user.quota} />
        </div>
      ) : (
        <section className="mt-8">
          <h2 className="heading text-[22px]">Pilih outfit</h2>
          <p className="mt-1 text-[14px] text-sub">Atau tekan &ldquo;Coba pakai di fotoku&rdquo; di hasil pencarian outfit</p>
          <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
            {LOOKS.map((l) => (
              <li key={l.judul}>
                <Link href={`/tryon?ref=${encodeURIComponent(l.photo.src)}&judul=${encodeURIComponent(l.judul)}`} className="group block">
                  <img src={l.photo.src} alt={l.photo.alt} loading="lazy" className="aspect-[3/4] w-full rounded-[8px] bg-mist object-cover transition-opacity duration-150 group-hover:opacity-90" />
                  <p className="mt-3 text-[15px] font-medium transition-colors group-hover:text-soga">{l.judul}</p>
                  <p className="mt-1 text-[13px] text-muted">{l.acara}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {history.length > 0 && (
        <section className="mt-16">
          <h2 className="text-[15px] font-medium">Riwayat coba pakai</h2>
          <ul className="mt-3 border-t border-line">
            {history.map((t) => (
              <li key={t.id} className="border-b border-line">
                <Link href={`/tryon/${t.id}`} className="group flex items-center gap-4 py-3">
                  <img src={t.ref_display} alt="" className="h-14 w-11 rounded-[4px] bg-mist object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[15px] group-hover:text-soga">{t.judul}</p>
                    <p className="text-[13px] text-muted">{tanggal(t.created_at)}</p>
                  </div>
                  <span className={`badge ${t.status === "DONE" ? "bg-ok/10 text-ok" : t.status === "FAILED" ? "bg-sale/10 text-sale" : "bg-warn/10 text-warn"}`}>
                    {t.status === "DONE" ? "Selesai" : t.status === "FAILED" ? "Gagal" : "Diproses"}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
