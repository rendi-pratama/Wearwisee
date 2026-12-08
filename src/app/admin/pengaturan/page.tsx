import { one } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { paymentMode } from "@/lib/payment";
import { tryonMode } from "@/lib/tryon";
import { SettingsForm } from "../forms";
import { SectionHead } from "@/components/dash";

export const metadata = { title: "Pengaturan — Admin Wearwise" };

export default async function AdminSettings() {
  const settings = getSettings();
  const counts = one<{ users: number; searches: number; tryons: number; tx: number }>(`
    SELECT (SELECT COUNT(*) FROM users) AS users, (SELECT COUNT(*) FROM searches) AS searches,
           (SELECT COUNT(*) FROM tryons) AS tryons, (SELECT COUNT(*) FROM transactions) AS tx`)!;

  // Status integrasi dibaca dari .env. Nilai key tidak pernah ditampilkan, hanya terisi atau tidak.
  const has = (k: string) => Boolean(process.env[k]);
  const ai = process.env.AI_MODE === "claude";
  const tryon = tryonMode() === "perfectcorp";
  const pay = paymentMode() === "midtrans";
  const photo = has("PEXELS_API_KEY") ? "Pexels API" : has("UNSPLASH_ACCESS_KEY") ? "Unsplash API" : "Koleksi bawaan";
  const systems = [
    { name: "Rekomendasi outfit", value: ai ? "Claude (AI sungguhan)" : "Mode contoh", ok: ai, key: ai ? has("ANTHROPIC_API_KEY") : true, env: "AI_MODE" },
    { name: "Foto inspirasi", value: photo, ok: photo !== "Koleksi bawaan", key: true, env: "UNSPLASH_ACCESS_KEY" },
    { name: "Coba pakai", value: tryon ? "Perfect Corp" : "Mode contoh", ok: tryon, key: tryon ? has("PERFECTCORP_API_KEY") : true, env: "TRYON_MODE" },
    { name: "Pembayaran", value: pay ? "Midtrans Sandbox" : "Simulasi", ok: pay, key: pay ? has("MIDTRANS_SERVER_KEY") : true, env: "PAYMENT_MODE" },
  ];

  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_380px]">
      <section>
        <SectionHead title="Pengaturan layanan" hint="Berlaku langsung, tanpa restart" />
        <div className="mt-6">
          <SettingsForm settings={settings} />
        </div>
      </section>

      <aside className="space-y-10">
        <section>
          <SectionHead title="Status sistem" hint="Diatur di file .env" />
          <ul className="divide-y divide-line">
            {systems.map((s) => (
              <li key={s.name} className="flex items-start gap-3 py-3 text-[14px]">
                <span className={`mt-[7px] h-2 w-2 shrink-0 rounded-full ${!s.key ? "bg-sale" : s.ok ? "bg-ok" : "bg-[#cfc6b8]"}`} aria-hidden />
                <div className="min-w-0 flex-1">
                  <p>{s.name}</p>
                  <p className="text-[13px] text-muted">
                    {s.value}
                    {!s.key && " · API key belum diisi"}
                  </p>
                </div>
                <code className="text-[12px] text-muted">{s.env}</code>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <SectionHead title="Isi database" />
          <dl className="grid grid-cols-2 gap-y-4 pt-4 text-[14px]">
            {[
              ["Akun", counts.users],
              ["Pencarian", counts.searches],
              ["Coba pakai", counts.tryons],
              ["Transaksi", counts.tx],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="text-[13px] text-muted">{k}</dt>
                <dd className="font-display text-[20px] tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
        </section>
      </aside>
    </div>
  );
}
