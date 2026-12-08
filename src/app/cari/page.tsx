import Link from "next/link";
import { requireUser } from "@/lib/session";
import { Icon } from "@/components/Icon";
import { FinderForm } from "./FinderForm";

export const metadata = { title: "Cari Outfit — Wearwise" };

type SP = Promise<{ q?: string; activity?: string; baru?: string }>;

export default async function CariPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  // Simpan kata kunci dari halaman depan agar tidak hilang setelah login.
  const back = `/cari${sp.q ? `?q=${encodeURIComponent(sp.q)}` : ""}`;
  const user = await requireUser(back);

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

      <div className="mt-8">
        <FinderForm initialQuery={sp.q} initialActivity={sp.activity} quota={user.quota} />
      </div>
    </div>
  );
}
