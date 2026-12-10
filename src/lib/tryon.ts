import fs from "node:fs";
import path from "node:path";
import { one, run, transaction, type Tryon, type User } from "./db";
import { getSettings } from "./settings";

/*
 * Virtual Try-ON.
 * - TRYON_MODE=contoh      : tanpa API (demo offline). Hasil = foto outfit, diberi label jelas.
 * - TRYON_MODE=perfectcorp : Perfect Corp / YouCam API "AI Clothes" (task cloth-v4).
 *
 * Foto pengguna disimpan PRIVAT di data/tryon (bukan folder public) dan dihapus otomatis setelah 24 jam.
 * Dokumentasi API: https://docs.perfectcorp.com/reference/ai_clothes
 */

export type TryonMode = "contoh" | "perfectcorp";
const API = "https://yce-api-01.makeupar.com/s2s/v2.0";
const DIR = path.join(process.cwd(), "data", "tryon");
const SOURCE_TTL_MS = 24 * 60 * 60 * 1000;

export function tryonMode(): TryonMode {
  return process.env.TRYON_MODE === "perfectcorp" ? "perfectcorp" : "contoh";
}

/** Biaya 1 Try-ON dalam kuota (Try-ON lebih mahal dari pencarian biasa). */
export function tryonCost(): number {
  // Diatur admin di Pengaturan; bawaan dari TRYON_COST di .env (atau 3).
  return getSettings().tryon_cost;
}

/** Error dengan pesan yang aman ditampilkan ke pengguna. */
export class TryonError extends Error {}

export function filePath(id: number, kind: "src" | "result"): string {
  return path.join(DIR, `${id}-${kind}.jpg`);
}

/** Hapus foto asli pengguna yang sudah lebih dari 24 jam. */
export function purgeOldSources(): void {
  if (!fs.existsSync(DIR)) return;
  const now = Date.now();
  for (const f of fs.readdirSync(DIR)) {
    if (!f.endsWith("-src.jpg")) continue;
    const full = path.join(DIR, f);
    if (now - fs.statSync(full).mtimeMs > SOURCE_TTL_MS) fs.rmSync(full, { force: true });
  }
}

function apiKey(): string {
  const key = process.env.PERFECTCORP_API_KEY;
  if (!key) throw new TryonError("PERFECTCORP_API_KEY belum diisi di .env. Isi dulu, atau pakai TRYON_MODE=contoh.");
  return key;
}

async function api<T>(method: "GET" | "POST", p: string, body?: unknown): Promise<T> {
  const res = await fetch(API + p, {
    method,
    headers: { Authorization: `Bearer ${apiKey()}`, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(30_000),
  });
  const data = (await res.json().catch(() => ({}))) as { status?: number; data?: unknown; error?: string; error_code?: string };
  if (res.status === 401 || data.error_code === "InvalidAccessToken") throw new TryonError("API key Perfect Corp tidak valid.");
  if (!res.ok) {
    console.error("[tryon] HTTP", res.status, data);
    throw new TryonError(res.status === 402 || res.status === 403 ? "Unit Perfect Corp habis atau akses ditolak." : "Layanan Try-ON sedang bermasalah. Coba lagi nanti.");
  }
  return data.data as T;
}

/** Pesan ramah untuk kode error dari Perfect Corp. */
const ERROR_TEXT: Record<string, string> = {
  error_pose: "Pose tidak terdeteksi. Pakai foto berdiri menghadap depan, bahu dan wajah terlihat jelas.",
  error_invalid_src: "Foto kurang lengkap. Pastikan badan bagian atas sampai dada dan wajah terlihat.",
  error_multi_person: "Terdeteksi lebih dari satu orang. Pakai foto dengan satu orang saja.",
  error_below_min_image_size: "Foto terlalu kecil. Pakai foto minimal 512 × 384 piksel.",
  exceed_max_filesize: "Foto terlalu besar. Maksimal 10 MB dan sisi terpanjang 4096 piksel.",
  error_invalid_ref: "Foto Outfit tidak bisa dipakai. Pilih Outfit lain.",
  error_apply_region_mismatch: "Bagian baju di foto Outfit tidak cocok dengan fotomu. Coba Outfit lain atau foto seluruh badan.",
  error_nsfw_content_detected:
    "Ditolak filter keamanan Perfect Corp karena fotomu atau foto Outfit dinilai terlalu terbuka. Coba Outfit yang lebih tertutup atau fotomu dengan pakaian yang menutup bahu. Kuota dikembalikan.",
  error_editing_failed: "Hasil terlalu mirip foto asli. Coba Outfit yang lebih berbeda.",
  error_download_image: "Foto Outfit gagal diunduh oleh layanan Try-ON. Coba Outfit lain.",
};

/**
 * Buat Try-ON baru: potong kuota (atomik), simpan foto pengguna, lalu kirim ke API.
 * Bila gagal dikirim, kuota langsung dikembalikan.
 */
export async function createTryon(
  user: User,
  image: { buffer: Buffer; type: "image/jpeg" | "image/png" },
  ref: { url: string; display: string; judul: string },
): Promise<Tryon> {
  purgeOldSources();
  const cost = tryonCost();
  const mode = tryonMode();

  // Potong kuota + buat baris dalam satu transaksi: kuota tidak bisa minus.
  const row = transaction(() => {
    const ok = one<{ quota: number }>("UPDATE users SET quota = quota - ? WHERE id = ? AND quota >= ? RETURNING quota", cost, user.id, cost);
    if (!ok) return null;
    return one<Tryon>(
      `INSERT INTO tryons (user_id, judul, ref_url, ref_display, mode, cost) VALUES (?, ?, ?, ?, ?, ?) RETURNING *`,
      user.id,
      ref.judul,
      ref.url,
      ref.display,
      mode,
      cost,
    )!;
  });
  if (!row) throw new TryonError(`Kuota tidak cukup. Satu Try-ON memakai ${cost} kuota.`);

  fs.mkdirSync(DIR, { recursive: true });
  fs.writeFileSync(filePath(row.id, "src"), image.buffer);

  if (mode === "contoh") {
    // Mode demo: tidak ada AI. Selesai seketika, halaman hasil memberi label "Mode contoh".
    run("UPDATE tryons SET status = 'DONE', updated_at = datetime('now') WHERE id = ?", row.id);
    return one<Tryon>("SELECT * FROM tryons WHERE id = ?", row.id)!;
  }

  try {
    // 1) Minta URL unggah untuk foto pengguna.
    const up = await api<{ files: { file_id: string; requests: { method: string; url: string; headers: Record<string, string> }[] }[] }>(
      "POST",
      "/file",
      { files: [{ content_type: image.type, file_name: `wearwise-${row.id}.${image.type === "image/png" ? "png" : "jpg"}`, file_size: image.buffer.length }] },
    );
    const file = up.files[0];
    const req = file.requests[0];
    // 2) Unggah foto ke URL tersebut.
    const put = await fetch(req.url, { method: req.method || "PUT", headers: req.headers, body: new Uint8Array(image.buffer) });
    if (!put.ok) throw new TryonError("Gagal mengunggah foto ke layanan Try-ON.");
    // 3) Buat task Try-ON. Foto outfit dikirim sebagai URL; kategori dideteksi otomatis.
    const task = await api<{ task_id: string }>("POST", "/task/cloth-v4", {
      src_file_id: file.file_id,
      ref_file_url: ref.url,
      garment_category: "auto",
    });
    run("UPDATE tryons SET task_id = ?, updated_at = datetime('now') WHERE id = ?", task.task_id, row.id);
  } catch (err) {
    failTryon(row.id, err instanceof TryonError ? err.message : "Gagal memulai Try-ON. Kuota dikembalikan.");
    if (!(err instanceof TryonError)) console.error("[tryon] create:", err);
  }
  return one<Tryon>("SELECT * FROM tryons WHERE id = ?", row.id)!;
}

/** Tandai gagal dan kembalikan kuota (hanya sekali, hanya bila masih PENDING). */
function failTryon(id: number, message: string) {
  transaction(() => {
    const t = one<{ user_id: number; cost: number }>(
      "UPDATE tryons SET status = 'FAILED', error = ?, updated_at = datetime('now') WHERE id = ? AND status = 'PENDING' RETURNING user_id, cost",
      message,
      id,
    );
    if (t) run("UPDATE users SET quota = quota + ? WHERE id = ?", t.cost, t.user_id);
  });
}

/** Tanyakan status ke Perfect Corp, simpan hasil bila sudah selesai. */
export async function syncTryon(t: Tryon): Promise<Tryon> {
  if (t.status !== "PENDING" || t.mode !== "perfectcorp" || !t.task_id) return t;
  try {
    const s = await api<{ task_status: "running" | "success" | "error"; error?: string | null; error_message?: string; results?: { url?: string } }>(
      "GET",
      `/task/cloth-v4/${encodeURIComponent(t.task_id)}`,
    );
    if (s.task_status === "success" && s.results?.url) {
      // URL hasil dari API kedaluwarsa, jadi gambar diunduh dan disimpan sendiri.
      const img = await fetch(s.results.url, { signal: AbortSignal.timeout(30_000) });
      if (!img.ok) throw new Error("download hasil gagal " + img.status);
      fs.mkdirSync(DIR, { recursive: true });
      fs.writeFileSync(filePath(t.id, "result"), Buffer.from(await img.arrayBuffer()));
      run("UPDATE tryons SET status = 'DONE', updated_at = datetime('now') WHERE id = ? AND status = 'PENDING'", t.id);
    } else if (s.task_status === "error") {
      const code = s.error ?? "";
      failTryon(t.id, ERROR_TEXT[code] ?? "Try-ON gagal diproses. Kuota dikembalikan, silakan coba foto lain.");
      console.error("[tryon] task error", code, s.error_message);
    }
  } catch (err) {
    if (err instanceof TryonError) failTryon(t.id, err.message);
    else console.error("[tryon] sync:", err);
  }
  return one<Tryon>("SELECT * FROM tryons WHERE id = ?", t.id)!;
}
