import { ConnectGuide } from "@/components/connect-guide";
import { ConnectGuideChatGPT } from "@/components/connect-guide-chatgpt";
import { BASE_URL } from "@/lib/auth";
import { TEAMS_AKTIF } from "@/lib/teams";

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
    </div>
  );
}
