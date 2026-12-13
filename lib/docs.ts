// Dokumen bersama per proyek (riset, outline, naskah per bab, sumber, klaim, cover).
import { pool } from "./db";

export const MAX_DOC = 200_000;

export function cleanPath(p: string) {
  const s = p.trim().replace(/\\/g, "/").replace(/^\/+/, "").replace(/\/{2,}/g, "/");
  if (!s || s.length > 120 || s.split("/").some((x) => x === ".." || x === ".") || !/^[\w\-./]+$/.test(s)) return null;
  return s;
}

export async function saveDoc(projectId: number, path: string, content: string) {
  await pool.query(
    `insert into project_doc (project_id, path, content, updated_at) values ($1,$2,$3,now())
     on conflict (project_id, path) do update set content=excluded.content, updated_at=now()`,
    [projectId, path, content],
  );
  // Hasil AI (gambar, video, suara) otomatis jadi kartu di papan tugas proyek.
  if (/^(cover\.jpg$|media\/|video\/|audio\/)/.test(path)) await (await import("./workspace")).kartuHasil(projectId, path);
}

export async function getDoc(projectId: number, path: string) {
  const r = await pool.query<{ content: string }>(`select content from project_doc where project_id=$1 and path=$2`, [projectId, path]);
  return r.rows[0]?.content ?? null;
}

export async function listDocs(projectId: number) {
  const r = await pool.query<{ path: string; size: number; updated_at: Date }>(
    `select path, length(content) size, updated_at from project_doc where project_id=$1 order by path`,
    [projectId],
  );
  return r.rows;
}

export async function deleteDoc(projectId: number, path: string) {
  await pool.query(`delete from project_doc where project_id=$1 and path=$2`, [projectId, path]);
}

/** Bab naskah urut: naskah/C00.md ... naskah/C99.md (C00 pengantar di depan, C99 penutup di belakang). */
export async function chapters(projectId: number) {
  const r = await pool.query<{ path: string; content: string }>(
    `select path, content from project_doc where project_id=$1 and path ~ '^naskah/C[0-9]{2}\\.md$' order by path`,
    [projectId],
  );
  return r.rows;
}
