import fs from "node:fs";
import type { CSSProperties } from "react";
import Link from "next/link";
import { all, type Tryon } from "@/lib/db";
import { tanggal } from "@/lib/format";
import { requireUser } from "@/lib/session";
import { filePath } from "@/lib/tryon";
import { Empty, FilterLinks } from "@/components/dash";
import { TRYON_STATUS } from "../status";
import { Meta } from "@/components/Meta";

export const metadata = { title: "Riwayat coba pakai — Wearwise" };

const FILTERS = { semua: null, DONE: "DONE", FAILED: "FAILED", PENDING: "PENDING" } as const;
/** Hasil coba pakai jika filenya ada; kalau tidak, foto outfit-nya. */
const thumb = (t: Tryon) =>
  t.status === "DONE" && fs.existsSync(filePath(t.id, "result")) ? `/api/tryon/${t.id}/result` : t.ref_display;

type SP = Promise<{ status?: string }>;

export default async function CobaPakaiSaya({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const user = await requireUser("/profil/coba-pakai");
  const key = (sp.status && sp.status in FILTERS ? sp.status : "semua") as keyof typeof FILTERS;
  const status = FILTERS[key];

  const counts = all<{ status: Tryon["status"]; n: number; cost: number }>(
    "SELECT status, COUNT(*) AS n, SUM(cost) AS cost FROM tryons WHERE user_id = ? GROUP BY status",
    user.id,
  );
  const count = (s: Tryon["status"]) => counts.find((c) => c.status === s)?.n ?? 0;
  const total = counts.reduce((a, c) => a + c.n, 0);
  const rows = status
    ? all<Tryon>("SELECT * FROM tryons WHERE user_id = ? AND status = ? ORDER BY id DESC LIMIT 60", user.id, status)
    : all<Tryon>("SELECT * FROM tryons WHERE user_id = ? ORDER BY id DESC LIMIT 60", user.id);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <FilterLinks
          active={key}
          items={[
            { key: "semua", label: "Semua", href: "/profil/coba-pakai", count: total },
            { key: "DONE", label: "Selesai", href: "/profil/coba-pakai?status=DONE", count: count("DONE") },
            { key: "PENDING", label: "Diproses", href: "/profil/coba-pakai?status=PENDING", count: count("PENDING") },
            { key: "FAILED", label: "Gagal", href: "/profil/coba-pakai?status=FAILED", count: count("FAILED") },
          ]}
        />
        <Link href="/tryon" className="btn btn-primary !h-9">Coba outfit baru</Link>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-[12px] border border-line bg-card">
          <Empty>
            {total === 0 ? (
              <>
                Belum pernah mencoba outfit. Pilih outfit dari <Link href="/cari" className="link">hasil pencarian</Link> atau{" "}
                <Link href="/tryon" className="link">koleksi contoh</Link>
              </>
            ) : (
              "Tidak ada coba pakai dengan status ini"
            )}
          </Empty>
        </div>
      ) : (
        <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
          {rows.map((t, i) => (
            <li key={t.id} className="rise" style={{ "--i": i } as CSSProperties}>
              <Link href={`/tryon/${t.id}`} className="group block">
                <div className="relative">
                  <img
                    src={thumb(t)}
                    alt={t.judul}
                    loading="lazy"
                    className="aspect-[3/4] w-full rounded-[8px] bg-mist object-cover transition-opacity group-hover:opacity-90"
                  />
                  <span className={`badge absolute left-2 top-2 bg-card ${TRYON_STATUS[t.status].text}`}>{TRYON_STATUS[t.status].label}</span>
                </div>
                <p className="mt-2 truncate text-[14px] group-hover:text-soga">{t.judul}</p>
                <Meta className="text-[13px] text-muted" items={[tanggal(t.created_at), `${t.cost} kuota`]} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
