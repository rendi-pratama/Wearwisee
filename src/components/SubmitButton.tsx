"use client";

import { useFormStatus } from "react-dom";

type Props = {
  children: React.ReactNode;
  pendingText?: string;
  variant?: "primary" | "secondary" | "danger";
  className?: string;
  name?: string;
  value?: string;
};

/** Tombol submit yang otomatis nonaktif saat form sedang diproses (mencegah klik ganda). */
export function SubmitButton({ children, pendingText, variant = "primary", className = "", name, value }: Props) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      name={name}
      value={value}
      className={`btn btn-${variant} ${className}`}
    >
      {pending ? (
        <>
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent" aria-hidden />
          {pendingText ?? "Memproses…"}
        </>
      ) : (
        children
      )}
    </button>
  );
}
