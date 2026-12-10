import { createHmac, timingSafeEqual } from "node:crypto";
import { networkInterfaces } from "node:os";
import QRCode from "qrcode";

/*
 * QRIS simulasi: QR berisi tautan ke halaman bayar di aplikasi ini.
 * Pembayaran baru diterima setelah tautan itu dibuka di HP dan tombol Bayar ditekan di sana.
 * Tautan memuat token HMAC per pesanan, jadi hanya yang memegang QR-nya yang bisa membayar.
 */

function secret(): string {
  return process.env.SESSION_SECRET ?? "";
}

export function qrisToken(orderId: string): string {
  return createHmac("sha256", secret()).update(`qris:${orderId}`).digest("base64url").slice(0, 24);
}

export function qrisTokenOk(orderId: string, token: string): boolean {
  const a = Buffer.from(qrisToken(orderId));
  const b = Buffer.from(token);
  return a.length === b.length && timingSafeEqual(a, b);
}

const LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i;

/** Adapter jaringan virtual (VirtualBox, VMware, WSL/Hyper-V, VPN, Docker): HP tidak bisa menjangkaunya. */
const VIRTUAL = /virtual|vmware|vbox|vethernet|hyper-v|wsl|docker|vpn|tailscale|zerotier|hamachi|loopback|bluetooth/i;

/**
 * Alamat IPv4 laptop di jaringan Wi-Fi/LAN, agar HP bisa membuka tautan.
 * Urutan: adapter bernama Wi-Fi/WLAN, lalu Ethernet, lalu adapter asli lain; 192.168.56.x (VirtualBox) dilewati.
 */
function lanAddress(): string | null {
  const all = Object.entries(networkInterfaces())
    .flatMap(([name, list]) => (list ?? []).map((n) => ({ name, ...n })))
    .filter((n) => n.family === "IPv4" && !n.internal && !n.address.startsWith("169.254."))
    .filter((n) => !VIRTUAL.test(n.name) && !n.address.startsWith("192.168.56."));
  const rank = (n: { name: string; address: string }) =>
    (/wi-?fi|wlan|wireless/i.test(n.name) ? 0 : /ethernet|^eth|^en/i.test(n.name) ? 1 : 2) * 10 +
    (n.address.startsWith("192.168.") ? 0 : n.address.startsWith("10.") ? 1 : 2);
  return all.sort((a, b) => rank(a) - rank(b))[0]?.address ?? null;
}

/**
 * Alamat dasar yang bisa dibuka dari HP. Jika situs dibuka lewat localhost, localhost diganti
 * alamat Wi-Fi laptop (HP tidak bisa membuka localhost milik laptop).
 */
export function phoneBaseUrl(host: string, proto: string): string {
  if (process.env.QRIS_BASE_URL) return process.env.QRIS_BASE_URL.replace(/\/$/, "");
  if (LOCAL.test(host)) {
    const ip = lanAddress();
    const port = host.match(/:(\d+)$/)?.[1];
    if (ip) return `${proto}://${ip}${port ? `:${port}` : ""}`;
  }
  return `${proto}://${host}`;
}

export function qrisUrl(base: string, orderId: string): string {
  return `${base}/bayar/qris/${encodeURIComponent(orderId)}?t=${qrisToken(orderId)}`;
}

/** Gambar QR sebagai SVG (hitam di atas putih, mudah dibaca kamera HP). */
export function qrSvg(text: string): Promise<string> {
  return QRCode.toString(text, { type: "svg", margin: 2, errorCorrectionLevel: "M", color: { dark: "#000000", light: "#ffffff" } });
}
