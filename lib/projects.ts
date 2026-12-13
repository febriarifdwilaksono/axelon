import { ATURAN_TANYA, identitasText } from "@/lib/standar";
import { pool } from "./db";
import { getTeam, type Team } from "./teams";
import { profilText, type Profil } from "./profil";
import { stepSkill } from "./skills";
import { setelanText } from "./workspace";
import { agenProyek, agenText, tahapAktif, tahapBerikut } from "./proyek-agen";

export type Project = {
  id: number;
  user_id: string;
  team: string;
  title: string;
  brief: string;
  step: number; // indeks tahap aktif
  status: "jalan" | "review" | "selesai";
  outputs: Record<string, string>;
  due_date?: Date | null; // tenggat (opsional)
  tujuan?: string | null; // tujuan/catatan singkat pengguna
  induk_id?: number | string | null; // proyek induk; terisi = ini pekerjaan di dalam proyek itu
  setelan?: { warna1?: string; warna2?: string; website?: string; kategori?: string; logo?: string; modul?: string[] } | null; // brand & fitur per proyek
  created_at: Date;
  updated_at: Date;
};

export async function createProject(userId: string, team: string, title: string, brief: string, induk: number | null = null) {
  const ind = induk ? await indukSah(userId, induk) : null;
  const r = await pool.query<Project>(
    `insert into project (user_id, team, title, brief, induk_id) values ($1,$2,$3,$4,$5) returning *`,
    [userId, team, title.slice(0, 120), brief.slice(0, 6000), ind],
  );
  if (ind) await pool.query(`update project set updated_at=now() where id=$1`, [ind]);
  return r.rows[0];
}

export async function getProject(userId: string, id?: number) {
  const r = id
    ? await pool.query<Project>(`select * from project where user_id=$1 and id=$2`, [userId, id])
    : await pool.query<Project>(`select * from project where user_id=$1 and status<>'selesai' order by updated_at desc limit 1`, [userId]);
  return r.rows[0] ?? null;
}

export async function listProjects(userId: string, limit = 30) {
  const r = await pool.query<Project>(`select * from project where user_id=$1 order by updated_at desc limit $2`, [userId, limit]);
  return r.rows;
}

/** Proyek utama (bukan pekerjaan di dalam proyek lain) yang boleh jadi induk. Satu tingkat saja. */
export async function indukSah(userId: string, id: number) {
  const r = await pool.query<{ id: string }>(`select id from project where user_id=$1 and id=$2 and induk_id is null`, [userId, id]);
  return r.rows[0] ? Number(r.rows[0].id) : null;
}

/** Proyek utama milik pengguna + jumlah pekerjaan di dalamnya (untuk sidebar & daftar). */
export async function listProyekUtama(userId: string, limit = 40) {
  const r = await pool.query<Project & { n_kerja: string; terakhir: Date }>(
    `select p.*, (select count(*) from project c where c.induk_id=p.id) n_kerja,
            greatest(p.updated_at, coalesce((select max(c.updated_at) from project c where c.induk_id=p.id), p.updated_at)) terakhir
       from project p where p.user_id=$1 and p.induk_id is null order by terakhir desc limit $2`,
    [userId, limit],
  );
  return r.rows.map((x) => ({ ...x, n_kerja: Number(x.n_kerja) }));
}

/** Pekerjaan di dalam satu proyek. */
export async function listPekerjaan(userId: string, induk: number) {
  const r = await pool.query<Project>(`select * from project where user_id=$1 and induk_id=$2 order by created_at desc`, [userId, induk]);
  return r.rows;
}

/**
 * Pindahkan proyek ke dalam proyek lain (jadi pekerjaannya) atau keluarkan (induk null).
 * Proyek yang sudah punya pekerjaan tidak bisa dipindah ke dalam proyek lain (maksimal satu tingkat).
 */
export async function pindahProyek(userId: string, id: number, induk: number | null) {
  if (induk === id) return "Proyek tidak bisa masuk ke dirinya sendiri.";
  if (induk) {
    if (!(await indukSah(userId, induk))) return "Proyek tujuan tidak ditemukan.";
    const n = await pool.query(`select 1 from project where induk_id=$1 limit 1`, [id]);
    if (n.rowCount) return "Proyek ini sudah berisi pekerjaan, jadi tidak bisa dimasukkan ke proyek lain.";
  }
  await pool.query(`update project set induk_id=$3, updated_at=now() where user_id=$1 and id=$2`, [userId, id, induk]);
  return "";
}

export async function countActive(userId: string) {
  const r = await pool.query<{ n: string }>(`select count(*) n from project where user_id=$1 and status<>'selesai'`, [userId]);
  return Number(r.rows[0].n);
}

export async function saveOutput(p: Project, text: string) {
  const team = getTeam(p.team)!;
  const key = team.steps[p.step].key;
  await pool.query(
    `update project set outputs = outputs || jsonb_build_object($2::text, $3::text), status='review', updated_at=now() where id=$1`,
    [p.id, key, text.slice(0, 60000)],
  );
}

export async function advance(p: Project) {
  const team = getTeam(p.team)!;
  // Tahap yang agennya tidak dipilih untuk proyek ini dilewati.
  const next = tahapBerikut(team, await agenProyek(Number(p.id), team), p.step + 1);
  const done = next < 0;
  await pool.query(`update project set step=$2, status=$3, updated_at=now() where id=$1`, [p.id, done ? p.step : next, done ? "selesai" : "jalan"]);
  return done;
}

export async function deleteProject(userId: string, id: number) {
  await pool.query(`delete from project where user_id=$1 and id=$2`, [userId, id]);
}

const cut = (s: string, n: number) => (s.length > n ? s.slice(0, n) + "\n…(dipotong)" : s);

// Instruksi kerja untuk Claude pada tahap aktif.
export function stepBrief(p: Project, team: Team, profil: Profil = {}, agen?: string[]) {
  const prof = profilText(profil);
  const on = agen ? tahapAktif(team, agen) : team.steps.map(() => true);
  const agenInfo = agen ? agenText(team, agen) : "";
  const s = team.steps[p.step];
  const prev = team.steps
    .slice(0, p.step)
    .filter((x) => x.key !== "riset" && p.outputs[x.key])
    .map((x) => `### ${x.title} (${x.agent})\n${cut(p.outputs[x.key], 2500)}`)
    .join("\n\n");
  const riset = p.step > 0 && p.outputs.riset ? cut(p.outputs.riset, 6000) : "";
  const alur = team.steps.map((x, i) => `${!on[i] ? "⤼" : i === p.step ? "▶" : i < p.step ? "✓" : "○"} ${i + 1}. ${x.title} (${x.agent})${on[i] ? "" : " · dilewati"}`).join("\n");
  return `PROYEK #${p.id} · Tim ${team.name} · "${p.title}"
Alur:
${alur}

DIREKTUR: ${team.director.emoji} ${team.director.name} (${team.director.role}) memimpin platform ini, menjaga semua tahap tetap nyambung dengan riset dan profil bisnis, dan menyerahkan tugas ke agen spesialis.\nSEKARANG: tahap ${p.step + 1}/${team.steps.length}. ${team.director.name} menugaskan ${s.emoji} ${s.agent} (${s.title}). Kerjakan sebagai ${s.agent}.
${(() => { const sk = stepSkill(team.slug, s.agent, s.key); return sk ? `SKILL ${s.agent} (dari skills/${team.slug}):\n${sk}` : `Tugas: ${s.task}\nYang harus diserahkan: ${s.output}`; })()}

PROFIL BISNIS (berlaku untuk semua tahap):
${prof || "(belum diisi; minta pengguna mengisi lewat tool profil_bisnis atau di https://axelon.online/app/profil, atau tanyakan yang penting saja)"}

${agenInfo ? `AGEN PROYEK INI (dipilih pengguna):\n${agenInfo}\n\n` : ""}${setelanText(p.setelan, p.tujuan) ? `BRAND & TUJUAN PROYEK INI (diisi pengguna di ruang kerja, wajib diikuti):\n${setelanText(p.setelan, p.tujuan)}\n\n` : ""}Brief pengguna:
${p.brief}
${riset ? `\nDASAR RISET (wajib dipakai sebagai acuan, sebutkan poin riset yang kamu pakai):\n${riset}\n` : ""}${prev ? `\nHasil tahap sebelumnya:\n${prev}\n` : ""}
ATURAN:
${p.step === Math.max(0, on.indexOf(true)) && !p.outputs[s.key] ? `0a. ${identitasText(team.slug, false)}\n0. GERBANG RENCANA: sebelum mengerjakan apa pun, ${team.director.name} menampilkan RENCANA KERJA: bagan tahap (agen, hasil tiap tahap), titik persetujuan, dan perkiraan pemakaian gambar AI/koin. Tutup jawaban dengan pertanyaan pilihan dari ${team.director.name}: "Rencananya oke?" A. Setuju, mulai (disarankan) B. Ada yang mau diubah (sebutkan) C. Kerjakan sampai selesai tanpa bertanya. Tunggu jawabannya. Baru setelah disetujui lanjut ke aturan 1.\n` : ""}1. Buka dengan satu kalimat dari ${team.director.name} yang menugaskan ${s.agent}, lalu kerjakan tahap ini saja. Jangan lompat ke tahap berikutnya.
2. Setelah selesai, panggil simpan_hasil(proyek_id=${p.id}, hasil=<hasil lengkap tahap ini>), lalu tunjukkan ringkasan hasilnya. KAMU yang bertanya: tutup jawaban dengan pertanyaan pilihan "Lanjut ke tahap berikutnya?" A. Lanjut (disarankan) B. Revisi (sebutkan yang diubah) C. Kerjakan sampai selesai tanpa bertanya. Jangan pernah berhenti diam-diam tanpa pertanyaan. Kalau mode otomatis aktif (pengguna sendiri yang minta), lewati pertanyaan ini kecuali soal koin.
3. JANGAN mengarang angka penjualan, testimoni, rating, sertifikat, atau klaim lain yang tidak ada di profil, brief, atau riset. Tulis placeholder [ISI: ...] untuk data yang belum ada, dan tandai asumsi dengan jelas.
4. Sebelum membuat banyak gambar/video sekaligus, sebutkan jumlah dan perkiraan koinnya, lalu tunggu persetujuan.
5. Dokumen kerja (riset, outline, naskah, dsb.) simpan dengan simpan_dokumen dan baca dengan baca_dokumen; simpan_hasil cukup berisi ringkasan tahap + daftar file.
6. Kalau pengguna minta revisi, perbaiki lalu panggil simpan_hasil lagi. Kalau pengguna setuju/lanjut, panggil lanjut_tahap(proyek_id=${p.id}) lalu langsung kerjakan tahap berikutnya di jawaban yang sama. Kalau pengguna bilang kerjain sampai selesai tanpa nanya, panggil atur_mode(proyek_id=${p.id}, mode="otomatis").
7. ${ATURAN_TANYA}`;
}

/** Kembalikan proyek ke tahap tertentu (mis. video berikutnya di platform TikTok). Hasil tahap itu dan sesudahnya dikosongkan. */
export async function keTahap(p: Project, key: string) {
  const team = getTeam(p.team)!;
  const i = team.steps.findIndex((s) => s.key === key);
  if (i < 0) return false;
  const buang = team.steps.slice(i).map((s) => s.key);
  await pool.query(`update project set step=$2, status='jalan', outputs = outputs - $3::text[], updated_at=now() where id=$1`, [p.id, i, buang]);
  return true;
}
