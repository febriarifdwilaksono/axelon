import { ConnectGuide } from "@/components/connect-guide";
import { MCP_RESOURCE } from "@/lib/auth";

export const metadata = { title: "Sambungkan Claude" };

export default function Sambung() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 lg:px-8">
      <h1 className="text-2xl font-bold">Sambungkan ke Claude</h1>
      <p className="mt-1 text-sm text-mute">Sekali pasang, semua karyawan AI, tim agen, gambar AI, dan toko Shopee kamu bisa dipakai langsung dari chat Claude.</p>
      <div className="mt-6"><ConnectGuide url={MCP_RESOURCE} /></div>
    </div>
  );
}
