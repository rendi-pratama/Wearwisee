import fs from "node:fs";
import Link from "next/link";
import { notFound } from "next/navigation";
import { one, type Tryon } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { filePath, syncTryon } from "@/lib/tryon";
import { Icon } from "@/components/Icon";
import { AutoRefresh } from "@/components/AutoRefresh";
import { CompareSlider } from "./CompareSlider";

export const metadata = { title: "Hasil Coba Pakai — Wearwise" };

export default async function TryonResultPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser(`/tryon/${id}`);
  let t = one<Tryon>("SELECT * FROM tryons WHERE id = ?", Number(id));
  if (!t || (t.user_id !== user.id && user.role !== "ADMIN")) notFound();
  if (t.status === "PENDING") t = await syncTryon(t);

  const hasSrc = fs.existsSync(filePath(t.id, "src"));
  const hasResult = fs.existsSync(filePath(t.id, "result"));
  const srcUrl = `/api/tryon/${t.id}/src`;
  const resultUrl = `/api/tryon/${t.id}/result`;

  return (
    <div className="container-page max-w-[1040px] py-8">
      {t.status === "PENDING" && <AutoRefresh seconds={4} maxTries={45} />}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-[13px] text-muted">
        <Link href="/tryon" className="transition-colors hover:text-ink">Coba pakai</Link>
        <Icon name="chevronRight" size={14} />
        <span className="text-ink">{t.judul}</span>
      </nav>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <h1 className="heading text-[28px] leading-[1.15] sm:text-[32px]">{t.judul}</h1>
        {t.mode === "contoh" && <span className="badge bg-mist text-sub">Mode contoh</span>}
      </div>

      {t.status === "PENDING" && (
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <div className="flex aspect-[4/5] flex-col items-center justify-center gap-3 rounded-[12px] bg-mist text-center">
            <span className="h-8 w-8 animate-spin rounded-full border-2 border-soga border-r-transparent" aria-hidden />
            <p className="text-[15px] font-medium">Sedang memakaikan outfit</p>
            <p className="max-w-[260px] text-[13px] text-muted">Biasanya 10–30 detik. Halaman ini diperbarui otomatis</p>
          </div>
          <img src={t.ref_display} alt="Outfit" className="aspect-[4/5] w-full rounded-[12px] bg-mist object-cover" />
        </div>
      )}

      {t.status === "FAILED" && (
        <div className="mt-8 rounded-[12px] border border-sale/30 bg-sale/5 p-6">
          <p className="text-[15px] font-medium text-sale">Try-on gagal</p>
          <p className="mt-1 text-[14px] text-sub">{t.error}</p>
          <p className="mt-1 text-[13px] text-muted">{t.cost} kuota sudah dikembalikan ke akunmu</p>
          <Link href={`/tryon?ref=${encodeURIComponent(t.ref_display)}&judul=${encodeURIComponent(t.judul)}`} className="btn btn-primary mt-4">
            Coba dengan foto lain
          </Link>
        </div>
      )}

      {t.status === "DONE" && t.mode === "perfectcorp" && hasResult && (
        <div className="mt-8 grid gap-8 md:grid-cols-[1.2fr_1fr]">
          {hasSrc ? (
            <CompareSlider before={srcUrl} after={resultUrl} />
          ) : (
            <img src={resultUrl} alt="Hasil try-on" className="aspect-[4/5] w-full rounded-[12px] bg-mist object-cover" />
          )}
          <div>
            <p className="text-[15px] font-medium">{hasSrc ? "Geser garis putih untuk membandingkan" : "Hasil try-on"}</p>
            <p className="mt-1 text-[14px] leading-[22px] text-sub">
              Hasil ini gambaran AI. Ukuran dan jatuhnya bahan di badan asli bisa berbeda
            </p>
            <img src={t.ref_display} alt="Outfit" className="mt-6 aspect-[4/5] w-40 rounded-[8px] bg-mist object-cover" />
            <p className="mt-2 text-[13px] text-muted">Outfit yang dipakaikan</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={`${resultUrl}?download=1`} className="btn btn-primary">Unduh hasil</a>
              <Link href="/tryon" className="btn btn-secondary">Coba outfit lain</Link>
            </div>
            {hasSrc && <p className="mt-4 text-[12px] text-muted">Foto aslimu dihapus otomatis 24 jam setelah diunggah</p>}
          </div>
        </div>
      )}

      {t.status === "DONE" && t.mode === "contoh" && (
        <>
          <div className="mt-6 rounded-[8px] border border-line bg-card px-4 py-3 text-[14px] text-sub">
            Mode contoh tidak memanggil AI, jadi outfit belum dipakaikan ke fotomu. Isi <code>PERFECTCORP_API_KEY</code> dan ubah{" "}
            <code>TRYON_MODE=perfectcorp</code> di <code>.env</code> untuk hasil try-on sungguhan.
          </div>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <figure>
              {hasSrc ? (
                <img src={srcUrl} alt="Fotomu" className="aspect-[4/5] w-full rounded-[12px] bg-mist object-cover" />
              ) : (
                <div className="flex aspect-[4/5] items-center justify-center rounded-[12px] bg-mist text-[13px] text-muted">Foto sudah dihapus (lebih dari 24 jam)</div>
              )}
              <figcaption className="mt-2 text-[13px] text-muted">Fotomu</figcaption>
            </figure>
            <figure>
              <img src={t.ref_display} alt="Outfit" className="aspect-[4/5] w-full rounded-[12px] bg-mist object-cover" />
              <figcaption className="mt-2 text-[13px] text-muted">Outfit yang akan dipakaikan</figcaption>
            </figure>
          </div>
          <Link href="/tryon" className="btn btn-secondary mt-6">Coba outfit lain</Link>
        </>
      )}
    </div>
  );
}
