// Ruang kerja proyek & beranda studio Axelon: tugas manual, tenggat, drive semua file, katalog studio & alat.
// Semua nama, teks, dan susunan orisinal milik Axelon.
import { pool } from "./db";

// ---------- tugas manual per proyek ----------
export type Tugas = { id: number; title: string; done: boolean; created_at: Date };

export async function listTugas(projectId: number) {
  const r = await pool
    .query<Tugas>(`select id, title, done, created_at from project_task where project_id=$1 order by done, created_at`, [projectId])
    .catch(() => ({ rows: [] as Tugas[] }));
  return r.rows;
}

export async function tambahTugas(projectId: number, title: string) {
  const t = title.trim().slice(0, 200);
  if (!t) return;
  const n = await pool.query<{ n: string }>(`select count(*) n from project_task where project_id=$1`, [projectId]);
  if (Number(n.rows[0].n) >= 100) return; // batas wajar per proyek
  await pool.query(`insert into project_task (project_id, title) values ($1,$2)`, [projectId, t]);
}

export async function centangTugas(projectId: number, id: number) {
  await pool.query(`update project_task set done = not done where project_id=$1 and id=$2`, [projectId, id]);
}

export async function hapusTugas(projectId: number, id: number) {
  await pool.query(`delete from project_task where project_id=$1 and id=$2`, [projectId, id]);
}

export async function aturProyek(userId: string, id: number, v: { title?: string; tujuan?: string; due?: string | null }) {
  const due = v.due && /^\d{4}-\d{2}-\d{2}$/.test(v.due) ? v.due : null;
  await pool.query(
    `update project set title = coalesce(nullif($3,''), title), tujuan = $4, due_date = $5::date, updated_at = now() where user_id=$1 and id=$2`,
    [userId, id, (v.title ?? "").trim().slice(0, 120), (v.tujuan ?? "").trim().slice(0, 600) || null, due],
  );
}

// ---------- Drive: semua file pengguna ----------
export type FileDrive = { project_id: number; project_title: string; team: string; path: string; size: number; updated_at: Date };

export async function semuaFile(userId: string, cari = "") {
  const q = cari.trim().slice(0, 60);
  const r = await pool.query<FileDrive>(
    `select d.project_id, p.title project_title, p.team, d.path, length(d.content) size, d.updated_at
       from project_doc d join project p on p.id = d.project_id
      where p.user_id = $1 and ($2 = '' or d.path ilike '%' || $2 || '%' or p.title ilike '%' || $2 || '%')
      order by d.updated_at desc limit 300`,
    [userId, q],
  );
  return r.rows;
}

/** Jenis file dari path (untuk ikon & pratinjau). */
export function jenisFile(path: string): "gambar" | "video" | "audio" | "html" | "dok" {
  if (/\.(jpe?g|png|webp)$/i.test(path)) return "gambar";
  if (/\.mp4$/i.test(path)) return "video";
  if (/\.mp3$/i.test(path)) return "audio";
  if (/\.html?$/i.test(path)) return "html";
  return "dok";
}

/** Ukuran asli file (konten biner disimpan base64 sehingga 4/3 lebih besar). */
export function ukuranAsli(path: string, size: number) {
  return jenisFile(path) === "dok" || jenisFile(path) === "html" ? size : Math.round((size * 3) / 4);
}

export const kb = (b: number) => (b < 1024 ? `${b} B` : b < 1024 * 1024 ? `${Math.round(b / 102.4) / 10} KB` : `${Math.round(b / 104857.6) / 10} MB`);

// ---------- unggahan pengguna ke Drive proyek ----------
export const UNGGAH = {
  teks: { ext: ["txt", "md", "csv", "json"], max: 200_000 },
  gambar: { ext: ["jpg", "jpeg", "png", "webp"], max: 3_000_000 },
} as const;

export function namaUnggah(nama: string) {
  const dasar = nama.toLowerCase().replace(/\.[^.]+$/, "").replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "file";
  const ext = (nama.toLowerCase().match(/\.([a-z0-9]+)$/)?.[1] ?? "").replace("jpeg", "jpg");
  return { dasar, ext };
}

// ---------- katalog studio di Beranda ----------
export type Studio = { slug: string; nama: string; desc: string; ikon: string; href?: string; tag?: string; segera?: boolean };

export const STUDIO_UTAMA = {
  nama: "Studio Agen",
  desc: "Tim agen AI lengkap: riset, naskah, desain, video, sampai paket siap upload. Kamu tinggal setujui tiap tahap.",
  href: "/app/karyawan",
};

export const STUDIOS: Studio[] = [
  { slug: "gambar", nama: "Studio Gambar", desc: "Foto produk, banner, dan cover dari satu kalimat.", ikon: "🖼️", href: "/app/gambar-ai", tag: "Gambar" },
  { slug: "video", nama: "Studio Video", desc: "Video 9:16 bersuara, siap upload ke TikTok & Reels.", ikon: "🎬", href: "/app/proyek/baru?tim=tiktok", tag: "Video" },
  { slug: "ebook", nama: "Studio Ebook", desc: "Ebook & workbook siap jual: PDF, EPUB, dan DOCX.", ikon: "📘", href: "/app/proyek/baru?tim=ebook", tag: "Populer" },
  { slug: "marketing", nama: "Studio Marketing", desc: "Strategi, kalender 30 hari, caption, dan hashtag.", ikon: "📣", href: "/app/karyawan?k=Konten", tag: "Konten" },
  { slug: "mcp", nama: "Konektor MCP", desc: "Pasang Axelon di Claude atau ChatGPT kamu sendiri.", ikon: "⌘", href: "/app/sambung", tag: "Baru" },
  { slug: "alat", nama: "Alat Foto Gratis", desc: "Kompres, potong rasio, gabung, dan teks di foto.", ikon: "🧰", href: "/alat", tag: "Gratis" },
  { slug: "kanvas", nama: "Kanvas AI", desc: "Susun gambar, teks, dan video bebas di satu papan.", ikon: "🧩", segera: true },
  { slug: "sinema", nama: "Studio Sinema", desc: "Adegan sinematik bergerak dari foto & naskah.", ikon: "🎞️", segera: true },
];

// ---------- alat (modul) yang aktif per platform ----------
export type Alat = { nama: string; tool: string; desc: string; biaya: string };

const ALAT_DASAR: Alat[] = [
  { nama: "Profil bisnis", tool: "profil_bisnis", desc: "Baca & isi profil bisnis yang dipakai semua agen.", biaya: "Gratis" },
  { nama: "Dokumen proyek", tool: "simpan_dokumen / baca_dokumen", desc: "Agen menyimpan dan membaca file kerja di Drive proyek.", biaya: "Gratis" },
  { nama: "Skill agen", tool: "ambil_skill", desc: "Instruksi kerja tiap agen spesialis.", biaya: "Gratis" },
  { nama: "Gambar AI", tool: "buat_gambar", desc: "Gambar dari teks, pakai jatah harian lalu koin.", biaya: "Jatah harian, lalu 150 koin" },
];

const ALAT_TIM: Record<string, Alat[]> = {
  ebook: [
    { nama: "Cek naskah", tool: "cek_naskah", desc: "Periksa panjang, struktur, dan aturan tiap bab.", biaya: "Gratis" },
    { nama: "Cover ebook", tool: "buat_cover", desc: "Sampul depan berjudul, siap jual.", biaya: "Jatah gambar / koin" },
    { nama: "Rakit ebook", tool: "rakit_ebook", desc: "PDF, EPUB, dan DOCX dengan tata letak rapi.", biaya: "Gratis" },
  ],
  tiktok: [
    { nama: "Cek konten", tool: "cek_tiktok", desc: "Gerbang mutu naskah, caption, dan kalender.", biaya: "Gratis" },
    { nama: "Visual 9:16", tool: "buat_visual", desc: "Cover & gambar adegan vertikal.", biaya: "Jatah gambar / koin" },
    { nama: "Voice over", tool: "buat_suara", desc: "Suara premium atau standar, pilih sendiri.", biaya: "Koin per 100 huruf" },
    { nama: "Klip video AI", tool: "buat_klip", desc: "Gambar jadi klip bergerak 5–8 detik.", biaya: "Koin per klip" },
    { nama: "Rakit video", tool: "rakit_video / status_video", desc: "Gabung visual, suara, dan teks jadi MP4.", biaya: "Gratis" },
    { nama: "Paket unggah", tool: "paket_unggah", desc: "ZIP berisi video, cover, caption, dan jadwal.", biaya: "Gratis" },
  ],
};

export const alatTim = (slug: string) => [...(ALAT_TIM[slug] ?? []), ...ALAT_DASAR];
