import type { Metadata, Viewport } from "next";
import { Figtree, Jost } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Announcement } from "@/components/Announcement";

// Font di-host sendiri oleh Next.js (diunduh saat build, tidak memanggil Google saat dibuka pengguna).
const heading = Jost({ subsets: ["latin"], variable: "--font-heading", weight: ["400", "500", "600"] });
const body = Figtree({ subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  title: "Wearwise — Cari outfit untuk acara apa pun",
  description: "Ceritakan acaramu, Wearwise merangkai kombinasi outfit lengkap dengan foto inspirasinya.",
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${heading.variable} ${body.variable} h-full`}>
      <body className="flex min-h-full flex-col">
        <Navbar />
        <Announcement />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
