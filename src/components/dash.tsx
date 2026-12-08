import Link from "next/link";

/** Judul bagian dengan aksi opsional di kanan (garis rambut di bawahnya). */
export function SectionHead({ title, hint, href, linkText }: { title: string; hint?: string; href?: string; linkText?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-line pb-3">
      <h2 className="text-[15px] font-medium">{title}</h2>
      {href ? (
        <Link href={href} className="link text-[14px]">{linkText ?? "Lihat semua"}</Link>
      ) : (
        hint && <p className="text-[12px] text-muted">{hint}</p>
      )}
    </div>
  );
}

/** Perubahan dibanding periode sebelumnya, selalu dengan pembandingnya. */
export function Delta({ now, before, unit = "", money = false }: { now: number; before: number; unit?: string; money?: boolean }) {
  const diff = now - before;
  const fmt = (n: number) => (money ? `Rp${Math.abs(n).toLocaleString("id-ID")}` : `${Math.abs(n).toLocaleString("id-ID")}${unit}`);
  if (diff === 0) return <span className="text-muted">sama dengan bulan lalu</span>;
  return (
    <span className={diff > 0 ? "text-ok" : "text-muted"}>
      {diff > 0 ? "+" : "−"}
      {fmt(diff)} <span className="text-muted">vs bulan lalu</span>
    </span>
  );
}

/** Daftar peringkat dengan batang tipis: untuk porsi/perbandingan kecil di samping grafik utama. */
export function RankList({ rows, empty }: { rows: { label: string; value: number }[]; empty: string }) {
  if (rows.length === 0) return <p className="py-6 text-[14px] text-muted">{empty}</p>;
  const max = Math.max(...rows.map((r) => r.value));
  return (
    <ul className="divide-y divide-line">
      {rows.map((r, i) => (
        <li key={r.label} className="py-3">
          <div className="flex items-baseline justify-between gap-3 text-[14px]">
            <span className="truncate">{r.label}</span>
            <span className="tabular-nums text-sub">{r.value.toLocaleString("id-ID")}</span>
          </div>
          <div className="mt-2 h-1 rounded-[2px] bg-mist">
            <div className={`h-1 rounded-[2px] ${i === 0 ? "bg-soga" : "bg-[#cfc6b8]"}`} style={{ width: `${(r.value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Filter berbentuk tab kecil (link), dipakai di daftar admin. */
export function FilterLinks({ items, active }: { items: { key: string; label: string; href: string; count?: number }[]; active: string }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {items.map((f) => (
        <Link
          key={f.key}
          href={f.href}
          aria-current={active === f.key ? "page" : undefined}
          className={`inline-flex h-9 items-center gap-2 rounded-[8px] border px-3 text-[13px] transition-[color,background-color,border-color,transform] duration-[120ms] ease-out active:scale-[0.97] ${
            active === f.key ? "border-soga bg-soga/10 text-soga" : "border-line text-sub hover:text-ink"
          }`}
        >
          {f.label}
          {f.count !== undefined && <span className="tabular-nums text-muted">{f.count}</span>}
        </Link>
      ))}
    </div>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="px-5 py-6 text-[14px] text-muted">{children}</p>;
}
