"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** Tab bergaris bawah, seperti navigasi kategori di header. Tab pertama hanya aktif di path persisnya. */
export function NavTabs({ tabs, label }: { tabs: { href: string; label: string }[]; label: string }) {
  const path = usePathname();
  return (
    <nav className="mt-6 border-b border-line" aria-label={label}>
      <ul className="flex gap-6 scroll-row overflow-x-auto overflow-y-hidden pr-8 sm:pr-0 text-[13px] font-medium sm:gap-8">
        {tabs.map((t, i) => {
          const active = i === 0 ? path === t.href : path.startsWith(t.href);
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
