import { NavTabs } from "@/components/NavTabs";

const TABS = [
  { href: "/admin", label: "Ringkasan" },
  { href: "/admin/pengguna", label: "Pengguna" },
  { href: "/admin/transaksi", label: "Transaksi" },
  { href: "/admin/pencarian", label: "Pencarian" },
  { href: "/admin/tryon", label: "Coba pakai" },
  { href: "/admin/paket", label: "Paket & harga" },
  { href: "/admin/pengaturan", label: "Pengaturan" },
  { href: "/admin/log", label: "Log aktivitas" },
];

export function AdminTabs() {
  return <NavTabs tabs={TABS} label="Menu admin" />;
}
