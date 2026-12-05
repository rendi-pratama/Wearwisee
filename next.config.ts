import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Foto Pexels diambil server lalu di-cache (lewat /_next/image), jadi browser tidak kena batas hotlink.
    remotePatterns: [{ protocol: "https", hostname: "images.pexels.com", pathname: "/photos/**" }],
    qualities: [75],
  },
  experimental: {
    serverActions: {
      // Foto referensi pakaian bisa sampai 5 MB, batas bawaan hanya 1 MB.
      bodySizeLimit: "6mb",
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
