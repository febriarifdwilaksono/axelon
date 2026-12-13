// Alamat publik (acak, 24 jam) supaya server AI bisa mengambil foto unggahan pelanggan.
import { pool } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[a-f0-9]{32}$/.test(id)) return new Response("Tidak ditemukan", { status: 404 });
  const r = await pool.query<{ mime: string; data: Buffer }>(`select mime, data from studio_file where id=$1 and created_at > now() - interval '24 hours'`, [id]);
  const f = r.rows[0];
  if (!f) return new Response("Tidak ditemukan", { status: 404 });
  return new Response(new Uint8Array(f.data), { headers: { "content-type": f.mime, "cache-control": "private, max-age=3600", "x-content-type-options": "nosniff", "x-robots-tag": "noindex" } });
}
