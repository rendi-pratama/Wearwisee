import Link from "next/link";
import { notFound } from "next/navigation";
import { one, type Search } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { tanggal } from "@/lib/format";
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
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Link href="/profil" className="text-[15px] text-blue hover:underline">← Kembali ke profil</Link>
      <p className="eyebrow mt-6">{tanggal(search.created_at)}</p>
      <h1 className="mt-1 font-display text-[28px] font-bold leading-[34px]">“{search.query_text}”</h1>
      {tags.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {tags.map((t) => <span key={t} className="chip">{t}</span>)}
          {search.had_image === 1 && <span className="chip">dengan foto referensi</span>}
        </div>
      )}
      <div className="mt-8">
        <ResultView result={result} />
      </div>
    </div>
  );
}
