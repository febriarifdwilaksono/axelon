import Link from "next/link";
import { TEAMS_AKTIF } from "@/lib/teams";
import { TutorialVideo } from "@/components/tutorial-video";
import { TOOLS } from "@/lib/tools";
import { PLANS, rupiah } from "@/lib/plans";

export default function Home() {
  return (
    <div>
      <section className="glow">
        <div className="mx-auto max-w-6xl px-4 pb-16 pt-20 text-center">
          <span className="inline-block rounded-full border border-line px-3 py-1 text-xs text-mute">
            Mulai gratis, upgrade mulai {rupiah(PLANS.hemat.price)}/bulan
          </span>
          <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-extrabold leading-tight md:text-6xl">
            Punya <span className="grad-text">tim karyawan AI</span> tanpa gaji bulanan
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-mute">
            Bikin ebook dan modul siap jual bareng tim Ebook & Modul: dari riset pembaca, outline, naskah, cover, sampai file PDF/EPUB, langsung di dalam Claude kamu.
            Plus alat edit gambar gratis selamanya, langsung di browser.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/daftar" className="btn-primary px-6 py-3 text-base">Coba Gratis Sekarang</Link>
            <Link href="/alat" className="btn-ghost px-6 py-3 text-base">Pakai Alat Gratis</Link>
          </div>
          <p className="mt-4 text-xs text-mute">Tanpa kartu kredit. Alat gambar bisa dipakai tanpa daftar.</p>
        </div>
      </section>

      <section id="karyawan" className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-3xl font-bold">Kenalan dengan tim kamu</h2>
        <p className="mt-2 text-mute">Pasang Axelon sebagai konektor di Claude (claude.ai, Desktop, atau Code), lalu minta Citra memimpin timnya bikin ebook kamu.</p>
        <TutorialVideo className="mt-8 max-w-3xl" />
        {TEAMS_AKTIF.map((t) => {
          const agen = Array.from(new Map(t.steps.map((st) => [st.agent, st])).values());
          return (
            <div key={t.slug} className="mt-8">
              <div className="card flex items-center gap-3 p-5">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-white/5 text-2xl">{t.director.emoji}</span>
                <div>
                  <div className="font-semibold">{t.director.name}</div>
                  <div className="text-sm text-mute">{t.director.role}</div>
                </div>
                <span className="ml-auto rounded-full bg-brand/20 px-2 py-0.5 text-xs text-violet-300">{t.name}</span>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {agen.map((st) => (
                  <div key={st.agent} className="card p-5">
                    <div className="flex items-center gap-3">
                      <span className="grid h-11 w-11 place-items-center rounded-xl bg-white/5 text-2xl">{st.emoji}</span>
                      <div>
                        <div className="font-semibold capitalize">{st.agent}</div>
                        <div className="text-sm text-mute">{t.steps.filter((x) => x.agent === st.agent).map((x) => x.title).join(", ")}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold">Alat gambar gratis</h2>
            <p className="mt-2 text-mute">Diproses di perangkat kamu, foto tidak diunggah ke server. Makanya bisa gratis tanpa batas.</p>
          </div>
          <Link href="/alat" className="btn-ghost hidden sm:inline-flex">Lihat semua</Link>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {TOOLS.map((t) => (
            <Link key={t.slug} href={`/alat/${t.slug}`} className="card p-5 transition hover:border-brand">
              <div className="text-2xl">{t.icon}</div>
              <div className="mt-3 font-semibold">{t.name}</div>
              <p className="mt-1 text-sm text-mute">{t.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-3xl font-bold">Cara kerjanya</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {[
            ["1", "Daftar gratis", "Cukup email dan password, tanpa kartu kredit."],
            ["2", "Hubungkan ke Claude", "Tempel 1 link Axelon di menu Connectors Claude, klik Izinkan."],
            ["3", "Mulai proyek ebook", "Ketik \"Citra, bikinin ebook tentang ...\" lalu isi data penulis. Tim mengerjakan tahap demi tahap sampai file siap jual."],
          ].map(([n, t, d]) => (
            <div key={n} className="card p-5">
              <div className="grid h-8 w-8 place-items-center rounded-lg bg-brand font-bold">{n}</div>
              <div className="mt-4 font-semibold">{t}</div>
              <p className="mt-1 text-sm text-mute">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="card flex flex-col items-center gap-4 p-10 text-center">
          <h2 className="text-3xl font-bold">Siap punya tim AI sendiri?</h2>
          <p className="text-mute">Paket Gratis, Hemat {rupiah(PLANS.hemat.price)}, dan Pro {rupiah(PLANS.pro.price)} per bulan.</p>
          <div className="flex gap-3">
            <Link href="/daftar" className="btn-primary">Daftar Gratis</Link>
            <Link href="/harga" className="btn-ghost">Bandingkan Paket</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
