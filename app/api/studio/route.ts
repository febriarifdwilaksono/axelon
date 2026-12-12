import { getUser } from "@/lib/session";
import { batasCepat } from "@/lib/batas";
import { buatJob, publikJob, riwayatJob } from "@/lib/studio/server";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET() {
  const user = await getUser();
  if (!user) return Response.json({ error: "Silakan masuk dulu." }, { status: 401 });
  return Response.json({ jobs: (await riwayatJob(user.id)).map(publikJob) });
}

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return Response.json({ error: "Silakan masuk dulu." }, { status: 401 });
  if (!batasCepat(`studio:${user.id}`, 8, 60)) return Response.json({ error: "Terlalu cepat. Tunggu sebentar lalu coba lagi." }, { status: 429 });
  const b = (await req.json().catch(() => null)) as { model?: string; params?: Record<string, unknown> } | null;
  if (!b?.model || typeof b.params !== "object" || !b.params) return Response.json({ error: "Data tidak valid." }, { status: 400 });
  try {
    const r = await buatJob(user.id, b.model, b.params);
    if ("error" in r) return Response.json(r, { status: r.status });
    return Response.json(r);
  } catch (e) {
    console.error("studio buat", e);
    return Response.json({ error: "Gagal memulai. Coba lagi." }, { status: 500 });
  }
}
