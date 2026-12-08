import Link from "next/link";
import { notFound } from "next/navigation";
import { all, one, type AdminLog, type Search, type Transaction, type Tryon, type User } from "@/lib/db";
import { rupiah, STATUS_LABEL, tanggal } from "@/lib/format";
import { requireAdmin } from "@/lib/session";
import { Icon } from "@/components/Icon";
import { SubmitButton } from "@/components/SubmitButton";
import { cancelTxAction, markPaidAction, setBlockedAction, setRoleAction } from "../../actions";
import { ConfirmButton, DeleteUserForm, QuotaForm, ResetPasswordForm } from "../../forms";
import { SectionHead } from "@/components/dash";
import { Meta } from "@/components/Meta";

export const metadata = { title: "Kelola Pengguna — Admin Wearwise" };

const TRYON_STATUS: Record<Tryon["status"], { text: string; className: string }> = {
  PENDING: { text: "Diproses", className: "bg-warn/10 text-warn" },
  DONE: { text: "Selesai", className: "bg-ok/10 text-ok" },
  FAILED: { text: "Gagal", className: "bg-sale/10 text-sale" },
};

function Panel({ title, children, danger = false }: { title: string; children: React.ReactNode; danger?: boolean }) {
  return (
    <section className={`rounded-[12px] border bg-card p-5 ${danger ? "border-sale/30" : "border-line"}`}>
      <h2 className={`mb-4 text-[15px] font-medium ${danger ? "text-sale" : ""}`}>{title}</h2>
      {children}
    </section>
  );
}

export default async function AdminUserDetail({ params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  const { id } = await params;
  const u = one<User>("SELECT * FROM users WHERE id = ?", Number(id));
  if (!u) notFound();
  const self = u.id === admin.id;

  const searches = all<Search>("SELECT * FROM searches WHERE user_id = ? ORDER BY id DESC LIMIT 10", u.id);
  const txs = all<Transaction>("SELECT * FROM transactions WHERE user_id = ? ORDER BY id DESC LIMIT 20", u.id);
  const tryons = all<Tryon>("SELECT * FROM tryons WHERE user_id = ? ORDER BY id DESC LIMIT 8", u.id);
  const logs = all<AdminLog>("SELECT * FROM admin_logs WHERE user_id = ? ORDER BY id DESC LIMIT 10", u.id);
  const totals = one<{ searches: number; tryons: number; spent: number }>(
    `SELECT (SELECT COUNT(*) FROM searches WHERE user_id = ?) AS searches,
            (SELECT COUNT(*) FROM tryons WHERE user_id = ?) AS tryons,
            (SELECT COALESCE(SUM(amount), 0) FROM transactions WHERE user_id = ? AND status = 'PAID') AS spent`,
    u.id,
    u.id,
    u.id,
  )!;

  const stats = [
    { label: "Sisa kuota", value: String(u.quota), warn: u.quota === 0 },
    { label: "Pencarian", value: String(totals.searches) },
    { label: "Coba pakai", value: String(totals.tryons) },
    { label: "Total belanja", value: rupiah(totals.spent) },
  ];

  return (
    <div>
      <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-[13px] text-muted">
        <Link href="/admin/pengguna" className="transition-colors hover:text-ink">Pengguna</Link>
        <Icon name="chevronRight" size={14} />
        <span className="text-ink">{u.name}</span>
      </nav>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-6">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="heading text-[28px] leading-tight">{u.name}</h2>
            {u.role === "ADMIN" && <span className="badge bg-mist text-sub">admin</span>}
            {u.is_blocked === 1 && <span className="badge bg-sale/10 text-sale">diblokir</span>}
            {self && <span className="badge bg-mist text-sub">akunmu</span>}
          </div>
          <Meta className="mt-3 text-[14px] text-sub" items={[u.email, `Terdaftar ${tanggal(u.created_at)}`]} />
        </div>
        <dl className="flex flex-wrap gap-x-8 gap-y-3">
          {stats.map((s) => (
            <div key={s.label}>
              <dt className="text-[13px] text-muted">{s.label}</dt>
              <dd className={`font-display text-[24px] font-medium tabular-nums ${s.warn ? "text-sale" : ""}`}>{s.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
        {/* Kiri: aktivitas pengguna */}
        <div className="space-y-10">
          <section>
            <SectionHead title="Transaksi" hint={`${txs.length} terakhir`} />
            {txs.length === 0 ? (
              <p className="py-6 text-[14px] text-muted">Belum ada transaksi</p>
            ) : (
              <ul className="divide-y divide-line">
                {txs.map((t) => (
                  <li key={t.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3 text-[14px]">
                    <div className="min-w-0 flex-1">
                      <p>{t.package_name}, {t.quota_amount} kuota</p>
                      <Meta className="text-[12px] text-muted tabular-nums" items={[t.order_id, tanggal(t.paid_at ?? t.created_at), t.payment_type]} />
                    </div>
                    <span className="tabular-nums">{rupiah(t.amount)}</span>
                    <span className={`badge ${STATUS_LABEL[t.status].className}`}>{STATUS_LABEL[t.status].text}</span>
                    {t.status === "PENDING" && (
                      <div className="flex w-full gap-2 sm:w-auto">
                        <form action={markPaidAction}>
                          <input type="hidden" name="orderId" value={t.order_id} />
                          <ConfirmButton confirm={`Tandai ${t.order_id} lunas? Kuota +${t.quota_amount} langsung masuk ke ${u.email}.`} className="!h-8 !px-3 !text-[13px]">
                            Tandai lunas
                          </ConfirmButton>
                        </form>
                        <form action={cancelTxAction}>
                          <input type="hidden" name="orderId" value={t.order_id} />
                          <ConfirmButton confirm={`Batalkan transaksi ${t.order_id}?`} className="!h-8 !px-3 !text-[13px]">
                            Batalkan
                          </ConfirmButton>
                        </form>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <SectionHead title="Pencarian terakhir" hint={`${totals.searches} total`} />
            {searches.length === 0 ? (
              <p className="py-6 text-[14px] text-muted">Belum pernah mencari</p>
            ) : (
              <ul className="divide-y divide-line">
                {searches.map((s) => (
                  <li key={s.id}>
                    <Link href={`/riwayat/${s.id}`} className="group flex items-center gap-3 py-3 text-[14px]">
                      <span className="min-w-0 flex-1 truncate group-hover:underline">{s.query_text}</span>
                      {[s.activity, s.style].filter(Boolean).map((t) => (
                        <span key={t} className="chip hidden sm:inline-flex">{t}</span>
                      ))}
                      <span className="shrink-0 text-[12px] text-muted">{tanggal(s.created_at)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <SectionHead title="Coba pakai" hint={`${totals.tryons} total`} />
            {tryons.length === 0 ? (
              <p className="py-6 text-[14px] text-muted">Belum pernah mencoba</p>
            ) : (
              <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {tryons.map((t) => (
                  <li key={t.id}>
                    <Link href={`/tryon/${t.id}`} className="group block">
                      <img src={t.ref_display} alt={t.judul} loading="lazy" className="aspect-[4/5] w-full rounded-[8px] bg-mist object-cover transition-opacity group-hover:opacity-90" />
                      <p className="mt-2 truncate text-[13px]">{t.judul}</p>
                      <p className="mt-1 flex items-center gap-2 text-[12px] text-muted">
                        <span className={`badge ${TRYON_STATUS[t.status].className}`}>{TRYON_STATUS[t.status].text}</span>
                        {t.cost} kuota
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <SectionHead title="Riwayat aksi admin" />
            {logs.length === 0 ? (
              <p className="py-6 text-[14px] text-muted">Belum ada aksi admin untuk pengguna ini</p>
            ) : (
              <ul className="divide-y divide-line">
                {logs.map((l) => (
                  <li key={l.id} className="py-3 text-[14px]">
                    <p>{l.action}{l.detail && <span className="ml-2 text-sub">{l.detail}</span>}</p>
                    <Meta className="mt-1 text-[12px] text-muted" items={[l.admin_name, tanggal(l.created_at)]} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Kanan: aksi admin */}
        <aside className="space-y-4">
          <Panel title="Atur kuota">
            <QuotaForm userId={u.id} />
          </Panel>

          <Panel title="Reset password">
            <ResetPasswordForm userId={u.id} />
          </Panel>

          <Panel title="Akses akun">
            {self ? (
              <p className="text-[14px] text-sub">Peran dan status akunmu sendiri tidak bisa diubah dari sini</p>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[14px]">Peran</p>
                    <p className="text-[13px] text-muted">{u.role === "ADMIN" ? "Admin, bisa membuka dashboard ini" : "Pengguna biasa"}</p>
                  </div>
                  <form action={setRoleAction}>
                    <input type="hidden" name="userId" value={u.id} />
                    <input type="hidden" name="role" value={u.role === "ADMIN" ? "USER" : "ADMIN"} />
                    <ConfirmButton
                      confirm={u.role === "ADMIN" ? `Cabut akses admin ${u.email}?` : `Jadikan ${u.email} admin? Ia bisa mengubah kuota, transaksi, dan pengguna lain.`}
                      className="!h-9 !px-3 !text-[13px]"
                    >
                      {u.role === "ADMIN" ? "Jadikan pengguna" : "Jadikan admin"}
                    </ConfirmButton>
                  </form>
                </div>
                <div className="flex items-center justify-between gap-3 border-t border-line pt-4">
                  <div>
                    <p className="text-[14px]">Status</p>
                    <p className="text-[13px] text-muted">{u.is_blocked ? "Diblokir, tidak bisa masuk" : "Aktif"}</p>
                  </div>
                  <form action={setBlockedAction}>
                    <input type="hidden" name="userId" value={u.id} />
                    <input type="hidden" name="blocked" value={u.is_blocked ? "0" : "1"} />
                    {u.is_blocked ? (
                      <SubmitButton variant="secondary" className="!h-9 !px-3 !text-[13px]" pendingText="…">Buka blokir</SubmitButton>
                    ) : (
                      <ConfirmButton variant="danger" confirm={`Blokir ${u.email}? Ia langsung keluar dan tidak bisa masuk sampai blokir dibuka.`} className="!h-9 !px-3 !text-[13px]">
                        Blokir akun
                      </ConfirmButton>
                    )}
                  </form>
                </div>
              </div>
            )}
          </Panel>

          {!self && (
            <Panel title="Hapus akun" danger>
              <DeleteUserForm userId={u.id} email={u.email} />
            </Panel>
          )}
        </aside>
      </div>
    </div>
  );
}
