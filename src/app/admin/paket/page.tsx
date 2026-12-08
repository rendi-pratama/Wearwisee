import { all, type Package } from "@/lib/db";
import { rupiah } from "@/lib/format";
import { SubmitButton } from "@/components/SubmitButton";
import { createPackageAction, deletePackageAction, updatePackageAction } from "../actions";
import { ConfirmButton } from "../forms";
import { Meta } from "@/components/Meta";

export const metadata = { title: "Paket & Harga — Admin Wearwise" };

type Row = Package & { sold: number; revenue: number; used: number };

function Fields({ p }: { p?: Package }) {
  const id = p?.id ?? "baru";
  return (
    <>
      <div className="sm:col-span-2">
        <label htmlFor={`name-${id}`} className="label">Nama paket</label>
        <input id={`name-${id}`} name="name" required minLength={2} defaultValue={p?.name} className="field" />
      </div>
      <div>
        <label htmlFor={`quota-${id}`} className="label">Jumlah kuota</label>
        <input id={`quota-${id}`} name="quota_amount" type="text" inputMode="numeric" required defaultValue={p?.quota_amount} className="field tabular-nums" />
      </div>
      <div>
        <label htmlFor={`price-${id}`} className="label">Harga (Rp)</label>
        <input id={`price-${id}`} name="price" type="text" inputMode="numeric" placeholder="15.000" required defaultValue={p?.price} className="field tabular-nums" />
      </div>
    </>
  );
}

export default async function AdminPackages() {
  const packages = all<Row>(
    `SELECT p.*,
       (SELECT COUNT(*) FROM transactions t WHERE t.package_id = p.id AND t.status = 'PAID') AS sold,
       (SELECT COALESCE(SUM(amount), 0) FROM transactions t WHERE t.package_id = p.id AND t.status = 'PAID') AS revenue,
       (SELECT COUNT(*) FROM transactions t WHERE t.package_id = p.id) AS used
     FROM packages p ORDER BY p.price`,
  );

  return (
    <div className="grid gap-3 lg:grid-cols-2">
      {packages.map((p) => (
        <div key={p.id} className="box p-6">
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-4">
            <p className="text-[15px] font-medium">
              {p.name}
              {p.is_active === 0 && <span className="badge ml-2 bg-mist text-muted">tidak dijual</span>}
            </p>
            <Meta
              className="text-[13px] text-muted tabular-nums"
              items={[`${rupiah(Math.round(p.price / p.quota_amount))} per kuota`, `terjual ${p.sold}×`, `pendapatan ${rupiah(p.revenue)}`]}
            />
          </div>
          <form action={updatePackageAction} className="grid gap-4 sm:grid-cols-2">
            <input type="hidden" name="id" value={p.id} />
            <Fields p={p} />
            <label className="flex items-center gap-3 sm:col-span-2">
              <input type="checkbox" name="is_active" defaultChecked={p.is_active === 1} className="h-5 w-5 accent-[#9a3b1b]" />
              <span className="text-[14px]">Dijual (tampil di halaman beli kuota)</span>
            </label>
            <div className="sm:col-span-2">
              <SubmitButton variant="secondary" pendingText="Menyimpan…">Simpan perubahan</SubmitButton>
            </div>
          </form>
          {p.used === 0 && (
            <form action={deletePackageAction} className="mt-3 border-t border-line pt-3">
              <input type="hidden" name="id" value={p.id} />
              <ConfirmButton variant="danger" confirm={`Hapus paket ${p.name}?`} className="!h-9 !px-3 !text-[13px]">
                Hapus paket
              </ConfirmButton>
            </form>
          )}
        </div>
      ))}

      <form action={createPackageAction} className="box grid content-start gap-4 border-dashed p-6 sm:grid-cols-2">
        <p className="text-[15px] font-medium sm:col-span-2">Tambah paket baru</p>
        <Fields />
        <div className="sm:col-span-2">
          <SubmitButton pendingText="Menambahkan…">Tambah paket</SubmitButton>
        </div>
      </form>
      <p className="text-[13px] text-muted lg:col-span-2">
        Mengubah harga tidak mengubah transaksi lama, karena nama paket, kuota, dan harga disalin ke setiap transaksi saat dibuat.
        Paket yang sudah pernah dibeli tidak bisa dihapus, cukup matikan &ldquo;Dijual&rdquo;.
      </p>
    </div>
  );
}
