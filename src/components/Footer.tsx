import Link from "next/link";
import { CATEGORIES } from "@/lib/photos";

const PAYMENTS = ["QRIS", "GoPay", "DANA", "ShopeePay", "Transfer bank"];

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line">
      <div className="container-page grid gap-12 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <p className="text-[18px] font-semibold">Wearwise</p>
          <p className="mt-3 max-w-xs text-[14px] leading-[22px] text-sub">
            Mesin pencari outfit. Ceritakan acaramu, Wearwise merangkai pakaian dan inspirasinya.
          </p>
        </div>
        <div>
          <h2 className="text-[14px] font-medium">Acara</h2>
          <ul className="mt-4 space-y-2 text-[14px] text-sub">
            {CATEGORIES.map((c) => (
              <li key={c.slug}>
                <Link href={`/cari?q=${encodeURIComponent(c.prompt)}&activity=${encodeURIComponent(c.name)}`} className="transition-colors hover:text-ink">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-[14px] font-medium">Akun</h2>
          <ul className="mt-4 space-y-2 text-[14px] text-sub">
            <li><Link href="/daftar" className="transition-colors hover:text-ink">Daftar</Link></li>
            <li><Link href="/login" className="transition-colors hover:text-ink">Masuk</Link></li>
            <li><Link href="/profil" className="transition-colors hover:text-ink">Riwayat pencarian</Link></li>
            <li><Link href="/kuota" className="transition-colors hover:text-ink">Beli kuota</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="text-[14px] font-medium">Pembayaran</h2>
          <p className="mt-4 text-[14px] leading-[22px] text-sub">{PAYMENTS.join(" · ")}</p>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="container-page flex flex-col gap-1 py-6 text-[13px] text-muted sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} Wearwise · Proyek tugas, berjalan di lokal</p>
          <p>
            Foto <a href="https://www.pexels.com" target="_blank" rel="noreferrer" className="underline hover:text-ink">Pexels</a> · Rekomendasi Claude
          </p>
        </div>
      </div>
    </footer>
  );
}
