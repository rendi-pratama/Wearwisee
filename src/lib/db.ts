import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";

/* ---------- Tipe baris tabel ---------- */

export type Role = "USER" | "ADMIN";
export type TxStatus = "PENDING" | "PAID" | "EXPIRED" | "FAILED";

export type User = {
  id: number;
  email: string;
  name: string;
  password_hash: string;
  role: Role;
  quota: number;
  /** 1 = akun diblokir admin: tidak bisa masuk dan sesi lamanya tidak berlaku. */
  is_blocked: number;
  created_at: string;
};

export type Package = {
  id: number;
  name: string;
  quota_amount: number;
  price: number;
  is_active: number;
};

export type Transaction = {
  id: number;
  order_id: string;
  user_id: number;
  package_id: number;
  package_name: string;
  quota_amount: number;
  amount: number;
  status: TxStatus;
  payment_type: string | null;
  paid_at: string | null;
  /** Kapan QR simulasi dibuka di HP (null = belum discan). */
  qris_scanned_at: string | null;
  created_at: string;
};

export type Tryon = {
  id: number;
  user_id: number;
  judul: string;
  /** URL asli foto outfit (dikirim ke API try-on). */
  ref_url: string;
  /** URL foto outfit untuk ditampilkan di halaman (lewat optimizer). */
  ref_display: string;
  mode: "contoh" | "perfectcorp";
  status: "PENDING" | "DONE" | "FAILED";
  task_id: string | null;
  error: string | null;
  cost: number;
  created_at: string;
  updated_at: string;
};

export type Search = {
  id: number;
  user_id: number;
  query_text: string;
  activity: string | null;
  style: string | null;
  color: string | null;
  mood: string | null;
  had_image: number;
  ai_result: string;
  created_at: string;
};

/* ---------- Skema ---------- */

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  email         TEXT NOT NULL UNIQUE COLLATE NOCASE,
  name          TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role          TEXT NOT NULL DEFAULT 'USER' CHECK (role IN ('USER', 'ADMIN')),
  quota         INTEGER NOT NULL DEFAULT 3 CHECK (quota >= 0),
  created_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS packages (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  name         TEXT NOT NULL,
  quota_amount INTEGER NOT NULL CHECK (quota_amount > 0),
  price        INTEGER NOT NULL CHECK (price > 0),
  is_active    INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS transactions (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id     TEXT NOT NULL UNIQUE,
  user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  package_id   INTEGER NOT NULL REFERENCES packages(id),
  package_name TEXT NOT NULL,
  quota_amount INTEGER NOT NULL,
  amount       INTEGER NOT NULL,
  status       TEXT NOT NULL DEFAULT 'PENDING'
               CHECK (status IN ('PENDING', 'PAID', 'EXPIRED', 'FAILED')),
  payment_type TEXT,
  paid_at      TEXT,
  created_at   TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS searches (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  query_text TEXT NOT NULL,
  activity   TEXT,
  style      TEXT,
  color      TEXT,
  mood       TEXT,
  had_image  INTEGER NOT NULL DEFAULT 0,
  ai_result  TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_tx_user ON transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_search_user ON searches(user_id);

CREATE TABLE IF NOT EXISTS tryons (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  judul       TEXT NOT NULL,
  ref_url     TEXT NOT NULL,
  ref_display TEXT NOT NULL,
  mode        TEXT NOT NULL,
  status      TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'DONE', 'FAILED')),
  task_id     TEXT,
  error       TEXT,
  cost        INTEGER NOT NULL,
  created_at  TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_tryon_user ON tryons(user_id);

-- Catatan setiap aksi admin (siapa, melakukan apa, ke siapa).
CREATE TABLE IF NOT EXISTS admin_logs (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  admin_id   INTEGER REFERENCES users(id) ON DELETE SET NULL,
  admin_name TEXT NOT NULL,
  action     TEXT NOT NULL,
  target     TEXT,
  user_id    INTEGER,
  detail     TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_log_user ON admin_logs(user_id);

-- Simpanan hasil API (foto Unsplash/Pexels, jawaban AI) agar klik berikutnya tidak memanggil API lagi.
-- saved_at dalam milidetik (Date.now()).
CREATE TABLE IF NOT EXISTS api_cache (
  key      TEXT PRIMARY KEY,
  value    TEXT NOT NULL,
  saved_at INTEGER NOT NULL
);

-- Pengaturan yang bisa diubah admin tanpa restart (kuota gratis, biaya try-on, pengumuman).
CREATE TABLE IF NOT EXISTS settings (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
`;

/** Tambah kolom baru ke database lama tanpa menghapus data. */
function migrate(conn: DatabaseSync) {
  const cols = conn.prepare("PRAGMA table_info(users)").all() as { name: string }[];
  if (!cols.some((c) => c.name === "is_blocked")) {
    conn.exec("ALTER TABLE users ADD COLUMN is_blocked INTEGER NOT NULL DEFAULT 0");
  }
  const txCols = conn.prepare("PRAGMA table_info(transactions)").all() as { name: string }[];
  if (!txCols.some((c) => c.name === "qris_scanned_at")) {
    conn.exec("ALTER TABLE transactions ADD COLUMN qris_scanned_at TEXT");
  }
}

function seed(conn: DatabaseSync) {
  const pkgCount = conn.prepare("SELECT COUNT(*) AS n FROM packages").get() as { n: number };
  if (pkgCount.n === 0) {
    const insert = conn.prepare("INSERT INTO packages (name, quota_amount, price) VALUES (?, ?, ?)");
    insert.run("Paket Hemat", 15, 15000);
    insert.run("Paket Gaya", 50, 40000);
  }

  const admin = conn.prepare("SELECT id FROM users WHERE role = 'ADMIN' LIMIT 1").get();
  if (!admin) {
    const email = process.env.ADMIN_EMAIL ?? "admin@wearwise.test";
    const password = process.env.ADMIN_PASSWORD ?? "admin12345";
    conn
      .prepare("INSERT INTO users (email, name, password_hash, role, quota) VALUES (?, ?, ?, 'ADMIN', 999)")
      .run(email, "Admin Wearwise", bcrypt.hashSync(password, 10));
  }

  // Akun pengguna biasa untuk demo/presentasi (opsional, dari .env). Dibuat sekali bila belum ada.
  const demoEmail = process.env.DEMO_EMAIL;
  const demoPassword = process.env.DEMO_PASSWORD;
  if (demoEmail && demoPassword && !conn.prepare("SELECT id FROM users WHERE email = ?").get(demoEmail)) {
    conn
      .prepare("INSERT INTO users (email, name, password_hash) VALUES (?, ?, ?)")
      .run(demoEmail, process.env.DEMO_NAME ?? "Pengguna Demo", bcrypt.hashSync(demoPassword, 10));
  }
}

function open(): DatabaseSync {
  const file = path.join(process.cwd(), "data", "wearwise.db");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const conn = new DatabaseSync(file);
  conn.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;");
  return conn;
}

// Simpan koneksi di globalThis supaya hot-reload saat development tidak membuka koneksi baru terus.
const g = globalThis as unknown as { __wearwiseDb?: DatabaseSync };
export const db: DatabaseSync = g.__wearwiseDb ?? (g.__wearwiseDb = open());
// Selalu dijalankan (aman diulang): koneksi lama yang tersimpan saat hot-reload juga mendapat tabel/kolom baru.
db.exec(SCHEMA);
migrate(db);
seed(db);

/* ---------- Helper kecil agar query bertipe ---------- */

export function one<T>(sql: string, ...params: SQLInputValue[]): T | undefined {
  return db.prepare(sql).get(...params) as T | undefined;
}

export function all<T>(sql: string, ...params: SQLInputValue[]): T[] {
  return db.prepare(sql).all(...params) as T[];
}

export function run(sql: string, ...params: SQLInputValue[]) {
  return db.prepare(sql).run(...params);
}

/** Jalankan beberapa query sebagai satu kesatuan: semua berhasil, atau semua dibatalkan. */
export function transaction<T>(fn: () => T): T {
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = fn();
    db.exec("COMMIT");
    return result;
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

export type AdminLog = {
  id: number;
  admin_id: number | null;
  admin_name: string;
  action: string;
  target: string | null;
  user_id: number | null;
  detail: string | null;
  created_at: string;
};
