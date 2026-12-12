import { pool } from "@/lib/db";
import { cekTautanMedia } from "@/lib/mcp-tiktok";

// Tautan sementara bertanda tangan (1 jam) untuk gambar proyek, dipakai penyedia klip video AI.
export async function GET(_req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const t = cekTautanMedia(token.replace(/\.jpg$/, ""));
  if (!t || !/^media\/[a-z0-9-]+\.jpg$/.test(t.path)) return new Response("Tidak ditemukan", { status: 404 });
  const r = await pool.query<{ content: string }>(`select content from project_doc where project_id=$1 and path=$2`, [t.projectId, t.path]);
  const c = r.rows[0]?.content;
  if (!c) return new Response("Tidak ditemukan", { status: 404 });
  return new Response(new Uint8Array(Buffer.from(c, "base64")), { headers: { "content-type": "image/jpeg", "cache-control": "private, max-age=600", "x-content-type-options": "nosniff" } });
}
