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
  return (
    <div className="container-page py-8">
      <h1 className="heading text-[32px] sm:text-[40px]">{user.name}</h1>
      <p className="mt-1 text-[14px] text-sub">
        {user.email} · bergabung {tanggal(user.created_at).split(",")[0]}
      </p>
      <NavTabs tabs={TABS} label="Menu akun" />
      <div className="mt-8">{children}</div>
    </div>
  );
}
