import fs from "node:fs";
import Link from "next/link";
import { all, one, type Search, type Transaction, type Tryon } from "@/lib/db";
import { rupiah, STATUS_LABEL, tanggal } from "@/lib/format";
import { detectActivity } from "@/lib/options";
import { requireUser } from "@/lib/session";
import { filePath, tryonCost } from "@/lib/tryon";
import { Icon } from "@/components/Icon";
import { Meta } from "@/components/Meta";
import { RankList, SectionHead } from "@/components/dash";
import { TRYON_STATUS } from "./status";

export const metadata = { title: "Akun saya — Wearwise" };

/** Hasil coba pakai jika filenya ada; kalau tidak, foto outfit-nya. */
const thumb = (t: Tryon) =>
  t.status === "DONE" && fs.existsSync(filePath(t.id, "result")) ? `/api/tryon/${t.id}/result` : t.ref_display;

function topCounts(values: (string | null | undefined)[], limit = 4) {
  const m = new Map<string, number>();
  for (const v of values) if (v) m.set(v, (m.get(v) ?? 0) + 1);
  return [...m.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([label, value]) => ({ label, value }));
}

const QUICK = "!px-2 !text-[14px] sm:!px-5 sm:!text-[15px]";

export default async function ProfilPage() {
  const user = await requireUser("/profil");
  const s = one<{ searches: number; searchesMonth: number; tryons: number; tryonsDone: number; spent: number; paid: number }>(
    `SELECT (SELECT COUNT(*) FROM searches WHERE user_id = ?1) AS searches,
            (SELECT COUNT(*) FROM searches WHERE user_id = ?1 AND created_at >= datetime('now', 'start of month')) AS searchesMonth,
            (SELECT COUNT(*) FROM tryons WHERE user_id = ?1) AS tryons,
            (SELECT COUNT(*) FROM tryons WHERE user_id = ?1 AND status = 'DONE') AS tryonsDone,
            (SELECT COALESCE(SUM(amount), 0) FROM transactions WHERE user_id = ?1 AND status = 'PAID') AS spent,
            (SELECT COUNT(*) FROM transactions WHERE user_id = ?1 AND status = 'PAID') AS paid`,
    user.id,
  )!;
  const pending = all<Transaction>(
    "SELECT * FROM transactions WHERE user_id = ? AND status = 'PENDING' ORDER BY id DESC LIMIT 3",
    user.id,
  );
  const searches = all<Search>("SELECT * FROM searches WHERE user_id = ? ORDER BY id DESC LIMIT 5", user.id);
  const tryons = all<Tryon>("SELECT * FROM tryons WHERE user_id = ? ORDER BY id DESC LIMIT 4", user.id);
  const txs = all<Transaction>("SELECT * FROM transactions WHERE user_id = ? ORDER BY id DESC LIMIT 3", user.id);
  const taste = all<{ activity: string | null; style: string | null; query_text: string }>(
    "SELECT activity, style, query_text FROM searches WHERE user_id = ? ORDER BY id DESC LIMIT 200",
    user.id,
  );
  const acara = topCounts(taste.map((t) => t.activity ?? detectActivity(t.query_text)));
  const gaya = topCounts(taste.map((t) => t.style));
  const cost = tryonCost();
  const empty = user.quota === 0;

  const stats = [
    {
      label: "Sisa kuota",
      value: user.quota.toLocaleString("id-ID"),
      note: empty ? "Kuota habis" : `Setara ${Math.floor(user.quota / cost).toLocaleString("id-ID")} coba pakai`,
      warn: empty,
    },
    { label: "Pencarian", value: s.searches.toLocaleString("id-ID"), note: `${s.searchesMonth} bulan ini` },
    { label: "Coba pakai", value: s.tryons.toLocaleString("id-ID"), note: `${s.tryonsDone} berhasil` },
    { label: "Total belanja", value: rupiah(s.spent), note: `${s.paid} pembelian lunas` },
  ];

  return (
    <div className="space-y-8 sm:space-y-10">
      {pending.length > 0 && (
        <div className="rounded-[12px] border border-warn/40 px-5 py-4">
          <p className="text-[14px] font-medium">Pembayaran belum selesai</p>
          <ul className="mt-2 space-y-2">
            {pending.map((t) => (
              <li key={t.id} className="flex flex-wrap items-center justify-between gap-3 text-[14px]">
                <span className="text-sub">
                  {t.package_name}, {t.quota_amount} kuota, <span className="tabular-nums">{rupiah(t.amount)}</span>
                </span>
                <Link href={`/bayar/status/${t.order_id}`} className="link">Lanjutkan pembayaran</Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      <dl className="grid grid-cols-2 overflow-hidden rounded-[12px] border border-line bg-card lg:grid-cols-4">
        {stats.map((st, i) => (
          <div
            key={st.label}
            className={`flex flex-col gap-0.5 p-4 sm:gap-1 sm:p-5 ${i % 2 === 1 ? "border-l border-line" : ""} ${i >= 2 ? "border-t border-line lg:border-t-0" : ""} ${i === 2 ? "lg:border-l" : ""}`}
          >
            <dt className="text-[13px] text-sub">{st.label}</dt>
            <dd className={`font-display text-[24px] sm:text-[28px] font-medium leading-tight tabular-nums ${st.warn ? "text-sale" : ""}`}>{st.value}</dd>
            <dd className={`text-[13px] ${st.warn ? "text-sale" : "text-muted"}`}>{st.note}</dd>
          </div>
        ))}
      </dl>

      {/* Di ponsel tiga tombol berjajar sama lebar, tanpa ikon, agar tidak turun ke baris kedua. */}
      <div className="grid grid-cols-3 gap-2 sm:flex">
        <Link href="/cari" className={`btn btn-primary ${QUICK}`}>
          <Icon name="search" size={16} className="hidden sm:block" />
          Cari outfit
        </Link>
        <Link href="/tryon" className={`btn btn-secondary ${QUICK}`}>Coba pakai</Link>
        <Link href="/kuota" className={`btn ${empty ? "btn-primary" : "btn-secondary"} ${QUICK}`}>
          <Icon name="ticket" size={16} className="hidden sm:block" />
          Beli kuota
        </Link>
      </div>

      <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
        <div className="space-y-10">
          <section>
            <SectionHead title="Pencarian terakhir" href={s.searches > 0 ? "/profil/pencarian" : undefined} />
            {searches.length === 0 ? (
              <p className="py-6 text-[14px] text-muted">
                Belum ada pencarian. <Link href="/cari" className="link">Cari outfit pertamamu</Link>
              </p>
            ) : (
              <ul className="divide-y divide-line">
                {searches.map((x) => (
                  <li key={x.id}>
                    <Link href={`/riwayat/${x.id}`} className="group flex items-center gap-4 py-3">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[15px] group-hover:text-soga">{x.query_text}</p>
                        <Meta className="mt-1 text-[13px] text-muted" items={[tanggal(x.created_at), x.activity, x.had_image ? "dengan foto" : null]} />
                      </div>
                      <Icon name="chevronRight" size={16} className="text-muted" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <SectionHead title="Coba pakai terakhir" href={s.tryons > 0 ? "/profil/coba-pakai" : undefined} />
            {tryons.length === 0 ? (
              <p className="py-6 text-[14px] text-muted">
                Belum pernah mencoba outfit. <Link href="/tryon" className="link">Coba sekarang</Link>
              </p>
            ) : (
              <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                {tryons.map((t) => (
                  <li key={t.id}>
                    <Link href={`/tryon/${t.id}`} className="group block">
                      <div className="relative">
                        <img src={thumb(t)} alt="" loading="lazy" className="aspect-[3/4] w-full rounded-[8px] bg-mist object-cover transition-opacity group-hover:opacity-90" />
                        <span className={`badge absolute left-2 top-2 bg-card ${TRYON_STATUS[t.status].text}`}>{TRYON_STATUS[t.status].label}</span>
                      </div>
                      <p className="mt-2 truncate text-[14px] group-hover:text-soga">{t.judul}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="space-y-10">
          <section>
            <SectionHead title="Acara yang sering kamu cari" />
            <RankList rows={acara} empty="Muncul setelah kamu mencari beberapa kali" />
          </section>
          {gaya.length > 0 && (
            <section>
              <SectionHead title="Gaya favorit" />
              <RankList rows={gaya} empty="" />
            </section>
          )}
          <section>
            <SectionHead title="Pembelian terakhir" href={txs.length > 0 ? "/profil/pembelian" : undefined} />
            {txs.length === 0 ? (
              <p className="py-6 text-[14px] text-muted">Belum ada pembelian</p>
            ) : (
              <ul className="divide-y divide-line">
                {txs.map((t) => (
                  <li key={t.id} className="flex items-center justify-between gap-3 py-3 text-[14px]">
                    <div className="min-w-0">
                      <p className="truncate">{t.package_name}</p>
                      <p className="text-[13px] tabular-nums text-muted">{rupiah(t.amount)}</p>
                    </div>
                    <span className={`badge ${STATUS_LABEL[t.status].className}`}>{STATUS_LABEL[t.status].text}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
