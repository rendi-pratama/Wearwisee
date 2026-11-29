"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/admin", label: "Ringkasan" },
  { href: "/admin/pengguna", label: "Pengguna" },
  { href: "/admin/transaksi", label: "Transaksi" },
  { href: "/admin/paket", label: "Paket & Harga" },
];

/** Segmented control untuk navigasi admin. */
export function AdminTabs() {
  const path = usePathname();
  return (
    <nav className="mt-5 inline-flex max-w-full gap-1 overflow-x-auto rounded-[9px] bg-card p-1">
      {TABS.map((t) => {
        const active = t.href === "/admin" ? path === "/admin" : path.startsWith(t.href);
        return (
          <Link
            key={t.href}
            href={t.href}
            className={`shrink-0 rounded-[7px] px-4 py-1.5 text-[15px] transition ${
              active ? "bg-[#636366] font-semibold text-white" : "text-label-2 hover:text-label"
            }`}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
