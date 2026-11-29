import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { logoutAction } from "@/app/(auth)/actions";

export async function Navbar() {
  const user = await getCurrentUser();

  const links = [
    { href: "/cari", label: "Cari Outfit" },
    { href: "/kuota", label: "Beli Kuota" },
    ...(user ? [{ href: "/profil", label: "Profil" }] : []),
    ...(user?.role === "ADMIN" ? [{ href: "/admin", label: "Admin" }] : []),
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-separator/60 bg-[rgba(29,29,31,0.8)] backdrop-blur-xl backdrop-saturate-[1.8]">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-4">
        <Link href="/" className="font-display text-[20px] font-bold tracking-tight">
          Wearwise
        </Link>

        <nav className="hidden items-center gap-5 text-[15px] text-label-2 md:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="transition hover:text-label">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-3">
          {user ? (
            <>
              <Link
                href="/kuota"
                className="rounded-full bg-card-2 px-3 py-1 text-[13px] font-semibold tabular-nums"
                title="Sisa kuota pencarian"
              >
                <span className={user.quota > 0 ? "text-green" : "text-red"}>{user.quota}</span>{" "}
                <span className="text-label-2">kuota</span>
              </Link>
              <form action={logoutAction}>
                <button className="text-[15px] text-label-2 transition hover:text-label">Keluar</button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="text-[15px] text-label-2 transition hover:text-label">
                Masuk
              </Link>
              <Link href="/daftar" className="btn btn-primary !px-4 !py-1.5 !text-[15px]">
                Daftar
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Menu versi HP: satu baris yang bisa digeser */}
      <nav className="flex gap-5 overflow-x-auto px-4 pb-2.5 text-[15px] text-label-2 md:hidden">
        {links.map((l) => (
          <Link key={l.href} href={l.href} className="shrink-0 transition hover:text-label">
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
