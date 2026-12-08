import Link from "next/link";
import { CATEGORIES, categoryHref } from "@/lib/photos";
import { ThemeToggle } from "./ThemeToggle";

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
          <ul className="mt-3 grid grid-cols-2 gap-x-4 text-[14px] text-sub sm:grid-cols-1">
            {CATEGORIES.map((c) => (
              <li key={c.slug}>
                <Link href={categoryHref(c)} className="flex h-9 items-center transition-colors hover:text-ink">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-[14px] font-medium">Akun</h2>
          <ul className="mt-3 text-[14px] text-sub">
            <li><Link href="/daftar" className="flex h-9 items-center transition-colors hover:text-ink">Daftar</Link></li>
            <li><Link href="/login" className="flex h-9 items-center transition-colors hover:text-ink">Masuk</Link></li>
            <li><Link href="/profil" className="flex h-9 items-center transition-colors hover:text-ink">Riwayat pencarian</Link></li>
            <li><Link href="/kuota" className="flex h-9 items-center transition-colors hover:text-ink">Beli kuota</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="text-[14px] font-medium">Pembayaran</h2>
          <ul className="mt-4 space-y-2 text-[14px] text-sub">{PAYMENTS.map((p) => <li key={p}>{p}</li>)}</ul>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="container-page flex items-center justify-between gap-4 py-4 text-[13px] text-muted">
          <p>© {new Date().getFullYear()} Wearwise</p>
          <ThemeToggle withLabel className="flex text-sub" />
        </div>
      </div>
    </footer>
  );
}
