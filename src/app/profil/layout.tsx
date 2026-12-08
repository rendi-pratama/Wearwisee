import { requireUser } from "@/lib/session";
import { tanggal } from "@/lib/format";
import { NavTabs } from "@/components/NavTabs";
import { Icon } from "@/components/Icon";
import { ThemeToggle } from "@/components/ThemeToggle";
import { logoutAction } from "@/app/(auth)/actions";

const TABS = [
  { href: "/profil", label: "Ringkasan" },
  { href: "/profil/pencarian", label: "Pencarian" },
  { href: "/profil/coba-pakai", label: "Coba pakai" },
  { href: "/profil/pembelian", label: "Pembelian" },
  { href: "/profil/akun", label: "Akun" },
];

export default async function ProfilLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser("/profil");
  const joined = tanggal(user.created_at).split(",")[0];
  return (
    <div className="container-page py-6 sm:py-8">
      <div className="flex items-center gap-3 sm:gap-4">
        <span
          aria-hidden
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-mist font-display text-[20px] font-medium text-sub sm:h-14 sm:w-14 sm:text-[22px]"
        >
          {user.name.trim().charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-display text-[22px] font-medium leading-7 sm:text-[28px] sm:leading-9">{user.name}</h1>
          <dl className="mt-1 flex flex-wrap gap-x-6 text-[13px] sm:mt-2 sm:text-[14px]">
            <div className="flex gap-2">
              <dt className="sr-only">Email</dt>
              <dd className="truncate text-sub">{user.email}</dd>
            </div>
            <div className="hidden gap-2 sm:flex">
              <dt className="text-muted">Bergabung</dt>
              <dd className="text-sub">{joined}</dd>
            </div>
          </dl>
        </div>
        {/* Di ponsel, tema dan keluar pindah dari navbar ke sini agar header tidak sesak. */}
        <div className="flex shrink-0 items-center text-sub sm:hidden">
          <ThemeToggle />
          <form action={logoutAction}>
            <button className="flex h-10 w-10 items-center justify-center rounded-[8px] transition-[color,background-color,transform] duration-[120ms] ease-out hover:bg-mist hover:text-ink active:scale-[0.97]" aria-label="Keluar">
              <Icon name="logout" size={16} />
            </button>
          </form>
        </div>
      </div>
      <NavTabs tabs={TABS} label="Menu akun" />
      <div className="mt-8">{children}</div>
    </div>
  );
}
