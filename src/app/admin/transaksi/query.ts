/** Filter transaksi yang dipakai bersama oleh halaman daftar dan ekspor CSV. */
export function txFilters(sp: { status?: string | null; q?: string | null }) {
  const allowed = ["PAID", "PENDING", "EXPIRED", "FAILED"];
  const status = sp.status && allowed.includes(sp.status) ? sp.status : "SEMUA";
  const q = (sp.q ?? "").trim();
  const conds: string[] = [];
  const params: string[] = [];
  if (status !== "SEMUA") {
    conds.push("t.status = ?");
    params.push(status);
  }
  if (q) {
    conds.push("(t.order_id LIKE ? OR u.email LIKE ? OR u.name LIKE ?)");
    params.push(`%${q}%`, `%${q}%`, `%${q}%`);
  }
  return { status, q, where: conds.length ? conds.join(" AND ") : "1 = 1", params };
}
