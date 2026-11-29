import { all } from "@/lib/db";
import { tanggal } from "@/lib/format";
import { SubmitButton } from "@/components/SubmitButton";
import { setQuotaAction } from "../actions";

export const metadata = { title: "Pengguna — Admin Wearwise" };

type Row = { id: number; name: string; email: string; role: string; quota: number; created_at: string; searches: number; spent: number };

export default async function AdminUsers({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? "").trim();
  const users = all<Row>(
    `SELECT u.id, u.name, u.email, u.role, u.quota, u.created_at,
       (SELECT COUNT(*) FROM searches s WHERE s.user_id = u.id) AS searches,
       (SELECT COALESCE(SUM(amount), 0) FROM transactions t WHERE t.user_id = u.id AND t.status = 'PAID') AS spent
     FROM users u
     WHERE u.email LIKE ? OR u.name LIKE ?
     ORDER BY u.id DESC LIMIT 100`,
    `%${q}%`,
    `%${q}%`,
  );

  return (
    <div className="space-y-3">
      <form className="flex gap-2">
        <label htmlFor="q" className="sr-only">Cari pengguna</label>
        <input id="q" name="q" defaultValue={q} placeholder="Cari nama atau email" className="field max-w-sm" />
        <button className="btn btn-secondary">Cari</button>
      </form>

      <div className="overflow-x-auto rounded-[12px] border border-line bg-card">
        <table className="w-full min-w-[720px] text-left text-[14px]">
          <thead className="text-[13px] text-muted">
            <tr className="border-b border-line">
              <th className="px-5 py-3 font-medium">Pengguna</th>
              <th className="px-3 py-3 font-medium">Terdaftar</th>
              <th className="px-3 py-3 text-right font-medium">Pencarian</th>
              <th className="px-3 py-3 text-right font-medium">Belanja</th>
              <th className="px-5 py-3 font-medium">Kuota</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="px-5 py-3">
                  <p className="font-medium">
                    {u.name} {u.role === "ADMIN" && <span className="badge ml-1 bg-mist text-sub">admin</span>}
                  </p>
                  <p className="text-[13px] text-muted">{u.email}</p>
                </td>
                <td className="px-3 py-3 text-[13px] text-muted">{tanggal(u.created_at)}</td>
                <td className="px-3 py-3 text-right tabular-nums">{u.searches}</td>
                <td className="px-3 py-3 text-right tabular-nums">Rp{u.spent.toLocaleString("id-ID")}</td>
                <td className="px-5 py-3">
                  <form action={setQuotaAction} className="flex items-center gap-2">
                    <input type="hidden" name="userId" value={u.id} />
                    <label htmlFor={`quota-${u.id}`} className="sr-only">Kuota {u.email}</label>
                    <input
                      id={`quota-${u.id}`}
                      name="quota"
                      type="number"
                      min={0}
                      defaultValue={u.quota}
                      className="field !h-9 !w-24 !px-3 !py-0 tabular-nums"
                    />
                    <SubmitButton variant="secondary" className="!h-9 !px-3 !text-[12px]" pendingText="…">Simpan</SubmitButton>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {users.length === 0 && <p className="px-5 py-6 text-sub">Tidak ada pengguna yang cocok.</p>}
      </div>
    </div>
  );
}
