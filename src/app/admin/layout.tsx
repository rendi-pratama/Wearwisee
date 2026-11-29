import { requireAdmin } from "@/lib/session";
import { AdminTabs } from "./AdminTabs";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // Semua halaman /admin dicek di server. User biasa diarahkan keluar.
  await requireAdmin();
  return (
    <div className="container-page py-8">
      <h1 className="heading text-[32px] sm:text-[40px]">Dashboard admin</h1>
      <AdminTabs />
      <div className="mt-8">{children}</div>
    </div>
  );
}
