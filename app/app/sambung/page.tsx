import { ConnectGuide } from "@/components/connect-guide";
import { ConnectGuideChatGPT } from "@/components/connect-guide-chatgpt";
import { BASE_URL } from "@/lib/auth";
import { TEAMS_AKTIF } from "@/lib/teams";
import { KATALOG_ALAT } from "@/lib/workspace";
import { CopyButton } from "@/components/copy-button";

export const metadata = { title: "Sambungkan ke Claude / ChatGPT" };

// Satu konektor untuk semua platform (keputusan owner 2026-12-13): /api/mcp.
// Konektor lama per platform (/api/mcp/<platform>) tetap jalan untuk pelanggan yang sudah memasangnya.
const CONTOH: Record<string, string> = {
  ebook: "Citra, aku mau bikin ebook belajar AI dasar untuk pemula",
  tiktok: "Satya, akun TikTok brand skincare-ku sepi, views cuma ratusan. Aku mau konten rutin yang bikin orang klik keranjang kuning",
};

export default function Sambung() {
  const url = `${BASE_URL}/api/mcp`;
  const list = TEAMS_AKTIF;
  const contoh = CONTOH[list[0]?.slug ?? ""] ?? "Aku mau mulai proyek baru di Axelon";
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 lg:px-8">
      <h1 className="text-2xl font-bold">Sambungkan ke Claude atau ChatGPT</h1>
      <p className="mt-1 text-sm text-mute">Satu konektor <b className="text-white">Axelon</b> untuk semua platform. Pasang sekali, lalu pilih platformnya di chat.</p>
      <div className="card mt-4 flex flex-wrap items-center gap-2 border-brand/50 p-4">
        <span className="text-xs font-semibold uppercase tracking-wider text-mute">URL konektor</span>
        <code className="min-w-0 flex-1 truncate rounded-lg bg-ink px-3 py-2 text-sm text-lime">{url}</code>
        <CopyButton text={url} label="Salin URL" className="btn-primary text-xs" />
      </div>
      <div className="card mt-4 p-4 text-sm">
        <div className="font-semibold">Platform di dalam konektor ini</div>
        <ul className="mt-2 space-y-1 text-mute">
          {list.map((t) => (
            <li key={t.slug}>{t.emoji} <b className="text-white">{t.name}</b>: {t.director.name} ({t.director.role}) + {new Set(t.steps.map((s) => s.agent)).size} agen{CONTOH[t.slug] ? <>. Contoh: <i>&ldquo;{CONTOH[t.slug]}&rdquo;</i></> : null}</li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-mute">Platform yang belum kamu langgani tetap terlihat, tapi alatnya terkunci sampai paketnya aktif.</p>
      </div>
      <div className="mt-6 space-y-6">
        <ConnectGuide url={url} nama="Axelon" contoh={contoh} />
        <ConnectGuideChatGPT url={url} nama="Axelon" contoh={contoh} />
      </div>

      <section className="mt-10">
        <h2 className="text-xl font-bold">Semua alat di konektor</h2>
        <p className="mt-1 text-sm text-mute">{KATALOG_ALAT.reduce((a, k) => a + k.alat.length, 0)} alat dalam {KATALOG_ALAT.length} kategori. AI yang memanggilnya untuk kamu; alat bertanda koin selalu menyebut biayanya dan minta setuju dulu.</p>
        <div className="mt-4 space-y-3">
          {KATALOG_ALAT.map((k) => (
            <details key={k.kategori} className="card p-4" open={k.kategori === "Proyek"}>
              <summary className="flex cursor-pointer items-center gap-2 font-semibold">
                <span>{k.ikon}</span><span className="flex-1">{k.kategori}</span>
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-normal">{k.alat.length}</span>
              </summary>
              <ul className="mt-3 divide-y divide-line/50">
                {k.alat.map((a) => (
                  <li key={a.tool} className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 py-2 text-sm">
                    <code className="text-lime">{a.tool}</code>
                    <span className="min-w-0 flex-1 text-mute">{a.desc}</span>
                    {a.koin && <span className="rounded-full bg-lime/10 px-2 py-0.5 text-[10px] text-lime">🪙 koin</span>}
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
