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
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#15120f" },
  ],
  colorScheme: "light dark",
};

// Dijalankan sebelum halaman tampil supaya tidak berkedip putih saat tema gelap aktif.
// Pilihan pengguna disimpan di localStorage; kalau belum memilih, ikuti pengaturan sistem.
const THEME_SCRIPT = `(function(){try{var m=matchMedia('(prefers-color-scheme: dark)');var a=function(){var s=localStorage.getItem('theme');document.documentElement.classList.toggle('dark',s?s==='dark':m.matches)};a();m.addEventListener('change',function(){a();dispatchEvent(new Event('themechange'))})}catch(e){}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${heading.variable} ${body.variable} h-full`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col">
        <Navbar />
        <Announcement />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
