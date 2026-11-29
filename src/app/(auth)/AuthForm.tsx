"use client";

import Link from "next/link";
import { useActionState } from "react";
import { SubmitButton } from "@/components/SubmitButton";
import { loginAction, registerAction, type AuthState } from "./actions";

export function AuthForm({ mode, next }: { mode: "login" | "daftar"; next?: string }) {
  const action = mode === "login" ? loginAction : registerAction;
  const [state, formAction] = useActionState<AuthState, FormData>(action, undefined);
  const isRegister = mode === "daftar";

  return (
    <form action={formAction} className="card space-y-4 p-6 sm:p-8">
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
        {isRegister && <p className="mt-1.5 text-[13px] text-muted">Minimal 8 karakter.</p>}
      </div>

      {state?.error && (
        <p role="alert" className="rounded-[10px] bg-red/15 px-4 py-3 text-[15px] text-red">
          {state.error}
        </p>
      )}

      <SubmitButton className="w-full" pendingText={isRegister ? "Membuat akun…" : "Masuk…"}>
        {isRegister ? "Buat akun & dapat 3 kuota" : "Masuk"}
      </SubmitButton>

      <p className="text-center text-[15px] text-label-2">
        {isRegister ? "Sudah punya akun? " : "Belum punya akun? "}
        <Link
          href={`${isRegister ? "/login" : "/daftar"}${next ? `?next=${encodeURIComponent(next)}` : ""}`}
          className="text-blue hover:underline"
        >
          {isRegister ? "Masuk" : "Daftar gratis"}
        </Link>
      </p>
    </form>
  );
}
