import { getUser } from "@/lib/session";
import { hapusKlon } from "@/lib/suara/klon";

export const dynamic = "force-dynamic";

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  if (!user) return Response.json({ error: "Silakan masuk dulu." }, { status: 401 });
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id)) return Response.json({ error: "Tidak ditemukan." }, { status: 404 });
  return (await hapusKlon(user.id, id)) ? Response.json({ ok: true }) : Response.json({ error: "Tidak ditemukan." }, { status: 404 });
}
