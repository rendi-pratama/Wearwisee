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
    <button type="submit" disabled={pending} name={name} value={value} className={`btn btn-${variant} ${className}`}>
      {pending ? (pendingText ?? "Memproses…") : children}
    </button>
  );
}
