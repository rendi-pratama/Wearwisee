"use client";

import { useActionState } from "react";
import { SubmitButton } from "@/components/SubmitButton";
import { Message } from "@/components/FormBits";
import { changePasswordAction, deleteAccountAction, updateNameAction } from "../actions";

export function NameForm({ name }: { name: string }) {
  const [state, action] = useActionState(updateNameAction, undefined);
  return (
    <form action={action} className="space-y-3">
      <div>
        <label htmlFor="name" className="label">Nama</label>
        <input id="name" name="name" defaultValue={name} required minLength={2} maxLength={60} className="field" autoComplete="name" />
      </div>
      <div className="flex items-center gap-3">
        <SubmitButton variant="secondary">Simpan nama</SubmitButton>
        <Message state={state} />
      </div>
    </form>
  );
}

export function PasswordForm() {
  const [state, action] = useActionState(changePasswordAction, undefined);
  return (
    <form action={action} className="space-y-3" key={state?.ok ? "done" : "edit"}>
      <div>
        <label htmlFor="current" className="label">Password saat ini</label>
        <input id="current" name="current" type="password" required className="field" autoComplete="current-password" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="next" className="label">Password baru</label>
          <input id="next" name="next" type="password" required minLength={8} className="field" autoComplete="new-password" />
        </div>
        <div>
          <label htmlFor="confirm" className="label">Ulangi password baru</label>
          <input id="confirm" name="confirm" type="password" required minLength={8} className="field" autoComplete="new-password" />
        </div>
      </div>
      <p className="text-[13px] text-muted">Minimal 8 karakter</p>
      <div className="flex items-center gap-3">
        <SubmitButton variant="secondary">Ganti password</SubmitButton>
        <Message state={state} />
      </div>
    </form>
  );
}

export function DeleteAccountForm() {
  const [state, action] = useActionState(deleteAccountAction, undefined);
  return (
    <form
      action={action}
      className="space-y-3"
      onSubmit={(e) => {
        if (!window.confirm("Hapus akun beserta semua riwayat? Ini tidak bisa dibatalkan.")) e.preventDefault();
      }}
    >
      <div>
        <label htmlFor="del-password" className="label">Ketik password untuk konfirmasi</label>
        <input id="del-password" name="password" type="password" required className="field" autoComplete="current-password" />
      </div>
      <div className="flex items-center gap-3">
        <SubmitButton variant="danger">Hapus akun</SubmitButton>
        <Message state={state} />
      </div>
    </form>
  );
}
