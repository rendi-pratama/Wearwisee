import Link from "next/link";
import { all } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { Icon } from "@/components/Icon";
import { FinderForm } from "./FinderForm";

export const metadata = { title: "Cari Outfit — Wearwise" };

type SP = Promise<{ q?: string; query?: string; activity?: string; baru?: string }>;

export default async function CariPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  // Simpan kata kunci dari halaman depan agar tidak hilang setelah login.
  const back = `/cari${sp.q ? `?q=${encodeURIComponent(sp.q)}` : ""}`;
  const user = await requireUser(back);
  // Yang paling sering dipakai ditaruh paling dekat: pencarian terakhir bisa dibuka lagi dengan satu klik, gratis.
  const recent = all<{ id: number; query_text: string }>(
    `SELECT MAX(id) AS id, query_text FROM searches WHERE user_id = ?
     GROUP BY lower(query_text) ORDER BY MAX(id) DESC LIMIT 5`,
    user.id,
  );

  return (
    <div className="container-page py-8">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-[13px] text-muted">
        <Link href="/" className="transition-colors hover:text-ink">Beranda</Link>
        <Icon name="chevronRight" size={14} />
        <span className="text-ink">Cari outfit</span>
      </nav>

      {sp.baru && (
        <p className="mt-6 flex items-center gap-2 rounded-[8px] border border-ok/20 bg-ok/5 px-4 py-3 text-[14px] text-ok">
          <Icon name="check" size={16} />
          Akun dibuat, kamu punya {user.quota} pencarian gratis
        </p>
      )}

      <h1 className="heading mt-6 text-[32px] leading-[1.15] sm:text-[36px]">Cari outfit</h1>
      <p className="mt-2 max-w-2xl text-[15px] leading-[24px] text-sub">
        Semakin detail ceritamu, semakin pas rekomendasinya. Suka satu outfit? Coba pakai langsung di fotomu
      </p>

      {recent.length > 0 && (
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <span className="mr-1 text-[13px] text-muted">Terakhir kamu cari</span>
          {recent.map((r) => (
            <Link
              key={r.id}
              href={`/riwayat/${r.id}`}
              className="inline-flex h-9 max-w-[260px] items-center rounded-[8px] border border-line px-3 text-[13px] text-sub transition-[color,border-color,transform] duration-[120ms] ease-out hover:border-line-strong hover:text-ink active:scale-[0.97]"
            >
              <span className="truncate">{r.query_text}</span>
            </Link>
          ))}
        </div>
      )}

      <div className="mt-6">
        <FinderForm initialQuery={sp.q ?? sp.query} initialActivity={sp.activity} quota={user.quota} />
      </div>
    </div>
  );
}
