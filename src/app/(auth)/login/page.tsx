import { getSettings } from "@/lib/settings";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { safePath } from "@/lib/format";
import { AuthForm } from "../AuthForm";
import { AuthShell } from "../AuthShell";

export const metadata = { title: "Masuk — Wearwise" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const raw = (await searchParams).next;
  const next = raw ? safePath(raw, "/cari") : undefined;
  if (await getCurrentUser()) redirect(next ?? "/cari");

  return (
    <AuthShell title="Selamat datang kembali" intro="Masuk untuk melanjutkan pencarian outfitmu.">
      <AuthForm freeQuota={getSettings().free_quota} mode="login" next={next} />
    </AuthShell>
  );
}
