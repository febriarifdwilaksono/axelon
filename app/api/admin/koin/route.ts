import { getUser } from "@/lib/session";
import { tambah } from "@/lib/koin";

export async function POST(req: Request) {
  const admin = await getUser();
  if (!admin || admin.role !== "admin") return Response.json({ error: "Bukan admin" }, { status: 403 });
  const b = (await req.json().catch(() => null)) as { userId?: string; amount?: number; note?: string } | null;
  const amount = Math.trunc(Number(b?.amount));
  if (!b?.userId || !amount || Math.abs(amount) > 10_000_000) return Response.json({ error: "Data tidak valid" }, { status: 400 });
  const bal = await tambah(b.userId, amount, (b.note || (amount > 0 ? "Isi koin" : "Koreksi admin")).slice(0, 100), admin.email);
  if (bal == null) return Response.json({ error: "User tidak ditemukan" }, { status: 404 });
  return Response.json({ ok: true, balance: bal });
}
