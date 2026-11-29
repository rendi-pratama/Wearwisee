import { requireAdmin } from "@/lib/session";
import { AdminTabs } from "./AdminTabs";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // Semua halaman /admin dicek di server. User biasa diarahkan keluar.
  await requireAdmin();
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <p className="eyebrow">Dashboard admin</p>
      <h1 className="mt-1 font-display text-[34px] font-bold leading-[41px]">Kelola Wearwise</h1>
      <AdminTabs />
      <div className="mt-6">{children}</div>
    </div>
  );
}
