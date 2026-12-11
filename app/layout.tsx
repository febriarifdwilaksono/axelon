import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { PublicOnly } from "@/components/public-only";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.BETTER_AUTH_URL ?? "https://axelon.online"),
  title: { default: "Axelon: Karyawan AI untuk UMKM", template: "%s | Axelon" },
  description:
    "Tim AI Ebook & Modul yang bantu bikin ebook siap jual: riset, outline, naskah, cover, sampai PDF/EPUB. Plus alat edit gambar gratis langsung di browser.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen antialiased">
        <PublicOnly><Header /></PublicOnly>
        <main className="min-h-[70vh]">{children}</main>
        <PublicOnly><Footer /></PublicOnly>
      </body>
    </html>
  );
}
