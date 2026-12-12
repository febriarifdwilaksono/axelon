import Link from "next/link";
import { ConnectGuide } from "@/components/connect-guide";
import { ConnectGuideChatGPT } from "@/components/connect-guide-chatgpt";
import { BASE_URL } from "@/lib/auth";
import { TEAMS_AKTIF } from "@/lib/teams";

export const metadata = { title: "Sambungkan ke Claude / ChatGPT" };

// Tiap platform punya konektor sendiri: /api/mcp/<platform>.
const KONEKTOR: Record<string, { nama: string; contoh: string }> = {
  ebook: { nama: "Axelon Ebook", contoh: "Citra, aku mau bikin ebook belajar AI dasar untuk pemula" },
  tiktok: { nama: "Axelon TikTok", contoh: "Satya, akun TikTok brand skincare-ku sepi, views cuma ratusan. Aku mau konten rutin yang bikin orang klik keranjang kuning" },
};

export default async function Sambung({ searchParams }: { searchParams: Promise<{ p?: string }> }) {
  const { p } = await searchParams;
  const list = TEAMS_AKTIF.filter((t) => KONEKTOR[t.slug]);
  const t = list.find((x) => x.slug === p) ?? list[0];
  const k = KONEKTOR[t.slug];
  const url = `${BASE_URL}/api/mcp/${t.slug}`;
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 lg:px-8">
      <h1 className="text-2xl font-bold">Sambungkan ke Claude atau ChatGPT</h1>
      <p className="mt-1 text-sm text-mute">Tiap platform punya konektor sendiri. Pilih platform, lalu pasang sekali di Claude atau ChatGPT.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {list.map((x) => (
          <Link key={x.slug} href={`/app/sambung?p=${x.slug}`} className={`${x.slug === t.slug ? "btn-primary" : "btn-ghost"} px-4 py-2 text-sm`}>{x.emoji} {x.name}</Link>
        ))}
      </div>
      <p className="mt-4 text-sm text-mute">Konektor <b className="text-white">{k.nama}</b>: {t.director.name} ({t.director.role}) + {new Set(t.steps.map((s) => s.agent)).size} agen.</p>
      <div className="mt-6 space-y-6">
        <ConnectGuide url={url} nama={k.nama} contoh={k.contoh} />
        <ConnectGuideChatGPT url={url} nama={k.nama} contoh={k.contoh} />
      </div>
    </div>
  );
}
