import Link from "next/link";
import { all, one } from "@/lib/db";
import { tanggal } from "@/lib/format";
import { detectActivity } from "@/lib/options";
import { Empty, RankList, SectionHead } from "@/components/dash";
import { Meta } from "@/components/Meta";

export const metadata = { title: "Pencarian — Admin Wearwise" };

type Row = {
  id: number;
  user_id: number;
  query_text: string;
  activity: string | null;
  style: string | null;
  mood: string | null;
  color: string | null;
  had_image: number;
  created_at: string;
  name: string;
};

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function top(values: (string | null | undefined)[], n = 5) {
  const m = new Map<string, number>();
  for (const v of values) if (v) for (const part of v.split(",")) {
    const k = cap(part.trim().toLowerCase());
    if (k) m.set(k, (m.get(k) ?? 0) + 1);
  }
  return [...m].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value).slice(0, n);
}

export default async function AdminSearches({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? "").trim();
  const rows = all<Row>(
    `SELECT s.id, s.user_id, s.query_text, s.activity, s.style, s.mood, s.color, s.had_image, s.created_at, u.name
     FROM searches s JOIN users u ON u.id = s.user_id
     WHERE s.query_text LIKE ? OR u.name LIKE ? OR u.email LIKE ?
     ORDER BY s.id DESC LIMIT 100`,
    `%${q}%`,
    `%${q}%`,
    `%${q}%`,
  );

  const sample = all<Pick<Row, "query_text" | "activity" | "mood" | "color">>(
    "SELECT query_text, activity, mood, color FROM searches ORDER BY id DESC LIMIT 500",
  );
  const stats = one<{ total: number; today: number; withImage: number }>(
    `SELECT COUNT(*) AS total,
       SUM(date(created_at, '+7 hours') = date('now', '+7 hours')) AS today,
       SUM(had_image) AS withImage FROM searches`,
  )!;

  return (
    <div className="space-y-10">
      <div className="grid gap-12 lg:grid-cols-3">
        <section>
          <SectionHead title="Acara" hint="Dari filter atau ditebak dari teks" />
          <RankList rows={top(sample.map((s) => s.activity ?? detectActivity(s.query_text)))} empty="Belum ada data" />
        </section>
        <section>
          <SectionHead title="Suasana hati" hint="Dari filter" />
          <RankList rows={top(sample.map((s) => s.mood))} empty="Belum ada yang memakai filter ini" />
        </section>
        <section>
          <SectionHead title="Warna" hint="Dari filter" />
          <RankList rows={top(sample.map((s) => s.color))} empty="Belum ada yang memakai filter ini" />
        </section>
      </div>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <form className="flex w-full gap-2 sm:w-auto">
            <label htmlFor="q" className="sr-only">Cari pencarian</label>
            <input id="q" name="q" defaultValue={q} placeholder="Cari kata, nama, atau email" className="field !h-10 !py-0 sm:!w-72" />
            <button className="btn btn-secondary !h-10">Cari</button>
          </form>
          <Meta
            className="text-[14px] text-sub tabular-nums"
            items={[`${stats.total} pencarian`, `${stats.today ?? 0} hari ini`, `${stats.withImage ?? 0} dengan foto referensi`]}
          />
        </div>

        <div className="overflow-hidden rounded-[12px] border border-line bg-card">
          <ul className="divide-y divide-line">
            {rows.map((s) => {
              const tags = [s.activity, s.style, s.mood, s.color].filter(Boolean) as string[];
              return (
                <li key={s.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3 text-[14px]">
                  <div className="min-w-0 flex-1">
                    <Link href={`/riwayat/${s.id}`} className="font-medium hover:underline">“{s.query_text}”</Link>
                    <Meta
                      className="mt-1 text-[12px] text-muted"
                      items={[
                        <Link key="u" href={`/admin/pengguna/${s.user_id}`} className="hover:text-ink hover:underline">{s.name}</Link>,
                        tanggal(s.created_at),
                        s.had_image === 1 && "dengan foto referensi",
                      ]}
                    />
                  </div>
                  {tags.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {tags.map((t) => <span key={t} className="chip">{t}</span>)}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          {rows.length === 0 && <Empty>Tidak ada pencarian yang cocok</Empty>}
        </div>
      </section>
    </div>
  );
}
