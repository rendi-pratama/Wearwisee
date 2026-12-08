import { requireUser } from "@/lib/session";
import { tanggal } from "@/lib/format";
import { SectionHead } from "@/components/dash";
import { DeleteAccountForm, NameForm, PasswordForm } from "./forms";

export const metadata = { title: "Pengaturan akun — Wearwise" };

export default async function AkunPage() {
  const user = await requireUser("/profil/akun");
  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
      <div className="space-y-10">
        <section>
          <SectionHead title="Profil" />
          <div className="mt-4 max-w-md">
            <NameForm name={user.name} />
          </div>
        </section>

        <section>
          <SectionHead title="Password" />
          <div className="mt-4 max-w-md">
            <PasswordForm />
          </div>
        </section>

        {user.role !== "ADMIN" && (
          <section>
            <div className="border-b border-sale/30 pb-3">
              <h2 className="text-[15px] font-medium text-sale">Hapus akun</h2>
            </div>
            <p className="mt-4 max-w-md text-[14px] leading-6 text-sub">
              Semua riwayat pencarian, coba pakai, dan pembelian ikut terhapus. Sisa kuota ({user.quota}) hilang dan tidak bisa dikembalikan.
            </p>
            <div className="mt-4 max-w-md">
              <DeleteAccountForm />
            </div>
          </section>
        )}
      </div>

      <aside>
        <SectionHead title="Info akun" />
        <dl className="divide-y divide-line text-[14px]">
          {[
            ["Email", user.email],
            ["Jenis akun", user.role === "ADMIN" ? "Admin" : "Pengguna"],
            ["Bergabung", tanggal(user.created_at)],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 py-3">
              <dt className="text-sub">{k}</dt>
              <dd className="truncate text-right">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-[13px] text-muted">Email tidak bisa diubah. Hubungi admin jika perlu</p>
      </aside>
    </div>
  );
}
