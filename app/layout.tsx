import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { PublicOnly } from "@/components/public-only";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], display: "swap", variable: "--font-jakarta" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.BETTER_AUTH_URL ?? "https://axelon.online"),
  title: { default: "Axelon: Tim AI Bikin Ebook Siap Jual untuk UMKM & Kreator", template: "%s | Axelon" },
  description:
    "Tim AI Ebook & Modul yang bantu bikin ebook siap jual: riset, outline, naskah, cover, sampai PDF/EPUB, langsung di Claude atau ChatGPT kamu. Plus alat edit gambar gratis langsung di browser.",
  applicationName: "Axelon",
  openGraph: {
    type: "website",
    siteName: "Axelon",
    locale: "id_ID",
    images: [{ url: "/platform/ebook.jpg", width: 1280, height: 720, alt: "Axelon, tim AI Ebook & Modul" }],
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={jakarta.variable}>
      <body className="min-h-screen antialiased">
        <PublicOnly><Header /></PublicOnly>
        <main className="min-h-[70vh]">{children}</main>
        <PublicOnly><Footer /></PublicOnly>
      </body>
    </html>
  );
}
