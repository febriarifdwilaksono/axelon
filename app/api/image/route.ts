import { getUser, userPlan } from "@/lib/session";
import { HARGA, ambilGambar, kembalikanGambar } from "@/lib/koin";
import { RATIOS, generateImage, imageProvider, type Ratio } from "@/lib/image";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return Response.json({ error: "Silakan masuk dulu." }, { status: 401 });
  if (!imageProvider()) return Response.json({ error: "Gambar AI belum diaktifkan oleh admin." }, { status: 503 });

  const body = (await req.json().catch(() => null)) as { prompt?: string; ratio?: string } | null;
  const prompt = (body?.prompt ?? "").trim().slice(0, 1500);
  if (prompt.length < 3) return Response.json({ error: "Tulis deskripsi gambarnya dulu." }, { status: 400 });
  const ratio: Ratio = RATIOS.includes(body?.ratio as Ratio) ? (body!.ratio as Ratio) : "1:1";

  const plan = await userPlan(user);
  const charge = await ambilGambar(user.id, plan);
  if (!charge)
    return Response.json(
      { error: `Kuota ${plan.imagePerDay} gambar hari ini sudah habis dan koin kurang (${HARGA.gambar} koin/gambar). Isi koin di menu Koin, atau tunggu reset jam 00.00 WIB.` },
      { status: 429 },
    );

  try {
    const r = await generateImage(prompt, ratio);
    if ("error" in r) {
      await kembalikanGambar(user.id, charge);
      return Response.json({ error: r.error }, { status: r.status ?? 502 });
    }
    return Response.json({ url: r.url, via: charge.via });
  } catch (e) {
    console.error("image error", e);
    await kembalikanGambar(user.id, charge);
    return Response.json({ error: "Gagal membuat gambar, coba lagi." }, { status: 502 });
  }
}
