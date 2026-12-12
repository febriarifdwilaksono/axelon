// Hasil diteruskan lewat server Axelon supaya alamat penyedia tidak pernah terlihat pelanggan.
import { getUser } from "@/lib/session";
import { pool } from "@/lib/db";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

const EKS: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "video/mp4": "mp4", "audio/mpeg": "mp3", "audio/wav": "wav" };

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  if (!user) return new Response("Harus masuk", { status: 401 });
  const id = Number((await params).id);
  const i = Math.max(0, Math.trunc(Number(new URL(req.url).searchParams.get("i") ?? 0)) || 0);
  const r = await pool.query<{ result_urls: string[] | null; model_key: string }>(
    `select result_urls, model_key from studio_job where id=$1 and user_id=$2 and status='selesai'`,
    [Number.isSafeInteger(id) ? id : 0, user.id],
  );
  const url = r.rows[0]?.result_urls?.[i];
  if (!url || !/^https:\/\//.test(url)) return new Response("Tidak ditemukan", { status: 404 });
  const range = req.headers.get("range");
  const up = await fetch(url, { headers: range ? { range } : {}, signal: AbortSignal.timeout(280_000) }).catch(() => null);
  if (!up || !up.ok || !up.body) return new Response("Hasil sudah kedaluwarsa atau tidak bisa diambil.", { status: 410 });
  const type = (up.headers.get("content-type") || "application/octet-stream").split(";")[0];
  const h = new Headers({
    "content-type": type,
    "cache-control": "private, max-age=3600",
    "content-disposition": `${new URL(req.url).searchParams.get("unduh") ? "attachment" : "inline"}; filename="axelon-${r.rows[0].model_key}-${id}${i ? `-${i + 1}` : ""}.${EKS[type] ?? "bin"}"`,
    "accept-ranges": "bytes",
    "x-content-type-options": "nosniff",
  });
  for (const k of ["content-length", "content-range"]) {
    const v = up.headers.get(k);
    if (v) h.set(k, v);
  }
  return new Response(up.body, { status: up.status, headers: h });
}
