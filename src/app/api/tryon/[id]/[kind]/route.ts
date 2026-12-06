import fs from "node:fs";
import { one, type Tryon } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { filePath } from "@/lib/tryon";

/** Sajikan foto try-on secara privat: hanya pemilik (atau admin) yang boleh melihat. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string; kind: string }> }) {
  const { id, kind } = await params;
  if (kind !== "src" && kind !== "result") return new Response("Not found", { status: 404 });

  const user = await getCurrentUser();
  if (!user) return new Response("Unauthorized", { status: 401 });
  const t = one<Tryon>("SELECT * FROM tryons WHERE id = ?", Number(id));
  if (!t || (t.user_id !== user.id && user.role !== "ADMIN")) return new Response("Not found", { status: 404 });

  const file = filePath(t.id, kind);
  if (!fs.existsSync(file)) return new Response("Not found", { status: 404 });
  const buf = fs.readFileSync(file);
  // File disimpan sebagai .jpg; deteksi PNG dari tanda tangan byte-nya.
  const isPng = buf[0] === 0x89 && buf[1] === 0x50;

  const headers: Record<string, string> = {
    "Content-Type": isPng ? "image/png" : "image/jpeg",
    "Cache-Control": "private, no-store",
  };
  if (new URL(req.url).searchParams.get("download")) {
    headers["Content-Disposition"] = `attachment; filename="wearwise-tryon-${t.id}.${isPng ? "png" : "jpg"}"`;
  }
  return new Response(new Uint8Array(buf), { headers });
}
