"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { SubmitButton } from "@/components/SubmitButton";
import { startTryonAction, type TryonState } from "./actions";

export function TryonForm({ refSrc, judul, cost, quota }: { refSrc: string; judul: string; cost: number; quota: number }) {
  const [state, formAction] = useActionState<TryonState, FormData>(startTryonAction, undefined);
  const [preview, setPreview] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
  const enough = quota >= cost;

  return (
    <form action={formAction} className="box p-6">
      <input type="hidden" name="ref" value={refSrc} />
      <input type="hidden" name="judul" value={judul} />

      <p className="label">Fotomu</p>
      <label
        htmlFor="photo"
        className="flex aspect-[4/5] w-full cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-[8px] border border-dashed border-line bg-mist text-center text-[14px] text-sub transition-colors hover:border-soga/40"
      >
        {preview ? (
          <img src={preview} alt="Pratinjau fotomu" className="h-full w-full object-cover" />
        ) : (
          <>
            <Icon name="image" size={28} className="text-muted" />
            <span className="font-medium text-ink">Pilih foto</span>
            <span className="max-w-[220px] text-[13px] text-muted">JPG atau PNG, maks. 10 MB</span>
          </>
        )}
      </label>
      <input
        ref={fileRef}
        id="photo"
        name="photo"
        type="file"
        accept="image/jpeg,image/png"
        required
        className="sr-only"
        onChange={(e) => {
          const f = e.target.files?.[0];
          setPreview(f ? URL.createObjectURL(f) : null);
        }}
      />
      {preview && (
        <button
          type="button"
          className="mt-2 text-[13px] text-muted hover:text-ink"
          onClick={() => { setPreview(null); if (fileRef.current) fileRef.current.value = ""; }}
        >
          Ganti foto
        </button>
      )}

      <ul className="mt-4 space-y-1.5 text-[13px] text-sub">
        {["Satu orang saja, berdiri menghadap depan", "Wajah dan bahu terlihat jelas, tidak tertutup", "Lebih bagus seluruh badan, latar polos"].map((t) => (
          <li key={t} className="flex gap-2">
            <Icon name="check" size={14} className="mt-[3px] shrink-0 text-muted" />
            {t}
          </li>
        ))}
      </ul>

      <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-[8px] bg-mist p-3 text-[13px] leading-5 text-sub">
        <input type="checkbox" name="consent" required className="mt-0.5 h-4 w-4 shrink-0 accent-[#9a3b1b]" />
        <span>
          Ini foto saya sendiri. Saya setuju foto ini diproses oleh layanan try-on pihak ketiga (Perfect Corp) dan dihapus dari
          Wearwise setelah 24 jam.
        </span>
      </label>

      {state?.error && (
        <p role="alert" className="mt-4 rounded-[8px] border border-sale/30 bg-sale/5 px-4 py-3 text-[14px] text-sale">
          {state.error}
        </p>
      )}

      <SubmitButton className="mt-5 w-full" pendingText="Mengirim foto…">
        Coba pakai · {cost} kuota
      </SubmitButton>
      <p className="mt-2 text-center text-[13px] text-muted">
        Sisa kuotamu {quota}
        {!enough && " · kuota tidak cukup"}
      </p>
    </form>
  );
}
