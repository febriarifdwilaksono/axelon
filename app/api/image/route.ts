import { fal } from "@fal-ai/client";
import { getUser, userPlan } from "@/lib/session";
import { refundQuota, takeQuota } from "@/lib/quota";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

const MODEL = process.env.AXELON_IMAGE_MODEL || "fal-ai/flux/schnell";
const SIZES = ["square_hd", "portrait_4_3", "portrait_16_9", "landscape_4_3", "landscape_16_9"] as const;

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return Response.json({ error: "Silakan masuk dulu." }, { status: 401 });
  if (!process.env.FAL_KEY) return Response.json({ error: "Gambar AI belum diaktifkan oleh admin." }, { status: 503 });

  const body = (await req.json().catch(() => null)) as { prompt?: string; size?: string } | null;
  const prompt = (body?.prompt ?? "").trim().slice(0, 1500);
  if (prompt.length < 3) return Response.json({ error: "Tulis deskripsi gambarnya dulu." }, { status: 400 });
  const size = SIZES.includes(body?.size as (typeof SIZES)[number]) ? body!.size! : "square_hd";

  const plan = userPlan(user);
  if (!(await takeQuota(user.id, "image", plan.imagePerDay)))
    return Response.json(
      { error: `Kuota ${plan.imagePerDay} gambar hari ini sudah habis. Reset jam 00.00 WIB, atau upgrade paket.` },
      { status: 429 },
    );

  try {
    fal.config({ credentials: process.env.FAL_KEY });
    const result = await fal.subscribe(MODEL, {
      input: { prompt, image_size: size, num_images: 1, enable_safety_checker: true },
    });
    const data = result.data as { images?: { url: string }[]; has_nsfw_concepts?: boolean[] };
    const url = data.images?.[0]?.url;
    if (!url || data.has_nsfw_concepts?.[0]) {
      await refundQuota(user.id, "image");
      return Response.json({ error: "Gambar tidak bisa dibuat untuk deskripsi ini." }, { status: 422 });
    }
    return Response.json({ url });
  } catch (e) {
    console.error("image error", e);
    await refundQuota(user.id, "image");
    return Response.json({ error: "Gagal membuat gambar, coba lagi." }, { status: 502 });
  }
}
