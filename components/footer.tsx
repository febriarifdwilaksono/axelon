import Link from "next/link";
import { Logo } from "./logo";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line/60">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 text-sm text-mute md:grid-cols-3">
        <div>
          <Logo />
          <p className="mt-3 max-w-xs">Karyawan AI dan alat konten untuk UMKM dan kreator Indonesia.</p>
        </div>
        <div className="flex flex-col gap-2">
          <span className="font-semibold text-white">Produk</span>
          <Link href="/alat" className="hover:text-white">Alat gambar gratis</Link>
          <Link href="/#karyawan" className="hover:text-white">Karyawan AI</Link>
          <Link href="/harga" className="hover:text-white">Harga</Link>
        </div>
        <div className="flex flex-col gap-2">
          <span className="font-semibold text-white">Info</span>
          <Link href="/faq" className="hover:text-white">FAQ</Link>
          <Link href="/syarat" className="hover:text-white">Syarat & Ketentuan</Link>
          <Link href="/refund" className="hover:text-white">Kebijakan Refund</Link>
          <Link href="/kontak" className="hover:text-white">Kontak</Link>
          <span>© {new Date().getFullYear()} Axelon</span>
        </div>
      </div>
    </footer>
  );
}
