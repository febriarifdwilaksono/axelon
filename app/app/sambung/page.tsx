import { ConnectGuide } from "@/components/connect-guide";
import { BASE_URL } from "@/lib/auth";

export const metadata = { title: "Sambungkan Claude" };

export default function Sambung() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 lg:px-8">
      <h1 className="text-2xl font-bold">Sambungkan ke Claude</h1>
      <p className="mt-1 text-sm text-mute">Sekali pasang, Platform Ebook &amp; Modul dan gambar AI bisa dipakai langsung dari chat Claude.</p>
      <div className="mt-6"><ConnectGuide url={`${BASE_URL}/api/mcp/ebook`} nama="Axelon Ebook" contoh="Citra, aku mau bikin ebook belajar AI dasar untuk pemula" /></div>
    </div>
  );
}
