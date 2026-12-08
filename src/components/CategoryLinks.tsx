"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** Menu kategori di header; kategori yang sedang dibuka ditandai. */
export function CategoryLinks({ items }: { items: { name: string; href: string }[] }) {
  const path = usePathname();
  return (
    <>
      {items.map((c) => {
        const active = path === c.href;
        return (
          <li key={c.href} className="shrink-0">
            <Link
              href={c.href}
              aria-current={active ? "page" : undefined}
              className={`flex h-10 items-center sm:h-11 transition-colors hover:text-ink ${active ? "font-medium text-ink" : ""}`}
            >
              {c.name}
            </Link>
          </li>
        );
      })}
    </>
  );
}
