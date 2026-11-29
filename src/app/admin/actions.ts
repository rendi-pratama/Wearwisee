"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { run } from "@/lib/db";
import { requireAdmin } from "@/lib/session";

/* Setiap aksi admin memanggil requireAdmin() sendiri: Server Action bisa dipanggil langsung, tidak hanya dari halaman admin. */

const QuotaSchema = z.object({
  userId: z.coerce.number().int().positive(),
  quota: z.coerce.number().int().min(0).max(100000),
});

export async function setQuotaAction(formData: FormData) {
  await requireAdmin();
  const data = QuotaSchema.parse(Object.fromEntries(formData));
  run("UPDATE users SET quota = ? WHERE id = ?", data.quota, data.userId);
  revalidatePath("/admin", "layout");
}

const PackageSchema = z.object({
  name: z.string().trim().min(2).max(40),
  quota_amount: z.coerce.number().int().min(1).max(10000),
  price: z.coerce.number().int().min(1000).max(10_000_000),
  is_active: z.literal("on").optional(),
});

export async function updatePackageAction(formData: FormData) {
  await requireAdmin();
  const id = z.coerce.number().int().positive().parse(formData.get("id"));
  const data = PackageSchema.parse(Object.fromEntries(formData));
  run(
    "UPDATE packages SET name = ?, quota_amount = ?, price = ?, is_active = ? WHERE id = ?",
    data.name,
    data.quota_amount,
    data.price,
    data.is_active ? 1 : 0,
    id,
  );
  revalidatePath("/", "layout");
}

export async function createPackageAction(formData: FormData) {
  await requireAdmin();
  const data = PackageSchema.parse({ ...Object.fromEntries(formData), is_active: "on" });
  run("INSERT INTO packages (name, quota_amount, price) VALUES (?, ?, ?)", data.name, data.quota_amount, data.price);
  revalidatePath("/", "layout");
}
