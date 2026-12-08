import Link from "next/link";
import { all, type AdminLog } from "@/lib/db";
import { tanggal } from "@/lib/format";
import { Empty } from "@/components/dash";

export const metadata = { title: "Log Aktivitas — Admin Wearwise" };

export default async function AdminLogPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? "").trim();
  const logs = all<AdminLog>(
    `SELECT * FROM admin_logs
     WHERE action LIKE ? OR target LIKE ? OR detail LIKE ? OR admin_name LIKE ?
     ORDER BY id DESC LIMIT 200`,
    `%${q}%`,
    `%${q}%`,
    `%${q}%`,
    `%${q}%`,
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <form className="flex w-full gap-2 sm:w-auto">
          <label htmlFor="q" className="sr-only">Cari log</label>
          <input id="q" name="q" defaultValue={q} placeholder="Cari aksi, email, atau admin" className="field !h-10 !py-0 sm:!w-72" />
          <button className="btn btn-secondary !h-10">Cari</button>
        </form>
        <p className="text-[13px] text-muted">Setiap perubahan oleh admin tercatat di sini dan tidak bisa diubah</p>
      </div>

      <div className="relative overflow-x-auto rounded-[12px] border border-line bg-card">
        <table className="w-full min-w-[760px] text-left text-[14px]">
          <thead className="text-[13px] text-muted">
            <tr className="border-b border-line">
              <th className="px-5 py-3 font-medium">Waktu</th>
              <th className="px-3 py-3 font-medium">Admin</th>
              <th className="px-3 py-3 font-medium">Aksi</th>
              <th className="px-3 py-3 font-medium">Target</th>
              <th className="px-5 py-3 font-medium">Detail</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {logs.map((l) => (
              <tr key={l.id}>
                <td className="whitespace-nowrap px-5 py-3 text-[13px] text-muted">{tanggal(l.created_at)}</td>
                <td className="px-3 py-3">{l.admin_name}</td>
                <td className="px-3 py-3 font-medium">{l.action}</td>
                <td className="px-3 py-3">
                  {l.user_id ? (
                    <Link href={`/admin/pengguna/${l.user_id}`} className="hover:underline">{l.target}</Link>
                  ) : (
                    (l.target ?? "-")
                  )}
                </td>
                <td className="px-5 py-3 text-[13px] text-sub">{l.detail ?? "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {logs.length === 0 && <Empty>{q ? "Tidak ada log yang cocok" : "Belum ada aktivitas admin"}</Empty>}
      </div>
    </div>
  );
}
