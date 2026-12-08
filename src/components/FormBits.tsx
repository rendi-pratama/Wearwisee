"use client";

import { useFormStatus } from "react-dom";
import { Icon } from "./Icon";

export type FormMessage = { ok?: string; error?: string } | undefined;

/** Pesan hasil form: merah untuk gagal, hijau untuk berhasil. */
export function Message({ state }: { state: FormMessage }) {
  if (!state) return null;
  if (state.error) return <p role="alert" className="text-[13px] text-sale">{state.error}</p>;
  // Berhasil: centang yang "meletup" sekali agar perubahan terasa (umpan balik yang ditegaskan).
  if (state.ok)
    return (
      <p role="status" className="rise flex items-center gap-1 text-[13px] text-ok">
        <span className="pop" aria-hidden>
          <Icon name="check" size={14} />
        </span>
        {state.ok}
      </p>
    );
  return null;
}

/** Tombol submit kecil yang minta konfirmasi dulu (untuk aksi yang sulit dibatalkan). */
export function ConfirmButton({
  children,
  confirm,
  variant = "secondary",
  className = "",
}: {
  children: React.ReactNode;
  confirm: string;
  variant?: "primary" | "secondary" | "danger";
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      onClick={(e) => {
        if (!window.confirm(confirm)) e.preventDefault();
      }}
      className={`btn btn-${variant} ${className}`}
    >
      {pending ? "Memproses…" : children}
    </button>
  );
}
