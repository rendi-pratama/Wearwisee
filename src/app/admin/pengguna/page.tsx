import Link from "next/link";
import { all, one } from "@/lib/db";
import { rupiah, tanggal } from "@/lib/format";
import { Icon } from "@/components/Icon";
import { Empty, FilterLinks } from "@/components/dash";

export const metadata = { title: "Pengguna — Admin Wearwise" };

type Row = {
  id: number;
  name: string;
  email: string;
  role: string;
  quota: number;
  is_blocked: number;
  created_at: string;
  searches: number;
  tryons: number;
  spent: number;
  last_active: string | null;
};

const FILTERS = {
  semua: { label: "Semua", where: "1 = 1" },
  habis: { label: "Kuota habis", where: "u.quota = 0 AND u.role = 'USER'" },
  pembeli: { label: "Pernah membeli", where: "EXISTS (SELECT 1 FROM transactions t WHERE t.user_id = u.id AND t.status = 'PAID')" },
  blokir: { label: "Diblokir", where: "u.is_blocked = 1" },
  admin: { label: "Admin", where: "u.role = 'ADMIN'" },
} as const;
type FilterKey = keyof typeof FILTERS;

const SORTS = {
  baru: { label: "Terbaru", order: "u.id DESC" },
  aktif: { label: "Paling aktif", order: "searches + tryons DESC, u.id DESC" },
  belanja: { label: "Belanja terbanyak", order: "spent DESC, u.id DESC" },
} as const;
type SortKey = keyof typeof SORTS;

export default async function AdminUsers({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; filter?: string; sort?: string; dihapus?: string }>;
}) {
  const sp = await searchParams;
  const q = (sp.q ?? "").trim();
  const filter: FilterKey = sp.filter && sp.filter in FILTERS ? (sp.filter as FilterKey) : "semua";
  const sort: SortKey = sp.sort && sp.sort in SORTS ? (sp.sort as SortKey) : "baru";

  // Kondisi filter dan urutan berasal dari daftar tetap di atas, bukan dari input pengguna.
  const users = all<Row>(
    `SELECT u.id, u.name, u.email, u.role, u.quota, u.is_blocked, u.created_at,
       (SELECT COUNT(*) FROM searches s WHERE s.user_id = u.id) AS searches,
       (SELECT COUNT(*) FROM tryons r WHERE r.user_id = u.id) AS tryons,
       (SELECT COALESCE(SUM(amount), 0) FROM transactions t WHERE t.user_id = u.id AND t.status = 'PAID') AS spent,
       (SELECT MAX(created_at) FROM searches s WHERE s.user_id = u.id) AS last_active
     FROM users u
     WHERE (u.email LIKE ? OR u.name LIKE ?) AND ${FILTERS[filter].where}
     ORDER BY ${SORTS[sort].order} LIMIT 200`,
    `%${q}%`,
    `%${q}%`,
  );

  const counts = Object.fromEntries(
    (Object.keys(FILTERS) as FilterKey[]).map((k) => [k, one<{ n: number }>(`SELECT COUNT(*) AS n FROM users u WHERE ${FILTERS[k].where}`)!.n]),
  ) as Record<FilterKey, number>;

  const href = (next: { filter?: string; sort?: string }) => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    const f = next.filter ?? filter;
    const s = next.sort ?? sort;
    if (f !== "semua") p.set("filter", f);
    if (s !== "baru") p.set("sort", s);
    const str = p.toString();
    return `/admin/pengguna${str ? `?${str}` : ""}`;
  };

  return (
    <div className="space-y-4">
      {sp.dihapus && <p role="status" className="rounded-[8px] bg-mist px-4 py-3 text-[14px] text-sub">Akun sudah dihapus</p>}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <form className="flex w-full gap-2 sm:w-auto">
          <label htmlFor="q" className="sr-only">Cari pengguna</label>
          <input id="q" name="q" defaultValue={q} placeholder="Cari nama atau email" className="field !h-10 !py-0 sm:!w-72" />
          {filter !== "semua" && <input type="hidden" name="filter" value={filter} />}
          {sort !== "baru" && <input type="hidden" name="sort" value={sort} />}
          <button className="btn btn-secondary !h-10">Cari</button>
        </form>
        <div className="flex items-center gap-3 text-[13px] text-muted">
          <span>Urutkan</span>
          {(Object.keys(SORTS) as SortKey[]).map((k) => (
            <Link
              key={k}
              href={href({ sort: k })}
              aria-current={sort === k ? "true" : undefined}
              className={`transition-colors ${sort === k ? "font-medium text-ink" : "hover:text-ink"}`}
            >
              {SORTS[k].label}
            </Link>
          ))}
        </div>
      </div>

      <FilterLinks
        active={filter}
        items={(Object.keys(FILTERS) as FilterKey[]).map((k) => ({ key: k, label: FILTERS[k].label, href: href({ filter: k }), count: counts[k] }))}
      />

      <div className="relative overflow-x-auto rounded-[12px] border border-line bg-card">
        <table className="w-full min-w-[820px] text-left text-[14px]">
          <thead className="text-[13px] text-muted">
            <tr className="border-b border-line">
              <th className="px-5 py-3 font-medium">Pengguna</th>
              <th className="px-3 py-3 text-right font-medium">Kuota</th>
              <th className="px-3 py-3 text-right font-medium">Pencarian</th>
              <th className="px-3 py-3 text-right font-medium">Coba pakai</th>
              <th className="px-3 py-3 text-right font-medium">Belanja</th>
              <th className="px-3 py-3 font-medium">Terakhir mencari</th>
              <th className="w-12 px-3 py-3"><span className="sr-only">Kelola</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {users.map((u) => (
              <tr key={u.id} className="transition-colors hover:bg-mist/60">
                <td className="px-5 py-3">
                  <Link href={`/admin/pengguna/${u.id}`} className="font-medium hover:underline">{u.name}</Link>
                  {u.role === "ADMIN" && <span className="badge ml-2 bg-mist text-sub">admin</span>}
                  {u.is_blocked === 1 && <span className="badge ml-2 bg-sale/10 text-sale">diblokir</span>}
                  <p className="text-[13px] text-muted">{u.email}</p>
                </td>
                <td className={`px-3 py-3 text-right tabular-nums ${u.quota === 0 ? "text-sale" : ""}`}>{u.quota}</td>
                <td className="px-3 py-3 text-right tabular-nums">{u.searches}</td>
                <td className="px-3 py-3 text-right tabular-nums">{u.tryons}</td>
                <td className="px-3 py-3 text-right tabular-nums">{rupiah(u.spent)}</td>
                <td className="px-3 py-3 text-[13px] text-muted">{u.last_active ? tanggal(u.last_active) : "Belum pernah"}</td>
                <td className="px-3 py-3">
                  <Link
                    href={`/admin/pengguna/${u.id}`}
                    aria-label={`Kelola ${u.name}`}
                    className="flex h-8 w-8 items-center justify-center rounded-[8px] text-muted transition-colors hover:bg-mist hover:text-ink"
                  >
                    <Icon name="chevronRight" size={16} />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {users.length === 0 && <Empty>Tidak ada pengguna yang cocok</Empty>}
      </div>
    </div>
  );
}
