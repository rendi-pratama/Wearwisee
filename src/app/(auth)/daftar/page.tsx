import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { safePath } from "@/lib/format";
import { AuthForm } from "../AuthForm";

export const metadata = { title: "Daftar — Wearwise" };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const raw = (await searchParams).next;
  const next = raw ? safePath(raw, "/cari") : undefined;
  if (await getCurrentUser()) redirect(next ?? "/cari");

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <p className="eyebrow">Gratis 3 kali pencarian</p>
      <h1 className="mb-6 mt-1 font-display text-[34px] font-bold leading-[41px]">Buat akun Wearwise</h1>
      <AuthForm mode="daftar" next={next} />
    </div>
  );
}
