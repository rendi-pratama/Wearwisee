import Link from "next/link";
import { all, one, type Search } from "@/lib/db";
import { tanggal } from "@/lib/format";
import { requireUser } from "@/lib/session";
import { Icon } from "@/components/Icon";
import { ConfirmButton } from "@/components/FormBits";
import { Empty, FilterLinks } from "@/components/dash";
import { deleteSearchAction } from "../actions";

export const metadata = { title: "Riwayat pencarian — Wearwise" };

const PER_PAGE = 20;
type SP = Promise<{ q?: string; acara?: string; hal?: string }>;

export default async function PencarianSaya({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const user = await requireUser("/profil/pencarian");
  const q = (sp.q ?? "").trim().slice(0, 80);
  const acara = (sp.acara ?? "").slice(0, 40);
  const page = Math.max(1, Number(sp.hal) || 1);

  const where = ["user_id = ?"];
  const params: (string | number)[] = [user.id];
  if (q) {
    where.push("query_text LIKE ?");
    params.push(`%${q}%`);
  }
  if (acara) {
    where.push("activity = ?");
    params.push(acara);
  }
  const w = where.join(" AND ");
  const total = one<{ n: number }>(`SELECT COUNT(*) AS n FROM searches WHERE ${w}`, ...params)!.n;
  const rows = all<Search>(
    `SELECT * FROM searches WHERE ${w} ORDER BY id DESC LIMIT ? OFFSET ?`,
    ...params,
    PER_PAGE,
    (page - 1) * PER_PAGE,
  );
  const activities = all<{ activity: string; n: number }>(
    "SELECT activity, COUNT(*) AS n FROM searches WHERE user_id = ? AND activity IS NOT NULL GROUP BY activity ORDER BY n DESC LIMIT 8",
    user.id,
  );
  const all_ = one<{ n: number }>("SELECT COUNT(*) AS n FROM searches WHERE user_id = ?", user.id)!.n;
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));

  const href = (o: { acara?: string; hal?: number }) => {
    const u = new URLSearchParams();
    if (q) u.set("q", q);
    const a = o.acara ?? acara;
    if (a) u.set("acara", a);
    if (o.hal && o.hal > 1) u.set("hal", String(o.hal));
    const s = u.toString();
    return `/profil/pencarian${s ? `?${s}` : ""}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <FilterLinks
          active={acara || "semua"}
          items={[
            { key: "semua", label: "Semua", href: `/profil/pencarian${q ? `?q=${encodeURIComponent(q)}` : ""}`, count: all_ },
            ...activities.map((a) => ({ key: a.activity, label: a.activity, href: href({ acara: a.activity }), count: a.n })),
          ]}
        />
        <form className="relative w-full lg:w-72" role="search">
          {acara && <input type="hidden" name="acara" value={acara} />}
          <label htmlFor="q" className="sr-only">Cari di riwayat</label>
          <Icon name="search" size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input id="q" name="q" defaultValue={q} placeholder="Cari di riwayat" className="field !pl-9" />
        </form>
      </div>

      <div className="rounded-[12px] border border-line bg-card">
        {rows.length === 0 ? (
          <Empty>
            {all_ === 0 ? (
              <>
                Belum ada pencarian. <Link href="/cari" className="link">Cari outfit</Link>
              </>
            ) : (
              "Tidak ada pencarian yang cocok"
            )}
          </Empty>
        ) : (
          <ul className="divide-y divide-line">
            {rows.map((s) => (
              <li key={s.id} className="flex items-center gap-4 px-5 py-3">
                <Link href={`/riwayat/${s.id}`} className="group min-w-0 flex-1">
                  <p className="truncate text-[15px] group-hover:text-soga">{s.query_text}</p>
                  <p className="mt-0.5 text-[13px] text-muted">
                    {tanggal(s.created_at)}
                    {[s.activity, s.style, s.mood].filter(Boolean).map((t) => ` · ${t}`).join("")}
                    {s.had_image ? " · dengan foto" : ""}
                  </p>
                </Link>
                <Link href={`/cari?q=${encodeURIComponent(s.query_text)}`} className="hidden text-[13px] text-sub hover:text-ink sm:inline">
                  Cari lagi
                </Link>
                <form action={deleteSearchAction}>
                  <input type="hidden" name="searchId" value={s.id} />
                  <ConfirmButton confirm="Hapus pencarian ini dari riwayat? Kuota yang terpakai tidak kembali." className="!h-8 !px-2" >
                    <Icon name="x" size={16} label="Hapus" />
                  </ConfirmButton>
                </form>
              </li>
            ))}
          </ul>
        )}
      </div>

      {pages > 1 && (
        <nav className="flex items-center justify-between text-[14px]" aria-label="Halaman">
          <span className="text-muted tabular-nums">
            Halaman {page} dari {pages} · {total} pencarian
          </span>
          <div className="flex gap-2">
            {page > 1 && <Link href={href({ hal: page - 1 })} className="btn btn-secondary !h-8">Sebelumnya</Link>}
            {page < pages && <Link href={href({ hal: page + 1 })} className="btn btn-secondary !h-8">Berikutnya</Link>}
          </div>
        </nav>
      )}
    </div>
  );
}
