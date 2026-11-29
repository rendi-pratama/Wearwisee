import { all, type Package } from "@/lib/db";
import { SubmitButton } from "@/components/SubmitButton";
import { createPackageAction, updatePackageAction } from "../actions";

export const metadata = { title: "Paket & Harga — Admin Wearwise" };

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
        <input id={`quota-${id}`} name="quota_amount" type="number" min={1} required defaultValue={p?.quota_amount} className="field tabular-nums" />
      </div>
      <div>
        <label htmlFor={`price-${id}`} className="label">Harga (Rp)</label>
        <input id={`price-${id}`} name="price" type="number" min={1000} step={500} required defaultValue={p?.price} className="field tabular-nums" />
      </div>
    </>
  );
}

export default async function AdminPackages() {
  const packages = all<Package>("SELECT * FROM packages ORDER BY price");

  return (
    <div className="grid gap-3 lg:grid-cols-2">
      {packages.map((p) => (
        <form key={p.id} action={updatePackageAction} className="box grid gap-4 p-6 sm:grid-cols-2">
          <input type="hidden" name="id" value={p.id} />
          <Fields p={p} />
          <label className="flex items-center gap-3 sm:col-span-2">
            <input type="checkbox" name="is_active" defaultChecked={p.is_active === 1} className="h-5 w-5 accent-[#9a3b1b]" />
            <span>Dijual (tampil di halaman beli kuota)</span>
          </label>
          <div className="sm:col-span-2">
            <SubmitButton variant="secondary" pendingText="Menyimpan…">Simpan perubahan</SubmitButton>
          </div>
        </form>
      ))}

      <form action={createPackageAction} className="box grid gap-4 border border-dashed border-line p-6 sm:grid-cols-2">
        <p className="text-[15px] font-medium sm:col-span-2">Tambah paket baru</p>
        <Fields />
        <div className="sm:col-span-2">
          <SubmitButton pendingText="Menambahkan…">Tambah paket</SubmitButton>
        </div>
      </form>
      <p className="text-[13px] text-muted lg:col-span-2">
        Mengubah harga tidak mengubah transaksi lama, karena nama paket, kuota, dan harga disalin ke setiap transaksi saat dibuat.
      </p>
    </div>
  );
}
