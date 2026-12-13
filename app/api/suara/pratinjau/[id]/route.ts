// Contoh suara (MP3) lewat server Axelon, supaya alamat penyedia tidak terlihat pelanggan.
import { getUser } from "@/lib/session";
import { batasCepat } from "@/lib/batas";
import { pratinjau } from "@/lib/suara/server";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  if (!user) return new Response("Harus masuk", { status: 401 });
  if (!batasCepat(`suara-dengar:${user.id}`, 60, 60)) return new Response("Terlalu cepat", { status: 429 });
  const buf = await pratinjau((await params).id);
  if (!buf) return new Response("Contoh suara belum tersedia", { status: 404 });
  return new Response(new Uint8Array(buf), { headers: { "content-type": "audio/mpeg", "cache-control": "private, max-age=604800", "content-length": String(buf.length), "x-content-type-options": "nosniff" } });
}
