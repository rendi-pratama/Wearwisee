import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { logoutAction } from "@/app/(auth)/actions";
import { CATEGORIES, categoryHref } from "@/lib/photos";
import { Icon } from "./Icon";
import { CategoryLinks } from "./CategoryLinks";
import { QuotaCount } from "./QuotaCount";
import { SearchShortcut } from "./SearchShortcut";
import { ThemeToggle } from "./ThemeToggle";

export async function Navbar() {
  const user = await getCurrentUser();

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur-sm">
      <div className="container-page flex h-16 items-center gap-4 sm:gap-8">
        <Link href="/" className="shrink-0 text-[18px] font-semibold text-ink" aria-label="Wearwise, beranda">
          Wearwise
        </Link>

        <form action="/cari" role="search" className="relative hidden max-w-lg flex-1 md:block">
          <label htmlFor="nav-q" className="sr-only">Cari outfit</label>
          <Icon name="search" size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            id="nav-q"
            name="q"
            placeholder="Cari outfit"
            className="peer h-10 w-full rounded-[8px] border border-line bg-card pl-9 pr-10 text-[14px] outline-none transition-colors duration-150 placeholder:text-muted focus:border-soga"
          />
          <kbd className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded-[4px] border border-line px-1.5 font-mono text-[12px] leading-5 text-muted peer-focus:hidden" title="Tekan / untuk mencari">
            /
          </kbd>
          <SearchShortcut target="nav-q" />
        </form>

        <nav className="ml-auto flex items-center gap-0.5 text-[14px] text-sub sm:gap-1" aria-label="Akun">
          <ThemeToggle className="hidden sm:flex" />
          {user?.role === "ADMIN" && (
            <Link href="/admin" className="flex h-10 min-w-10 items-center justify-center gap-2 rounded-[8px] px-2.5 transition-[color,background-color,transform] duration-[120ms] ease-out hover:bg-mist hover:text-ink active:scale-[0.97]">
              <Icon name="grid" size={16} />
              <span className="hidden sm:inline">Dashboard</span>
            </Link>
          )}
          {user ? (
            <>
              <Link href="/kuota" className="flex h-10 min-w-10 items-center justify-center gap-2 rounded-[8px] px-2.5 transition-[color,background-color,transform] duration-[120ms] ease-out hover:bg-mist hover:text-ink active:scale-[0.97] sm:px-3" title="Sisa kuota pencarian">
                <Icon name="ticket" size={16} />
                <QuotaCount value={user.quota} />
                <span className="hidden sm:inline">kuota</span>
              </Link>
              <Link href="/profil" className="flex h-10 min-w-10 items-center justify-center gap-2 rounded-[8px] px-2.5 transition-[color,background-color,transform] duration-[120ms] ease-out hover:bg-mist hover:text-ink active:scale-[0.97]">
                <Icon name="user" size={16} />
                <span className="hidden sm:inline">{user.name.split(" ")[0]}</span>
              </Link>
              <form action={logoutAction} className="hidden sm:block">
                <button className="flex h-10 min-w-10 items-center justify-center gap-2 rounded-[8px] px-2.5 transition-[color,background-color,transform] duration-[120ms] ease-out hover:bg-mist hover:text-ink active:scale-[0.97]" aria-label="Keluar">
                  <Icon name="logout" size={16} />
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="flex h-10 items-center rounded-[8px] px-3 transition-colors hover:text-ink">Masuk</Link>
              <Link href="/daftar" className="btn btn-primary !h-9 !px-4 !text-[14px]">Daftar gratis</Link>
            </>
          )}
        </nav>
      </div>

      {/* Kategori acara */}
      <nav className="border-t border-line" aria-label="Kategori acara">
        <ul className="container-page flex h-11 items-center gap-6 scroll-row overflow-x-auto overflow-y-hidden text-[14px] text-sub">
          <CategoryLinks items={CATEGORIES.map((c) => ({ name: c.name, href: categoryHref(c) }))} />
          <li className="ml-auto shrink-0">
            <Link href="/tryon" className="flex h-11 items-center font-medium text-ink transition-colors hover:text-soga">Coba pakai</Link>
          </li>
          <li className="shrink-0">
            <Link href="/kuota" className="flex h-11 items-center font-medium text-soga hover:underline">Beli kuota</Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}
