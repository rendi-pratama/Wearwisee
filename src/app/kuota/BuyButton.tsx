"use client";

import { useActionState } from "react";
import { SubmitButton } from "@/components/SubmitButton";
import { buyAction, type BuyState } from "./actions";

export function BuyButton({ packageId, highlight }: { packageId: number; highlight?: boolean }) {
  const [state, formAction] = useActionState<BuyState, FormData>(buyAction, undefined);
  return (
    <form action={formAction} className="mt-6">
      <input type="hidden" name="packageId" value={packageId} />
      <SubmitButton
        className={`w-full ${highlight ? "!bg-white !text-black hover:!bg-white/90" : ""}`}
        pendingText="Menyiapkan pembayaran…"
      >
        Beli paket ini
      </SubmitButton>
      {state?.error && <p role="alert" className="mt-3 text-[13px] text-red">{state.error}</p>}
    </form>
  );
}
