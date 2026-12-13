// Hasil dikirim dari salinan di server Axelon (atau diteruskan dari penyedia kalau belum tersalin),
// supaya alamat penyedia tidak pernah terlihat pelanggan.
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { getUser } from "@/lib/session";
import { pool } from "@/lib/db";
import { DIR_HASIL } from "@/lib/studio/server";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

const EKS: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "video/mp4": "mp4", "audio/mpeg": "mp3", "audio/wav": "wav" };
const TIPE: Record<string, string> = Object.fromEntries(Object.entries(EKS).map(([k, v]) => [v, k]));

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  if (!user) return new Response("Harus masuk", { status: 401 });
  const id = Number((await params).id);
  const q = new URL(req.url).searchParams;
  const i = Math.max(0, Math.trunc(Number(q.get("i") ?? 0)) || 0);
  const r = await pool.query<{ result_urls: string[] | null; result_files: string[] | null; model_key: string }>(
    `select result_urls, result_files, model_key from studio_job where id=$1 and user_id=$2 and status='selesai'`,
    [Number.isSafeInteger(id) ? id : 0, user.id],
  );
  const row = r.rows[0];
  if (!row) return new Response("Tidak ditemukan", { status: 404 });
  const disp = (ext: string) => `${q.get("unduh") ? "attachment" : "inline"}; filename="axelon-${row.model_key}-${id}${i ? `-${i + 1}` : ""}.${ext}"`;
  const range = req.headers.get("range");

  const lokal = row.result_files?.[i];
  if (lokal && /^[\w.-]+$/.test(lokal)) {
    const file = path.join(DIR_HASIL, lokal);
    const st = await stat(file).catch(() => null);
    if (st) {
      const ext = lokal.split(".").pop() ?? "bin";
      const h = new Headers({ "content-type": TIPE[ext] ?? "application/octet-stream", "cache-control": "private, max-age=86400", "content-disposition": disp(ext), "accept-ranges": "bytes", "x-content-type-options": "nosniff" });
      const m = range && /^bytes=(\d*)-(\d*)$/.exec(range);
      if (m && (m[1] || m[2])) {
        const start = m[1] ? Number(m[1]) : Math.max(0, st.size - Number(m[2]));
        const end = m[1] && m[2] ? Math.min(Number(m[2]), st.size - 1) : st.size - 1;
        if (start > end || start >= st.size) return new Response(null, { status: 416, headers: { "content-range": `bytes */${st.size}` } });
        h.set("content-range", `bytes ${start}-${end}/${st.size}`);
        h.set("content-length", String(end - start + 1));
        return new Response(Readable.toWeb(createReadStream(file, { start, end })) as ReadableStream, { status: 206, headers: h });
      }
      h.set("content-length", String(st.size));
      return new Response(Readable.toWeb(createReadStream(file)) as ReadableStream, { headers: h });
    }
  }

  const url = row.result_urls?.[i];
  if (!url || !/^https:\/\//.test(url)) return new Response("Tidak ditemukan", { status: 404 });
  const up = await fetch(url, { headers: range ? { range } : {}, signal: AbortSignal.timeout(280_000) }).catch(() => null);
  if (!up || !up.ok || !up.body) return new Response("Hasil sudah kedaluwarsa atau tidak bisa diambil.", { status: 410 });
  const type = (up.headers.get("content-type") || "application/octet-stream").split(";")[0];
  const h = new Headers({ "content-type": type, "cache-control": "private, max-age=3600", "content-disposition": disp(EKS[type] ?? "bin"), "accept-ranges": "bytes", "x-content-type-options": "nosniff" });
  for (const k of ["content-length", "content-range"]) {
    const v = up.headers.get(k);
    if (v) h.set(k, v);
  }
  return new Response(up.body, { status: up.status, headers: h });
}
