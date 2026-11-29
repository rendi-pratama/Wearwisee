import Link from "next/link";
import { all, one, type Search, type Transaction } from "@/lib/db";
import { rupiah, STATUS_LABEL, tanggal } from "@/lib/format";
import { requireUser } from "@/lib/session";

export const metadata = { title: "Profil — Wearwise" };

export default async function ProfilPage() {
  const user = await requireUser("/profil");
  const searches = all<Search>("SELECT * FROM searches WHERE user_id = ? ORDER BY id DESC LIMIT 20", user.id);
  const txs = all<Transaction>("SELECT * FROM transactions WHERE user_id = ? ORDER BY id DESC LIMIT 20", user.id);
  const counts = one<{ searches: number; paid: number }>(
    `SELECT (SELECT COUNT(*) FROM searches WHERE user_id = ?) AS searches,
            (SELECT COUNT(*) FROM transactions WHERE user_id = ? AND status = 'PAID') AS paid`,
    user.id,
    user.id,
  )!;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <p className="eyebrow">Profil</p>
      <h1 className="mt-1 font-display text-[34px] font-bold leading-[41px]">{user.name}</h1>
      <p className="text-label-2">{user.email} · bergabung {tanggal(user.created_at)}</p>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <div className="card p-6">
          <p className="text-[15px] text-label-2">Sisa kuota</p>
          <p className={`font-display text-[64px] font-bold leading-[64px] tracking-[-1.5px] tabular-nums ${user.quota > 0 ? "text-blue" : "text-red"}`}>{user.quota}</p>
          <Link href="/kuota" className="mt-3 inline-block text-[15px] text-blue hover:underline">Tambah kuota →</Link>
        </div>
        <div className="card p-6">
          <p className="text-[15px] text-label-2">Total pencarian</p>
          <p className="font-display text-[64px] font-bold leading-[64px] tracking-[-1.5px] tabular-nums">{counts.searches}</p>
        </div>
        <div className="card p-6">
          <p className="text-[15px] text-label-2">Pembelian lunas</p>
          <p className="font-display text-[64px] font-bold leading-[64px] tracking-[-1.5px] tabular-nums">
            {counts.paid}
          </p>
        </div>
      </div>

      <section className="mt-10">
        <h2 className="text-[22px] font-bold">Riwayat pencarian</h2>
        {searches.length === 0 ? (
          <div className="card mt-3 p-6 text-label-2">
            Belum ada pencarian. <Link href="/cari" className="text-blue hover:underline">Coba sekarang</Link>.
          </div>
        ) : (
          <ul className="card mt-3 divide-y divide-separator/60 overflow-hidden">
            {searches.map((s) => (
              <li key={s.id}>
                <Link href={`/riwayat/${s.id}`} className="flex items-center gap-4 px-5 py-4 transition hover:bg-card-2">
                  <div className="min-w-0 flex-1">
                    <p className="truncate">{s.query_text}</p>
                    <p className="text-[13px] text-muted">
                      {tanggal(s.created_at)}
                      {s.activity ? ` · ${s.activity}` : ""}
                      {s.had_image ? " · dengan foto" : ""}
                    </p>
                  </div>
                  <span className="text-muted">›</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-10">
        <h2 className="text-[22px] font-bold">Riwayat pembelian</h2>
        {txs.length === 0 ? (
          <div className="card mt-3 p-6 text-label-2">Belum ada pembelian.</div>
        ) : (
          <ul className="card mt-3 divide-y divide-separator/60 overflow-hidden">
            {txs.map((t) => (
              <li key={t.id}>
                <Link href={`/bayar/status/${t.order_id}`} className="flex items-center gap-4 px-5 py-4 transition hover:bg-card-2">
                  <div className="min-w-0 flex-1">
                    <p>{t.package_name} · {t.quota_amount}×</p>
                    <p className="text-[13px] text-muted">{tanggal(t.created_at)} · <span className="font-mono">{t.order_id}</span></p>
                  </div>
                  <span className="tabular-nums">{rupiah(t.amount)}</span>
                  <span className={`rounded-full px-2.5 py-0.5 text-[12px] font-semibold ${STATUS_LABEL[t.status].className}`}>
                    {STATUS_LABEL[t.status].text}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
