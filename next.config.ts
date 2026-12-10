import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Mode dev: izinkan dibuka dari HP/laptop lain di jaringan lokal (misalnya http://192.168.1.107:3000).
  // Tanpa ini Next.js memblokir file JavaScript, sehingga tombol dan form tidak berfungsi.
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "172.16.*.*"],
  images: {
    // Foto Pexels diambil server lalu di-cache (lewat /_next/image), jadi browser tidak kena batas hotlink.
    remotePatterns: [{ protocol: "https", hostname: "images.pexels.com", pathname: "/photos/**" }],
    qualities: [75],
  },
  experimental: {
    serverActions: {
      // Foto referensi (5 MB) dan foto try-on (10 MB) melebihi batas bawaan 1 MB.
      bodySizeLimit: "11mb",
    },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
