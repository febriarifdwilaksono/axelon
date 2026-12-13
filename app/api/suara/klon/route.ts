// Kloning suara pelanggan: daftar & ajukan (unggah atau rekam sampel).
import { getUser } from "@/lib/session";
import { batasCepat } from "@/lib/batas";
import { KOIN_KLON, ajukanKlon, daftarKlon } from "@/lib/suara/klon";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET() {
  const user = await getUser();
  if (!user) return Response.json({ error: "Silakan masuk dulu." }, { status: 401 });
  return Response.json({ klon: await daftarKlon(user.id), harga: KOIN_KLON() });
}

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return Response.json({ error: "Silakan masuk dulu." }, { status: 401 });
  if (!batasCepat(`klon:${user.id}`, 5, 600)) return Response.json({ error: "Terlalu banyak percobaan. Coba lagi 10 menit lagi." }, { status: 429 });
  const form = await req.formData().catch(() => null);
  const f = form?.get("file");
  if (!(f instanceof File)) return Response.json({ error: "Unggah atau rekam suaranya dulu." }, { status: 400 });
  const h = await ajukanKlon(user.id, f, String(form?.get("nama") ?? ""), String(form?.get("bahasa") ?? "id"), form?.get("setuju") === "1");
  if ("error" in h) return Response.json(h, { status: 400 });
  return Response.json(h);
}
