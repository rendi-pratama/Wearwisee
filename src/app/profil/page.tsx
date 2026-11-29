import Link from "next/link";
import { all, one, type Search, type Transaction } from "@/lib/db";
import { rupiah, STATUS_LABEL, tanggal } from "@/lib/format";
import { requireUser } from "@/lib/session";
import { Icon } from "@/components/Icon";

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
    <div className="container-page py-8">
      <div className="flex flex-col gap-6 border-b border-line pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="heading text-[32px] sm:text-[40px]">{user.name}</h1>
          <p className="mt-1 text-[15px] text-sub">{user.email} · bergabung {tanggal(user.created_at)}</p>
        </div>
        <dl className="grid grid-cols-3 divide-x divide-line border border-line text-center">
          {[
            ["Sisa kuota", user.quota],
            ["Pencarian", counts.searches],
            ["Pembelian", counts.paid],
          ].map(([k, v]) => (
            <div key={String(k)} className="flex flex-col-reverse px-5 py-3 sm:px-8">
              <dt className="text-[12px] text-muted">{k}</dt>
              <dd className={`font-display text-[26px] font-medium tabular-nums ${k === "Sisa kuota" && user.quota === 0 ? "text-sale" : ""}`}>{v}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="mt-10 grid gap-12 lg:grid-cols-2">
        <section>
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-medium">Riwayat pencarian</h2>
            <Link href="/cari" className="link text-[14px]">Cari baru</Link>
          </div>
          {searches.length === 0 ? (
            <p className="mt-4 border border-dashed border-line px-5 py-8 text-center text-[14px] text-muted">
              Belum ada pencarian. <Link href="/cari" className="link">Coba sekarang</Link>.
            </p>
          ) : (
            <ul className="mt-4 border-t border-line">
              {searches.map((s) => (
                <li key={s.id} className="border-b border-line">
                  <Link href={`/riwayat/${s.id}`} className="group flex items-center gap-4 py-4">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[15px] group-hover:underline">{s.query_text}</p>
                      <p className="mt-0.5 text-[13px] text-muted">
                        {tanggal(s.created_at)}
                        {s.activity ? ` · ${s.activity}` : ""}
                        {s.had_image ? " · dengan foto" : ""}
                      </p>
                    </div>
                    <Icon name="chevronRight" size={18} className="text-muted" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-medium">Riwayat pembelian</h2>
            <Link href="/kuota" className="link text-[14px]">Beli kuota</Link>
          </div>
          {txs.length === 0 ? (
            <p className="mt-4 border border-dashed border-line px-5 py-8 text-center text-[14px] text-muted">Belum ada pembelian.</p>
          ) : (
            <ul className="mt-4 border-t border-line">
              {txs.map((t) => (
                <li key={t.id} className="border-b border-line">
                  <Link href={`/bayar/status/${t.order_id}`} className="group flex items-center gap-4 py-4">
                    <div className="min-w-0 flex-1">
                      <p className="text-[15px] group-hover:underline">{t.package_name} · {t.quota_amount}×</p>
                      <p className="mt-0.5 truncate text-[13px] text-muted">{tanggal(t.created_at)} · {t.order_id}</p>
                    </div>
                    <span className="text-[14px] tabular-nums">{rupiah(t.amount)}</span>
                    <span className={`badge ${STATUS_LABEL[t.status].className}`}>{STATUS_LABEL[t.status].text}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
