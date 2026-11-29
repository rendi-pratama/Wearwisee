"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/admin", label: "Ringkasan" },
  { href: "/admin/pengguna", label: "Pengguna" },
  { href: "/admin/transaksi", label: "Transaksi" },
  { href: "/admin/paket", label: "Paket & harga" },
];

/** Tab bergaris bawah, seperti navigasi kategori di header. */
export function AdminTabs() {
  const path = usePathname();
  return (
    <nav className="mt-6 border-b border-line" aria-label="Menu admin">
      <ul className="flex gap-6 overflow-x-auto overflow-y-hidden [scrollbar-width:none] text-[13px] font-medium sm:gap-8">
        {TABS.map((t) => {
          const active = t.href === "/admin" ? path === "/admin" : path.startsWith(t.href);
          return (
            <li key={t.href} className="shrink-0">
              <Link
                href={t.href}
                aria-current={active ? "page" : undefined}
                className={`-mb-px block border-b-2 py-3 transition-colors ${
                  active ? "border-ink text-ink" : "border-transparent text-muted hover:text-ink"
                }`}
              >
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
