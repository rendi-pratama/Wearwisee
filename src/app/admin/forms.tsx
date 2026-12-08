"use client";

import { useActionState, useState } from "react";
import { SubmitButton } from "@/components/SubmitButton";
import { ConfirmButton, Message } from "@/components/FormBits";
import {
  adjustQuotaAction,
  deleteUserAction,
  resetPasswordAction,
  saveSettingsAction,
  type ActionState,
} from "./actions";
import type { Settings } from "@/lib/settings";

export { ConfirmButton };

const MODES = [
  { value: "tambah", label: "Tambah" },
  { value: "kurangi", label: "Kurangi" },
  { value: "setel", label: "Setel ke" },
] as const;

export function QuotaForm({ userId }: { userId: number }) {
  const [state, action] = useActionState(adjustQuotaAction, undefined);
  const [mode, setMode] = useState<(typeof MODES)[number]["value"]>("tambah");
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="userId" value={userId} />
      <input type="hidden" name="mode" value={mode} />
      <div className="inline-flex rounded-[8px] border border-line bg-card p-1" role="radiogroup" aria-label="Jenis perubahan">
        {MODES.map((m) => (
          <button
            key={m.value}
            type="button"
            role="radio"
            aria-checked={mode === m.value}
            onClick={() => setMode(m.value)}
            className={`h-8 rounded-[6px] px-3 text-[13px] transition-colors ${
              mode === m.value ? "bg-mist font-medium text-ink" : "text-muted hover:text-ink"
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>
      <div className="flex gap-2">
        <label htmlFor="amount" className="sr-only">Jumlah kuota</label>
        <input id="amount" name="amount" type="number" min={0} max={100000} required defaultValue={5} className="field !w-28 tabular-nums" />
        <label htmlFor="note" className="sr-only">Catatan</label>
        <input id="note" name="note" maxLength={120} placeholder="Catatan, mis. bonus lomba" className="field" />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <SubmitButton variant="secondary" pendingText="Menyimpan…">Simpan kuota</SubmitButton>
        <Message state={state} />
      </div>
    </form>
  );
}

export function ResetPasswordForm({ userId }: { userId: number }) {
  const [state, action] = useActionState(resetPasswordAction, undefined);
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="userId" value={userId} />
      <p className="text-[14px] text-sub">Buat password sementara bila pengguna lupa password. Password lama langsung tidak berlaku</p>
      {state?.password ? (
        <div className="rounded-[8px] border border-line bg-mist p-3">
          <p className="text-[13px] text-muted">Password baru, hanya tampil sekali</p>
          <p className="mt-1 select-all font-mono text-[18px] tracking-wide text-ink">{state.password}</p>
        </div>
      ) : (
        <SubmitButton variant="secondary" pendingText="Membuat…">Buat password baru</SubmitButton>
      )}
      <Message state={state?.password ? undefined : state} />
    </form>
  );
}

export function DeleteUserForm({ userId, email }: { userId: number; email: string }) {
  const [state, action] = useActionState(deleteUserAction, undefined);
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="userId" value={userId} />
      <p className="text-[14px] text-sub">
        Semua pencarian, transaksi, dan hasil coba pakai milik pengguna ini ikut terhapus dan tidak bisa dikembalikan
      </p>
      <label htmlFor="confirm" className="label">Ketik <span className="font-mono">{email}</span> untuk konfirmasi</label>
      <input id="confirm" name="confirm" autoComplete="off" className="field" />
      <div className="flex flex-wrap items-center gap-3">
        <SubmitButton variant="danger" pendingText="Menghapus…">Hapus akun</SubmitButton>
        <Message state={state} />
      </div>
    </form>
  );
}

export function SettingsForm({ settings }: { settings: Settings }) {
  const [state, action] = useActionState(saveSettingsAction, undefined);
  const [text, setText] = useState(settings.announcement);
  return (
    <form action={action} className="space-y-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="free_quota" className="label">Kuota gratis pengguna baru</label>
          <input id="free_quota" name="free_quota" type="number" min={0} max={100} required defaultValue={settings.free_quota} className="field tabular-nums" />
          <p className="mt-2 text-[13px] text-muted">Berlaku untuk pendaftaran berikutnya</p>
        </div>
        <div>
          <label htmlFor="tryon_cost" className="label">Biaya coba pakai (kuota)</label>
          <input id="tryon_cost" name="tryon_cost" type="number" min={1} max={50} required defaultValue={settings.tryon_cost} className="field tabular-nums" />
          <p className="mt-2 text-[13px] text-muted">Pencarian outfit tetap 1 kuota</p>
        </div>
      </div>
      <div>
        <div className="flex items-baseline justify-between">
          <label htmlFor="announcement" className="label">Pengumuman di bawah navigasi</label>
          <span className="text-[12px] tabular-nums text-muted">{text.length}/160</span>
        </div>
        <textarea
          id="announcement"
          name="announcement"
          rows={2}
          maxLength={160}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Contoh: Promo wisuda, Paket Gaya diskon sampai 31 Desember"
          className="field resize-none"
        />
        <p className="mt-2 text-[13px] text-muted">Kosongkan untuk menyembunyikan pengumuman</p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <SubmitButton pendingText="Menyimpan…">Simpan pengaturan</SubmitButton>
        <Message state={state} />
      </div>
    </form>
  );
}
