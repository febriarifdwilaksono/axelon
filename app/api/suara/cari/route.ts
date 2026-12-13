// Cari karakter suara di seluruh pustaka untuk satu bahasa (selain shortlist).
import { getUser } from "@/lib/session";
import { batasCepat } from "@/lib/batas";
import { cariSuara } from "@/lib/suara/server";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const user = await getUser();
  if (!user) return Response.json({ error: "Silakan masuk dulu." }, { status: 401 });
  if (!batasCepat(`suara-cari:${user.id}`, 40, 60)) return Response.json({ error: "Terlalu cepat. Tunggu sebentar." }, { status: 429 });
  const q = new URL(req.url).searchParams;
  const h = await cariSuara(q.get("bahasa") ?? "id", q.get("q") ?? "", Number(q.get("offset") ?? 0));
  return Response.json(h);
}
