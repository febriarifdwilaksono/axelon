import { ConnectGuide } from "@/components/connect-guide";
import { ConnectGuideChatGPT } from "@/components/connect-guide-chatgpt";
import { BASE_URL } from "@/lib/auth";

export const metadata = { title: "Sambungkan ke Claude / ChatGPT" };

export default function Sambung() {
  const url = `${BASE_URL}/api/mcp/ebook`;
  const contoh = "Citra, aku mau bikin ebook belajar AI dasar untuk pemula";
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 lg:px-8">
      <h1 className="text-2xl font-bold">Sambungkan ke Claude atau ChatGPT</h1>
      <p className="mt-1 text-sm text-mute">Sekali pasang, Platform Ebook &amp; Modul dan gambar AI bisa dipakai langsung dari chat Claude atau ChatGPT. Pilih salah satu.</p>
      <div className="mt-6 space-y-6">
        <ConnectGuide url={url} nama="Axelon Ebook" contoh={contoh} />
        <ConnectGuideChatGPT url={url} nama="Axelon Ebook" contoh={contoh} />
      </div>
    </div>
  );
}
