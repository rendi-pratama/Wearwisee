"use client";

import Link from "next/link";
import { useActionState } from "react";
import { SubmitButton } from "@/components/SubmitButton";
import { Icon } from "@/components/Icon";
import { loginAction, registerAction, type AuthState } from "./actions";

export function AuthForm({ mode, next, freeQuota = 3 }: { mode: "login" | "daftar"; next?: string; freeQuota?: number }) {
  const action = mode === "login" ? loginAction : registerAction;
  const [state, formAction] = useActionState<AuthState, FormData>(action, undefined);
  const isRegister = mode === "daftar";

  return (
    <div>
      {/* Tab Masuk / Daftar seperti di toko online */}
      <div className="grid grid-cols-2 border-b border-line text-center text-[13px] font-medium">
        {(["login", "daftar"] as const).map((m) => (
          <Link
            key={m}
            href={`/${m}${next ? `?next=${encodeURIComponent(next)}` : ""}`}
            aria-current={m === mode ? "page" : undefined}
            className={`-mb-px border-b-2 py-3 ${m === mode ? "border-ink text-ink" : "border-transparent text-muted hover:text-ink"}`}
          >
            {m === "login" ? "Masuk" : "Daftar"}
          </Link>
        ))}
      </div>

      <form action={formAction} className="space-y-5 pt-6">
        {next && <input type="hidden" name="next" value={next} />}

        {isRegister && (
          <div>
            <label htmlFor="name" className="label">Nama</label>
            <input id="name" name="name" required minLength={2} defaultValue={state?.name} className="field" autoComplete="name" />
          </div>
        )}
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input id="email" name="email" type="email" required defaultValue={state?.email} className="field" autoComplete="email" />
        </div>
        <div>
          <label htmlFor="password" className="label">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={isRegister ? 8 : undefined}
            className="field"
            autoComplete={isRegister ? "new-password" : "current-password"}
          />
          {isRegister && <p className="mt-1.5 text-[13px] text-muted">Minimal 8 karakter</p>}
        </div>

        {state?.error && (
          <p role="alert" className="border border-sale/30 bg-sale/5 px-4 py-3 text-[14px] text-sale">
            {state.error}
          </p>
        )}

        <SubmitButton className="w-full" pendingText={isRegister ? "Membuat akun…" : "Masuk…"}>
          {isRegister ? "Buat akun" : "Masuk"}
        </SubmitButton>

        {isRegister && (
          <ul className="space-y-2 border-t border-line pt-5 text-[14px] text-sub">
            {[`${freeQuota} pencarian outfit gratis`, "Riwayat rekomendasi tersimpan di profil", "Beli kuota tambahan kapan saja"].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <Icon name="check" size={16} className="text-ok" />
                {t}
              </li>
            ))}
          </ul>
        )}
      </form>
    </div>
  );
}
