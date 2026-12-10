import Link from "next/link";
import { TOOLS } from "@/lib/tools";

export const metadata = { title: "Alat Gambar Gratis", description: "Gabung, kompres, ubah format, tambah teks, dan potong foto gratis langsung di browser." };

export default function Alat() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-14">
      <h1 className="text-4xl font-extrabold">Alat gambar gratis</h1>
      <p className="mt-3 max-w-2xl text-mute">
        Semua diproses di perangkat kamu, foto tidak pernah diunggah ke server. Gratis tanpa batas dan tanpa perlu daftar.
      </p>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {TOOLS.map((t) => (
          <Link key={t.slug} href={`/alat/${t.slug}`} className="card p-6 transition hover:border-brand">
            <div className="text-3xl">{t.icon}</div>
            <div className="mt-3 text-lg font-semibold">{t.name}</div>
            <p className="mt-1 text-sm text-mute">{t.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
