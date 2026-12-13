// Admin: selesaikan (tempel id suara hasil kloning) atau tolak permintaan kloning.
import { getUser } from "@/lib/session";
import { selesaikanKlon, tolakKlon } from "@/lib/suara/klon";

export const dynamic = "force-dynamic";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  if (!user || user.role !== "admin") return Response.json({ error: "Khusus admin." }, { status: 403 });
  const id = Number((await params).id);
  const b = (await req.json().catch(() => ({}))) as { aksi?: string; voice_id?: string; catatan?: string };
  if (!Number.isSafeInteger(id)) return Response.json({ error: "Tidak ditemukan." }, { status: 404 });
  const h = b.aksi === "siap" ? await selesaikanKlon(id, String(b.voice_id ?? "")) : b.aksi === "tolak" ? await tolakKlon(id, String(b.catatan ?? "")) : { error: "Aksi tidak dikenal." };
  return Response.json(h, { status: "error" in h ? 400 : 200 });
}
