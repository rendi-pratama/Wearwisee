import Link from "next/link";
import { notFound } from "next/navigation";
import { one, type Search } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { tanggal } from "@/lib/format";
import { Icon } from "@/components/Icon";
import { ResultView, type SearchResult } from "@/components/ResultView";

export const metadata = { title: "Riwayat Pencarian — Wearwise" };

export default async function RiwayatPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser(`/riwayat/${id}`);
  // Hanya pemilik pencarian (atau admin) yang boleh melihat.
  const search = one<Search>("SELECT * FROM searches WHERE id = ?", Number(id));
  if (!search || (search.user_id !== user.id && user.role !== "ADMIN")) notFound();

  const result = JSON.parse(search.ai_result) as SearchResult;
  const tags = [search.activity, search.style, search.mood, search.color].filter(Boolean);

  return (
    <div className="container-page py-8">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-[13px] text-muted">
        <Link href="/profil" className="hover:text-ink hover:underline">Profil</Link>
        <Icon name="chevronRight" size={14} />
        <span className="text-ink">Riwayat pencarian</span>
      </nav>
      <h1 className="heading mt-5 max-w-3xl text-[28px] leading-tight sm:text-[34px]">“{search.query_text}”</h1>
      <p className="mt-2 text-[14px] text-muted">{tanggal(search.created_at)}</p>
      {(tags.length > 0 || search.had_image === 1) && (
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {tags.map((t) => <li key={t} className="chip">{t}</li>)}
          {search.had_image === 1 && <li className="chip">dengan foto referensi</li>}
        </ul>
      )}
      <div className="mt-10">
        <ResultView result={result} />
      </div>
    </div>
  );
}
