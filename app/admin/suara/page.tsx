import Link from "next/link";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";
import { antreanKlon } from "@/lib/suara/klon";
import { saldoSuara, suaraAktif } from "@/lib/suara/server";
import { bahasaOf } from "@/lib/suara/daftar";
import { ProsesKlon } from "@/components/admin-suara";

export const metadata = { title: "Admin Suara" };
export const dynamic = "force-dynamic";

export default async function AdminSuara() {
  const me = await requireUser();
  if (me.role !== "admin") redirect("/app");
  const [xs, aktif, saldo] = await Promise.all([antreanKlon(), suaraAktif(), saldoSuara()]);
  const menunggu = xs.filter((x) => x.status === "menunggu");
  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-10">
      <div>
        <Link href="/admin" className="text-xs text-mute">← Admin</Link>
        <h1 className="mt-2 text-2xl font-bold">🎙️ Suara AI</h1>
        <p className="mt-1 text-sm text-mute">
          Mesin suara: {aktif ? <span className="text-lime">aktif</span> : <span className="text-red-300">belum aktif (isi GIGGY_API_KEY di deploy/.env, atau tambah penyedia jenis Giggy di <Link href="/admin/studio" className="underline">Studio AI</Link>)</span>}
          {saldo != null && <> · saldo {saldo.toLocaleString("id-ID")} kredit (≈ ${(saldo / 100000).toFixed(2)})</>}
        </p>
      </div>

      <section className="card space-y-2 p-5 text-sm">
        <h2 className="font-semibold">Cara memproses kloning suara ({menunggu.length} menunggu)</h2>
        <ol className="list-decimal space-y-1 pl-5 text-mute">
          <li>Dengarkan sampel. Tolak kalau ada musik, gema, suara lebih dari satu orang, atau terdengar seperti tokoh publik.</li>
          <li>Unduh sampel (.wav), buka <b>giggy.ai → Giggy Creative → Voice Clone</b> di workspace yang sama dengan kunci API.</li>
          <li>Unggah sampel, isi nama <code>axelon-klon-&lt;nomor&gt;</code>, pilih bahasa sesuai kolom Bahasa, lalu Generate.</li>
          <li>Buka <b>My Voices</b>, salin id suaranya (UUID), tempel di kolom di bawah, klik <b>Selesai</b>. Suara langsung muncul di &quot;Suara saya&quot; milik pelanggan.</li>
        </ol>
      </section>

      <section>
        <h2 className="font-semibold">Permintaan kloning</h2>
        {!xs.length && <p className="mt-2 text-sm text-mute">Belum ada permintaan.</p>}
        <div className="mt-3 space-y-3">
          {xs.map((k) => (
            <div key={k.id} className="card grid gap-3 p-4 text-sm md:grid-cols-[1fr_1.2fr]">
              <div className="min-w-0 space-y-1">
                <div className="font-semibold">#{k.id} · {k.nama} <span className={`ml-1 rounded-full px-2 py-0.5 text-[10px] ${k.status === "siap" ? "bg-lime/15 text-lime" : k.status === "ditolak" ? "bg-red-500/15 text-red-300" : "bg-amber-300/15 text-amber-200"}`}>{k.status}</span></div>
                <div className="text-xs text-mute">{k.nama_user} · {k.email}</div>
                <div className="text-xs text-mute">Bahasa {bahasaOf(k.bahasa)?.nama ?? k.bahasa} · {k.detik.toFixed(1)} detik · 🪙 {k.koin.toLocaleString("id-ID")} · {new Date(k.created_at).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })} WIB</div>
                <audio src={`/api/suara/klon/${k.id}/sampel`} controls preload="none" className="mt-1 h-9 w-full" />
                <a href={`/api/suara/klon/${k.id}/sampel?unduh=1`} className="text-xs underline">Unduh sampel (.wav)</a>
              </div>
              <div>
                {k.status === "menunggu" ? <ProsesKlon id={k.id} /> : k.status === "siap" ? <div className="font-mono text-xs text-mute">id suara: {k.voice_id}</div> : <div className="text-xs text-red-300">Ditolak: {k.catatan}</div>}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
