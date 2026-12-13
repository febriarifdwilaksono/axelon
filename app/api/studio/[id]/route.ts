import { getUser } from "@/lib/session";
import { cekJob, publikJob } from "@/lib/studio/server";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  if (!user) return Response.json({ error: "Silakan masuk dulu." }, { status: 401 });
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id)) return Response.json({ error: "Tidak ditemukan" }, { status: 404 });
  const j = await cekJob(id).catch((e) => (console.error("studio cek", e), null));
  if (!j || j.user_id !== user.id) return Response.json({ error: "Tidak ditemukan" }, { status: 404 });
  return Response.json(publikJob(j));
}
