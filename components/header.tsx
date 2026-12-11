import Link from "next/link";
import { Logo } from "./logo";
import { getUser } from "@/lib/session";

export async function Header() {
  let user = null;
  try {
    user = await getUser();
  } catch {
    user = null;
  }
  return (
    <header className="sticky top-0 z-30 border-b border-line/60 bg-ink/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/"><Logo className="text-lg" /></Link>
        <nav className="hidden items-center gap-6 text-sm text-mute md:flex">
          <Link href="/shopee" className="hover:text-white">Shopee</Link>
          <Link href="/alat" className="hover:text-white">Alat Gratis</Link>
          <Link href="/#karyawan" className="hover:text-white">Karyawan AI</Link>
          <Link href="/harga" className="hover:text-white">Harga</Link>
        </nav>
        <div className="flex items-center gap-2">
          {user ? (
            <Link href="/app" className="btn-primary">Dashboard</Link>
          ) : (
            <>
              <Link href="/masuk" className="btn-ghost hidden sm:inline-flex">Masuk</Link>
              <Link href="/daftar" className="btn-primary">Daftar Gratis</Link>
            </>
          )}
        </div>
      </div>
      <nav className="flex justify-center gap-5 border-t border-line/40 py-2 text-xs text-mute md:hidden">
        <Link href="/shopee">Shopee</Link>
        <Link href="/alat">Alat Gratis</Link>
        <Link href="/#karyawan">Karyawan AI</Link>
        <Link href="/harga">Harga</Link>
      </nav>
    </header>
  );
}
