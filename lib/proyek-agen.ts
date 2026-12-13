// Agen per proyek: proyek menautkan agen dari katalog unik (lib/agen-list.ts) lewat slug.
// Tidak ada salinan agen atau skill: skill selalu dibaca dari platform rumah agen itu.
import { pool } from "./db";
import { agentSlug } from "./skills";
import { agenBySlug, agenTim, katalogAgen, type AgenKatalog } from "./agen-list";
import { getTeam, type Team } from "./teams";

/** Agen bawaan tim (direktur + semua agen tahap). */
export const agenBawaan = (t: Team) => agenTim(t).map((a) => a.slug);

/** Bersihkan pilihan: hanya slug katalog, tanpa ganda, direktur tim selalu ikut. */
export function bersihAgen(t: Team, slugs: string[]): string[] {
  const set = new Set<string>([agentSlug(t.director.name)]);
  const milik = agenBawaan(t);
  for (const s of slugs) {
    const k = agentSlug(String(s));
    const a = agenBySlug(k);
    // Direktur platform lain tidak ikut jadi tamu: tiap proyek dipimpin direktur timnya sendiri.
    if (a && (milik.includes(k) || !a.direktur)) set.add(k);
  }
  return [...set].slice(0, 40);
}

/** Slug agen yang tertaut ke proyek. Proyek lama tanpa catatan = semua agen tim bawaannya. */
export async function agenProyek(projectId: number, t: Team): Promise<string[]> {
  const r = await pool
    .query<{ agen: string }>(`select agen from project_agen where project_id=$1 order by created_at, agen`, [projectId])
    .catch(() => ({ rows: [] as { agen: string }[] }));
  return r.rows.length ? bersihAgen(t, r.rows.map((x) => x.agen)) : agenBawaan(t);
}

/** Ganti seluruh daftar agen proyek (dipakai saat buat proyek & atur agen). */
export async function simpanAgen(projectId: number, t: Team, slugs: string[]) {
  const list = bersihAgen(t, slugs);
  const c = await pool.connect();
  try {
    await c.query("begin");
    await c.query(`delete from project_agen where project_id=$1`, [projectId]);
    await c.query(`insert into project_agen (project_id, agen) select $1, unnest($2::text[]) on conflict do nothing`, [projectId, list]);
    await c.query("commit");
  } catch (e) {
    await c.query("rollback");
    throw e;
  } finally {
    c.release();
  }
  await geserKeTahapAktif(projectId, t, list);
  return list;
}

/** Tautkan satu agen ke proyek (tombol Rekrut). Kalau sudah tertaut, tidak ada yang berubah. */
export async function tautkanAgen(projectId: number, t: Team, slug: string) {
  const now = await agenProyek(projectId, t);
  if (now.includes(slug) || !agenBySlug(slug)) return now; // sudah tertaut: jangan dobel
  return simpanAgen(projectId, t, [...now, slug]);
}

/** Tahap yang dikerjakan di proyek ini: tahap yang agennya dicopot dilewati. */
export const tahapAktif = (t: Team, agen: string[]) => t.steps.map((s) => agen.includes(agentSlug(s.agent)));

/** Indeks tahap aktif berikutnya mulai dari `dari` (inklusif); -1 kalau tidak ada lagi. */
export function tahapBerikut(t: Team, agen: string[], dari: number) {
  const on = tahapAktif(t, agen);
  for (let i = Math.max(0, dari); i < t.steps.length; i++) if (on[i]) return i;
  return -1;
}

/** Kalau tahap aktif proyek sekarang dilewati (agennya dicopot), geser ke tahap aktif berikutnya. */
async function geserKeTahapAktif(projectId: number, t: Team, agen: string[]) {
  const r = await pool.query<{ step: number; status: string; outputs: Record<string, string> }>(`select step, status, outputs from project where id=$1`, [projectId]);
  const p = r.rows[0];
  if (!p || p.status === "selesai") return;
  const on = tahapAktif(t, agen);
  if (on[p.step] || p.outputs[t.steps[p.step]?.key]) return;
  const n = tahapBerikut(t, agen, p.step);
  if (n > p.step) await pool.query(`update project set step=$2, status='jalan', updated_at=now() where id=$1`, [projectId, n]);
}

export type AgenProyek = AgenKatalog & { tamu: boolean };

/** Detail agen proyek: tim sendiri dulu (urut tahap), lalu agen tamu dari platform lain. */
export function detailAgen(t: Team, agen: string[]): AgenProyek[] {
  const set = new Set(agen);
  const kat = katalogAgen();
  const milik = agenBawaan(t);
  const tim = milik.filter((s) => set.has(s)).map((s) => kat.find((a) => a.slug === s)).filter(Boolean) as AgenKatalog[];
  const tamu = agen.filter((s) => !milik.includes(s)).map((s) => kat.find((a) => a.slug === s)).filter(Boolean) as AgenKatalog[];
  return [...tim.map((a) => ({ ...a, tamu: false })), ...tamu.map((a) => ({ ...a, tamu: true }))];
}

/** Proyek milik pengguna yang menautkan agen ini (untuk profil agen). */
export async function proyekDenganAgen(userId: string, slug: string) {
  const r = await pool
    .query<{ id: string }>(`select pa.project_id id from project_agen pa join project p on p.id = pa.project_id where p.user_id=$1 and pa.agen=$2`, [userId, slug])
    .catch(() => ({ rows: [] as { id: string }[] }));
  return new Set(r.rows.map((x) => Number(x.id)));
}

/** Teks untuk instruksi direktur: agen yang dicopot & agen tamu. */
export function agenText(t: Team, agen: string[]) {
  const d = detailAgen(t, agen);
  const tamu = d.filter((a) => a.tamu);
  const copot = agenTim(t).filter((a) => !a.direktur && !agen.includes(a.slug));
  const b: string[] = [];
  if (copot.length)
    b.push(`Agen yang TIDAK dipakai di proyek ini (dipilih pengguna): ${copot.map((a) => a.nama).join(", ")}. Tahap mereka dilewati; jangan dikerjakan kecuali pengguna minta.`);
  if (tamu.length)
    b.push(
      `Agen tambahan dari platform lain yang DITAUTKAN ke proyek ini (agen yang sama, bukan salinan). Libatkan bila tugasnya cocok, dan ambil skill-nya dari platform rumahnya:\n` +
        tamu.map((a) => `- ${a.emoji} ${a.nama} (${a.peran}) · ambil_skill(platform="${a.tim.slug}", agen="${a.nama}")`).join("\n"),
    );
  return b.join("\n");
}

/** Proyek aktif pengguna + agen yang tertaut, untuk jendela "Rekrut ke proyek". */
export async function proyekUntukRekrut(userId: string) {
  // Pekerjaan di dalam proyek ditampilkan sebagai "Proyek › Pekerjaan" supaya jelas letaknya.
  const ps = await pool.query<{ id: string; title: string; team: string }>(
    `select p.id, case when i.id is null then p.title else i.title || ' › ' || p.title end title, p.team
       from project p left join project i on i.id = p.induk_id
      where p.user_id=$1 and p.status<>'selesai' order by p.updated_at desc limit 50`,
    [userId],
  );
  const ids = ps.rows.map((p) => Number(p.id));
  const rows = ids.length
    ? (await pool.query<{ project_id: string; agen: string }>(`select project_id, agen from project_agen where project_id = any($1::bigint[])`, [ids]).catch(() => ({ rows: [] as { project_id: string; agen: string }[] }))).rows
    : [];
  return ps.rows.flatMap((p) => {
    const t = getTeam(p.team);
    if (!t) return [];
    const milik = rows.filter((r) => Number(r.project_id) === Number(p.id)).map((r) => r.agen);
    return [{ id: Number(p.id), title: p.title, emoji: t.emoji, tim: t.slug, agen: milik.length ? bersihAgen(t, milik) : agenBawaan(t) }];
  });
}

/** Jumlah kartu tugas yang dipegang agen ini di semua proyek pengguna. */
export async function tugasAgen(userId: string, slug: string) {
  const r = await pool
    .query<{ n: string }>(`select count(*) n from project_task k join project p on p.id = k.project_id where p.user_id=$1 and k.agen=$2 and k.kolom <> 'selesai'`, [userId, slug])
    .catch(() => ({ rows: [{ n: "0" }] }));
  return Number(r.rows[0].n);
}
