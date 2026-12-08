import { requireUser } from "@/lib/session";
import { tanggal } from "@/lib/format";
import { NavTabs } from "@/components/NavTabs";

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
          <dl className="mt-1 flex flex-wrap gap-x-4 text-[13px] sm:gap-x-6 sm:mt-2 sm:text-[14px]">
            <div className="flex gap-2">
              <dt className="sr-only">Email</dt>
              <dd className="truncate text-sub">{user.email}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="text-muted">Bergabung</dt>
              <dd className="text-sub">{joined}</dd>
            </div>
          </dl>
        </div>
      </div>
      <NavTabs tabs={TABS} label="Menu akun" />
      <div className="mt-6 sm:mt-8">{children}</div>
    </div>
  );
}
