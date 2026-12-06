import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
