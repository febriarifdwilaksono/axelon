import { getUser } from "@/lib/session";
import { aturSaklar, SAKLAR, type KunciSaklar } from "@/lib/saklar";

export async function POST(req: Request) {
  const admin = await getUser();
  if (!admin || admin.role !== "admin") return Response.json({ error: "Bukan admin" }, { status: 403 });
  const b = (await req.json().catch(() => null)) as { kunci?: string; nyala?: boolean } | null;
  if (!b?.kunci || !(b.kunci in SAKLAR) || typeof b.nyala !== "boolean") return Response.json({ error: "Data tidak valid" }, { status: 400 });
  await aturSaklar(b.kunci as KunciSaklar, b.nyala, admin.email);
  return Response.json({ ok: true, nyala: b.nyala });
}
