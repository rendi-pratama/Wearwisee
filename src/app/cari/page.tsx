import { requireUser } from "@/lib/session";
import { FinderForm } from "./FinderForm";

export const metadata = { title: "Cari Outfit — Wearwise" };

type SP = Promise<{ q?: string; activity?: string; baru?: string }>;

export default async function CariPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  // Simpan kata kunci dari halaman depan agar tidak hilang setelah login.
  const back = `/cari${sp.q ? `?q=${encodeURIComponent(sp.q)}` : ""}`;
  const user = await requireUser(back);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      {sp.baru && (
        <p className="mb-6 rounded-[14px] bg-green/15 px-4 py-3 text-[15px] text-green">
          Akun berhasil dibuat. Kamu dapat 3 kuota pencarian gratis.
        </p>
      )}
      <p className="eyebrow">AI Fashion Finder</p>
      <h1 className="mt-1 font-display text-[34px] font-bold leading-[41px]">Hai {user.name.split(" ")[0]}, mau tampil seperti apa?</h1>
      <p className="mb-8 mt-2 max-w-2xl text-label-2">
        Semakin detail ceritamu, semakin pas rekomendasinya. Wearwise mencarikan inspirasi, bukan mengedit fotomu.
      </p>
      <FinderForm initialQuery={sp.q} initialActivity={sp.activity} quota={user.quota} />
    </div>
  );
}
