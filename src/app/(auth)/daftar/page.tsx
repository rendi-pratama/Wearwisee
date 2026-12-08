import { getSettings } from "@/lib/settings";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { safePath } from "@/lib/format";
import { AuthForm } from "../AuthForm";
import { AuthShell } from "../AuthShell";

export const metadata = { title: "Daftar — Wearwise" };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const raw = (await searchParams).next;
  const next = raw ? safePath(raw, "/cari") : undefined;
  if (await getCurrentUser()) redirect(next ?? "/cari");

  return (
    <AuthShell title="Buat akun Wearwise" intro="Gratis, dan langsung dapat 3 pencarian outfit.">
      <AuthForm freeQuota={getSettings().free_quota} mode="daftar" next={next} />
    </AuthShell>
  );
}
