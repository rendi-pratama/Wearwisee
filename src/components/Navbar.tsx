import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { logoutAction } from "@/app/(auth)/actions";
import { CATEGORIES } from "@/lib/photos";
import { Icon } from "./Icon";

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
            className="h-9 w-full rounded-[8px] border border-line bg-card pl-9 pr-3 text-[14px] outline-none transition-colors duration-150 placeholder:text-muted focus:border-soga"
          />
        </form>

        <nav className="ml-auto flex items-center gap-1 text-[14px] text-sub" aria-label="Akun">
          {user?.role === "ADMIN" && (
            <Link href="/admin" className="flex h-9 items-center gap-2 rounded-[8px] px-3 transition-colors hover:bg-mist hover:text-ink">
              <Icon name="grid" size={16} />
              <span className="hidden sm:inline">Dashboard</span>
            </Link>
          )}
          {user ? (
            <>
              <Link href="/kuota" className="flex h-9 items-center gap-2 rounded-[8px] px-3 transition-colors hover:bg-mist hover:text-ink" title="Sisa kuota pencarian">
                <Icon name="ticket" size={16} />
                <span className={`font-medium tabular-nums ${user.quota > 0 ? "text-ink" : "text-sale"}`}>{user.quota}</span>
                <span className="hidden sm:inline">kuota</span>
              </Link>
              <Link href="/profil" className="flex h-9 items-center gap-2 rounded-[8px] px-3 transition-colors hover:bg-mist hover:text-ink">
                <Icon name="user" size={16} />
                <span className="hidden sm:inline">{user.name.split(" ")[0]}</span>
              </Link>
              <form action={logoutAction}>
                <button className="flex h-9 items-center gap-2 rounded-[8px] px-3 transition-colors hover:bg-mist hover:text-ink" aria-label="Keluar">
                  <Icon name="logout" size={16} />
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="flex h-9 items-center rounded-[8px] px-3 transition-colors hover:text-ink">Masuk</Link>
              <Link href="/daftar" className="btn btn-primary !h-9 !px-4 !text-[14px]">Daftar gratis</Link>
            </>
          )}
        </nav>
      </div>

      {/* Kategori acara */}
      <nav className="border-t border-line" aria-label="Kategori acara">
        <ul className="container-page flex h-11 items-center gap-6 overflow-x-auto overflow-y-hidden [scrollbar-width:none] text-[14px] text-sub">
          {CATEGORIES.map((c) => (
            <li key={c.slug} className="shrink-0">
              <Link
                href={`/cari?q=${encodeURIComponent(c.prompt)}&activity=${encodeURIComponent(c.name)}`}
                className="transition-colors hover:text-ink"
              >
                {c.name}
              </Link>
            </li>
          ))}
          <li className="ml-auto shrink-0">
            <Link href="/tryon" className="font-medium text-ink transition-colors hover:text-soga">Coba pakai</Link>
          </li>
          <li className="shrink-0">
            <Link href="/kuota" className="font-medium text-soga hover:underline">Beli kuota</Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}
