// Dengarkan / unduh sampel kloning (pemilik, atau admin untuk diproses).
import { getUser } from "@/lib/session";
import { sampelKlon } from "@/lib/suara/klon";

export const dynamic = "force-dynamic";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  if (!user) return new Response("Harus masuk", { status: 401 });
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id)) return new Response("Tidak ditemukan", { status: 404 });
  const buf = await sampelKlon(id, user.role === "admin" ? null : user.id);
  if (!buf) return new Response("Tidak ditemukan", { status: 404 });
  const unduh = new URL(req.url).searchParams.get("unduh");
  return new Response(new Uint8Array(buf), {
    headers: { "content-type": "audio/wav", "content-length": String(buf.length), "cache-control": "private, no-store", "content-disposition": `${unduh ? "attachment" : "inline"}; filename="sampel-klon-${id}.wav"`, "x-content-type-options": "nosniff" },
  });
}
