import Link from "next/link";
import { Logo } from "./logo";
import { headers } from "next/headers";
import { getSessionCookie } from "better-auth/cookies";

// Cukup cek ada cookie sesi (tanpa query DB): halaman publik jadi ringan. Sesi kedaluwarsa tetap diarahkan ke /masuk oleh /app.
export async function Header() {
  const user = getSessionCookie(await headers());
  return (
    <header className="sticky top-0 z-30 border-b border-line/60 bg-ink/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/"><Logo className="text-lg" /></Link>
        <nav className="hidden items-center gap-6 text-sm text-mute md:flex">
          <Link href="/alat" className="hover:text-white">Alat Gratis</Link>
          <Link href="/tim" className="hover:text-white">Platform AI</Link>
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
        <Link href="/alat">Alat Gratis</Link>
        <Link href="/tim">Platform AI</Link>
        <Link href="/harga">Harga</Link>
      </nav>
    </header>
  );
}
