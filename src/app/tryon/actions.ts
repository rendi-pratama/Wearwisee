"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/session";
import { createTryon, TryonError } from "@/lib/tryon";
import { originalUrl } from "@/lib/photos";

export type TryonState = { error?: string } | undefined;

const ALLOWED = ["image/jpeg", "image/png"] as const;
const MAX_BYTES = 10 * 1024 * 1024;

export async function startTryonAction(_prev: TryonState, formData: FormData): Promise<TryonState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Sesi berakhir. Silakan masuk lagi." };

  if (formData.get("consent") !== "on") {
    return { error: "Centang persetujuan penggunaan foto terlebih dahulu." };
  }

  const display = String(formData.get("ref") ?? "");
  const url = originalUrl(display);
  // Hanya foto Pexels yang boleh dikirim ke layanan try-on.
  if (!url.startsWith("https://images.pexels.com/photos/")) {
    return { error: "Outfit tidak valid. Pilih outfit dari daftar." };
  }
  const judul = String(formData.get("judul") ?? "Outfit pilihan").slice(0, 80);

  const file = formData.get("photo");
  if (!(file instanceof File) || file.size === 0) return { error: "Unggah fotomu dulu." };
  if (!ALLOWED.includes(file.type as (typeof ALLOWED)[number])) return { error: "Foto harus JPG atau PNG." };
  if (file.size > MAX_BYTES) return { error: "Ukuran foto maksimal 10 MB." };

  let id: number;
  try {
    const t = await createTryon(
      user,
      { buffer: Buffer.from(await file.arrayBuffer()), type: file.type as (typeof ALLOWED)[number] },
      { url, display, judul },
    );
    id = t.id;
  } catch (err) {
    if (err instanceof TryonError) return { error: err.message };
    console.error("[tryon] action:", err);
    return { error: "Terjadi kesalahan. Silakan coba lagi." };
  }
  revalidatePath("/", "layout");
  redirect(`/tryon/${id}`);
}
