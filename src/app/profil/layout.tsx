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
    <div className="container-page py-8">
      <div className="flex items-center gap-4">
        <span
          aria-hidden
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-mist font-display text-[22px] font-medium text-sub"
        >
          {user.name.trim().charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0">
          <h1 className="truncate font-display text-[24px] font-medium leading-8 sm:text-[28px] sm:leading-9">{user.name}</h1>
          <dl className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-[14px]">
            <div className="flex gap-2">
              <dt className="sr-only">Email</dt>
              <dd className="text-sub">{user.email}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="text-muted">Bergabung</dt>
              <dd className="text-sub">{joined}</dd>
            </div>
          </dl>
        </div>
      </div>
      <NavTabs tabs={TABS} label="Menu akun" />
      <div className="mt-8">{children}</div>
    </div>
  );
}
