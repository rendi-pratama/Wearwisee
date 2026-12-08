import type { Tryon } from "@/lib/db";

export const TRYON_STATUS: Record<Tryon["status"], { label: string; text: string; badge: string }> = {
  DONE: { label: "Selesai", text: "text-ok", badge: "bg-ok/10 text-ok" },
  FAILED: { label: "Gagal", text: "text-sale", badge: "bg-sale/10 text-sale" },
  PENDING: { label: "Diproses", text: "text-warn", badge: "bg-warn/10 text-warn" },
};
