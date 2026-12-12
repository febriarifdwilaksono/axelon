import Link from "next/link";
import { TEAMS_AKTIF } from "@/lib/teams";
import { teamPrice } from "@/lib/plans";
import { PlatformCover } from "@/components/platform-cover";

export const metadata = {
  title: "Platform AI",
  description: "Platform AI Axelon: satu direktur AI memimpin beberapa agen spesialis. Kasih brief sekali, agen kerja tahap demi tahap mulai dari riset, kamu tinggal setujui.",
  alternates: { canonical: "https://axelon.online/tim" },
};

export default function TimPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-14">
      <h1 className="text-3xl font-extrabold md:text-5xl">
        Satu platform, <span className="grad-text">satu direktur, banyak agen</span>
      </h1>
      <p className="mt-3 max-w-2xl text-mute">
        Pilih pekerjaannya, tulis brief sekali. Agen-agen Axelon mengerjakan tahap demi tahap di Claude atau ChatGPT kamu, dan kamu cukup bilang
        &quot;lanjut&quot; atau &quot;revisi&quot; di tiap tahap. Semua hasil tersimpan rapi di papan proyek.
      </p>

      <div className={`mt-10 grid gap-6 ${TEAMS_AKTIF.length === 1 ? "" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
        {TEAMS_AKTIF.map((t) => {
          const nAgen = new Set(t.steps.map((s) => s.agent)).size;
          const hg = teamPrice(t.slug, t.free);
          return (
            <Link key={t.slug} href={`/tim/${t.slug}`} className={`card group flex overflow-hidden transition hover:-translate-y-1 hover:border-brand ${TEAMS_AKTIF.length === 1 ? "flex-col md:flex-row" : "flex-col"}`}>
              <PlatformCover team={t} className={`rounded-none ${TEAMS_AKTIF.length === 1 ? "md:w-1/2 md:shrink-0" : ""}`} />
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand/20 text-2xl">{t.director.emoji}</span>
                  <div>
                    <h2 className="text-lg font-bold leading-tight">{t.name}</h2>
                    <div className="text-xs text-mute">Dipimpin {t.director.name}</div>
                  </div>
                </div>
                <p className="mt-3 line-clamp-3 text-sm text-mute">{t.tagline}</p>
                <div className="mt-4 flex items-baseline gap-2">
                  <span className="text-2xl font-extrabold">{hg.teks}</span>
                  {hg.sub && <span className="text-xs text-mute">{hg.sub}</span>}
                </div>
                <div className="mt-auto flex items-center justify-between gap-3 pt-5 text-sm">
                  <span className="text-mute">🤖 {nAgen} agen · {t.steps.length} tahap</span>
                  <span className="whitespace-nowrap font-semibold text-violet-300 group-hover:text-white">Lihat detail →</span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>


      <div className="card mt-10 grid gap-4 p-6 md:grid-cols-3">
        {[
          ["1", "Pilih tim & tulis brief", "Di sini atau langsung di Claude/ChatGPT: \"Citra, aku mau bikin ebook ...\"."],
          ["2", "Agen kerja per tahap", "Tiap tahap dikerjakan agen yang ahli. Hasilnya muncul di Claude/ChatGPT dan tersimpan di papan proyek."],
          ["3", "Kamu tinggal setujui", "Bilang \"lanjut\" untuk tahap berikutnya atau \"revisi\" kalau ada yang kurang pas."],
        ].map(([n, a, b]) => (
          <div key={n}>
            <div className="grid h-8 w-8 place-items-center rounded-full bg-brand text-sm font-bold">{n}</div>
            <div className="mt-3 font-semibold">{a}</div>
            <p className="mt-1 text-sm text-mute">{b}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
