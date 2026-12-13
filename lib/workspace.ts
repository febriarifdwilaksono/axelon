// Ruang kerja proyek & beranda studio Axelon: tugas manual, tenggat, drive semua file, katalog studio & alat.
// Semua nama, teks, dan susunan orisinal milik Axelon.
import { pool } from "./db";

// ---------- papan tugas (kanban) per proyek ----------
export const KOLOM = [
  { key: "backlog", label: "Ide", ikon: "💭" },
  { key: "todo", label: "Akan dikerjakan", ikon: "📝" },
  { key: "progres", label: "Dikerjakan", ikon: "⚙️" },
  { key: "review", label: "Perlu dicek", ikon: "👀" },
  { key: "selesai", label: "Selesai", ikon: "✅" },
] as const;
export type KolomKey = (typeof KOLOM)[number]["key"];
const isKolom = (k: string): k is KolomKey => KOLOM.some((x) => x.key === k);

export type Tugas = { id: number; title: string; done: boolean; kolom: KolomKey; catatan: string | null; hasil: string | null; jenis: string; biaya: number | null; agen: string | null; created_at: Date; updated_at: Date };

export async function listTugas(projectId: number) {
  const r = await pool
    .query<Tugas>(`select id, title, done, kolom, catatan, hasil, jenis, biaya, agen, created_at, updated_at from project_task where project_id=$1 order by created_at`, [projectId])
    .catch(() => ({ rows: [] as Tugas[] }));
  return r.rows.map((x) => ({ ...x, id: Number(x.id), kolom: isKolom(x.kolom) ? x.kolom : "todo" }));
}

export async function tambahTugas(projectId: number, title: string, kolom = "todo", catatan = "", agen: string | null = null) {
  const t = title.trim().slice(0, 200);
  if (!t) return null;
  const n = await pool.query<{ n: string }>(`select count(*) n from project_task where project_id=$1`, [projectId]);
  if (Number(n.rows[0].n) >= 300) return null; // batas wajar per proyek
  const k = isKolom(kolom) ? kolom : "todo";
  const r = await pool.query<{ id: string }>(`insert into project_task (project_id, title, kolom, done, catatan, agen) values ($1,$2,$3,$4,$5,$6) returning id`, [projectId, t, k, k === "selesai", catatan.trim().slice(0, 2000) || null, agen]);
  return Number(r.rows[0].id);
}

export async function pindahTugas(projectId: number, id: number, kolom: string) {
  if (!isKolom(kolom)) return false;
  const r = await pool.query(`update project_task set kolom=$3, done=$4, updated_at=now() where project_id=$1 and id=$2`, [projectId, id, kolom, kolom === "selesai"]);
  return !!r.rowCount;
}

export async function ubahTugas(projectId: number, id: number, title: string, catatan: string, agen?: string | null) {
  await pool.query(
    `update project_task set title = coalesce(nullif($3,''), title), catatan=$4, agen = case when $5::boolean then $6 else agen end, updated_at=now() where project_id=$1 and id=$2`,
    [projectId, id, title.trim().slice(0, 200), catatan.trim().slice(0, 2000) || null, agen !== undefined, agen ?? null],
  );
}

export async function centangTugas(projectId: number, id: number) {
  await pool.query(`update project_task set done = not done, kolom = case when done then 'todo' else 'selesai' end, updated_at=now() where project_id=$1 and id=$2`, [projectId, id]);
}

export async function hapusTugas(projectId: number, id: number) {
  await pool.query(`delete from project_task where project_id=$1 and id=$2`, [projectId, id]);
}

/** Hasil AI (gambar, video, suara) otomatis jadi kartu di kolom "Perlu dicek". Dipanggil dari saveDoc. */
export function jenisHasil(path: string): "gambar" | "video" | "suara" | null {
  if (path === "cover.jpg" || /^media\/[a-z0-9-]+\.(jpg|png|webp)$/.test(path)) return "gambar";
  if (/^(video|media)\/[\w-]+\.mp4$/.test(path)) return "video";
  if (/^audio\/[\w-]+\.(mp3|wav)$/.test(path)) return "suara";
  return null;
}
export async function kartuHasil(projectId: number, path: string) {
  const j = jenisHasil(path);
  if (!j) return;
  const nama = path.split("/").pop()!;
  const judul = `${j === "gambar" ? "Gambar" : j === "video" ? "Video" : "Voice over"} ${nama}`;
  await pool
    .query(
      `insert into project_task (project_id, title, kolom, hasil, jenis) values ($1,$2,'review',$3,$4)
       on conflict (project_id, hasil) where hasil is not null do update set updated_at = now(), kolom = case when project_task.kolom = 'selesai' then 'review' else project_task.kolom end, done = false`,
      [projectId, judul, path, j],
    )
    .catch(() => {});
}

// ---------- fitur (modul) ruang kerja per proyek ----------
// Ringkasan & Pengaturan selalu ada. Sisanya bisa dinyalakan/dimatikan saat buat proyek atau di Pengaturan.
export const MODUL = [
  { key: "tugas", label: "Tugas", ikon: "✅", desc: "Papan tugas kanban & tahap agen" },
  { key: "agen", label: "Agen", ikon: "🧑‍💼", desc: "Tim agen proyek ini" },
  { key: "studio", label: "Studio AI", ikon: "🪄", desc: "Generate gambar, video, suara di proyek" },
  { key: "hasil", label: "Hasil AI", ikon: "✨", desc: "Galeri gambar, video, ebook" },
  { key: "avatar", label: "Suara & Avatar", ikon: "🎙️", desc: "Voice over & video wajah" },
  { key: "alat", label: "Alat", ikon: "🧰", desc: "Alat yang dipakai agen" },
  { key: "drive", label: "Drive", ikon: "🗂️", desc: "File & unggahan proyek" },
  { key: "landing", label: "Landing", ikon: "🌐", desc: "Halaman jualan & tautan publik" },
] as const;
export type ModulKey = (typeof MODUL)[number]["key"];
const MODUL_KEYS = MODUL.map((m) => m.key) as string[];
/** Modul bawaan per platform: Suara & Avatar hanya relevan untuk platform video. */
export const modulBawaan = (tim: string): ModulKey[] => MODUL.map((m) => m.key).filter((k) => k !== "avatar" || tim === "tiktok");
export const bersihModul = (v: unknown[]): ModulKey[] => MODUL_KEYS.filter((k) => v.map(String).includes(k)) as ModulKey[];
/** Modul aktif proyek; proyek lama tanpa setelan modul = semua modul. */
export const modulAktif = (s: { modul?: string[] } | null | undefined): Set<string> => new Set(Array.isArray(s?.modul) ? bersihModul(s!.modul) : MODUL_KEYS);

// ---------- pengaturan brand per proyek ----------
export type Setelan = { warna1?: string; warna2?: string; website?: string; kategori?: string; logo?: string; modul?: string[] };
export const KATEGORI_PROYEK = ["Fashion", "Kecantikan", "Makanan & minuman", "Kerajinan", "Jasa", "Edukasi", "Digital", "Lainnya"];
const hex = (v: unknown) => (typeof v === "string" && /^#[0-9a-fA-F]{6}$/.test(v) ? v.toLowerCase() : undefined);
export function bersihSetelan(v: Record<string, unknown>, lama: Setelan = {}): Setelan {
  const web = String(v.website ?? "").trim().slice(0, 200);
  const kat = String(v.kategori ?? "");
  return {
    ...(hex(v.warna1) ? { warna1: hex(v.warna1) } : {}),
    ...(hex(v.warna2) ? { warna2: hex(v.warna2) } : {}),
    ...(/^https?:\/\/[^\s<>"]+$/.test(web) ? { website: web } : {}),
    ...(KATEGORI_PROYEK.includes(kat) ? { kategori: kat } : {}),
    ...(lama.logo ? { logo: lama.logo } : {}),
    ...(Array.isArray(v.modul) ? { modul: bersihModul(v.modul) } : lama.modul ? { modul: lama.modul } : {}),
  };
}
/** Ringkasan brand proyek untuk instruksi agen. */
export function setelanText(s: Setelan | null | undefined, tujuan?: string | null) {
  const b = [
    tujuan ? `Tujuan proyek: ${tujuan}` : "",
    s?.kategori ? `Kategori: ${s.kategori}` : "",
    s?.warna1 ? `Warna brand: ${s.warna1}${s.warna2 ? ` dan ${s.warna2}` : ""} (pakai persis di semua visual)` : "",
    s?.website ? `Website: ${s.website}` : "",
    s?.logo ? `Logo tersimpan di Drive proyek: ${s.logo}` : "",
    Array.isArray(s?.modul) && !s!.modul.includes("landing") ? "Fitur Landing dimatikan pengguna untuk proyek ini: jangan membuat landing page kecuali diminta." : "",
  ].filter(Boolean);
  return b.join("\n");
}

// ---------- tautan publik untuk halaman (landing) ----------
export async function tautanPublik(projectId: number) {
  const r = await pool.query<{ token: string; path: string }>(`select token, path from project_publik where project_id=$1`, [projectId]).catch(() => ({ rows: [] as { token: string; path: string }[] }));
  return new Map(r.rows.map((x) => [x.path, x.token]));
}
export async function publikasikan(projectId: number, path: string) {
  const token = (await import("node:crypto")).randomBytes(9).toString("base64url");
  const r = await pool.query<{ token: string }>(`insert into project_publik (token, project_id, path) values ($1,$2,$3) on conflict (project_id, path) do update set path = excluded.path returning token`, [token, projectId, path]);
  return r.rows[0].token;
}
export async function tarikPublik(projectId: number, path: string) {
  await pool.query(`delete from project_publik where project_id=$1 and path=$2`, [projectId, path]);
}
export async function halamanPublik(token: string) {
  if (!/^[\w-]{8,20}$/.test(token)) return null;
  const r = await pool.query<{ content: string; title: string }>(
    `select d.content, p.title from project_publik k join project_doc d on d.project_id = k.project_id and d.path = k.path join project p on p.id = k.project_id where k.token=$1`,
    [token],
  );
  return r.rows[0] ?? null;
}

export async function aturProyek(userId: string, id: number, v: { title?: string; tujuan?: string; due?: string | null; setelan?: Setelan }) {
  const due = v.due && /^\d{4}-\d{2}-\d{2}$/.test(v.due) ? v.due : null;
  await pool.query(
    `update project set title = coalesce(nullif($3,''), title), tujuan = $4, due_date = $5::date, setelan = coalesce($6::jsonb, setelan), updated_at = now() where user_id=$1 and id=$2`,
    [userId, id, (v.title ?? "").trim().slice(0, 120), (v.tujuan ?? "").trim().slice(0, 600) || null, due, v.setelan ? JSON.stringify(v.setelan) : null],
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
  if (/\.(mp3|wav)$/i.test(path)) return "audio";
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
  { slug: "studio-ai", nama: "Studio AI", desc: "Pilih model: Seedance, Kling, Veo, Nano Banana, FLUX, plus Suara AI 20 bahasa & kloning suara. Bayar per pakai.", ikon: "✨", href: "/app/studio", tag: "Baru" },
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

// ---------- katalog semua alat konektor (untuk halaman Konektor MCP) ----------
export const KATALOG_ALAT: { kategori: string; ikon: string; alat: { tool: string; desc: string; koin?: boolean }[] }[] = [
  { kategori: "Akun", ikon: "👤", alat: [
    { tool: "cek_akun", desc: "Paket aktif, jatah gambar hari ini, dan saldo koin." },
    { tool: "profil_bisnis", desc: "Baca atau isi profil bisnis yang dipakai semua agen." },
  ] },
  { kategori: "Proyek", ikon: "📋", alat: [
    { tool: "daftar_tim", desc: "Daftar platform dan tim agen yang tersedia." },
    { tool: "mulai_proyek", desc: "Mulai proyek baru dengan satu tim." },
    { tool: "lihat_proyek", desc: "Daftar proyek, atau lanjutkan satu proyek dari tahap aktifnya." },
    { tool: "simpan_hasil", desc: "Simpan hasil tahap untuk kamu periksa." },
    { tool: "lanjut_tahap", desc: "Lanjut ke tahap berikutnya setelah kamu setuju." },
    { tool: "atur_mode", desc: "Mode tanya tiap tahap atau kerjakan sampai selesai." },
    { tool: "tugas_proyek", desc: "Lihat, tambah, dan pindahkan kartu di papan tugas." },
  ] },
  { kategori: "Agen", ikon: "🧑‍💼", alat: [
    { tool: "ambil_skill", desc: "Instruksi kerja direktur dan tiap agen spesialis." },
    { tool: "daftar_karyawan", desc: "Daftar karyawan AI untuk tugas kecil sekali jalan." },
    { tool: "panggil_karyawan", desc: "Panggil satu karyawan AI untuk satu tugas." },
  ] },
  { kategori: "Drive", ikon: "🗂️", alat: [
    { tool: "simpan_dokumen", desc: "Simpan dokumen kerja ke Drive proyek (termasuk landing/index.html)." },
    { tool: "baca_dokumen", desc: "Baca dokumen proyek, termasuk file teks yang kamu unggah." },
  ] },
  { kategori: "Gambar", ikon: "🖼️", alat: [
    { tool: "buat_gambar", desc: "Gambar dari teks. Jatah harian dulu, lalu koin.", koin: true },
  ] },
  { kategori: "Ebook", ikon: "📘", alat: [
    { tool: "cek_naskah", desc: "Periksa panjang, struktur, dan aturan tiap bab." },
    { tool: "buat_cover", desc: "Sampul depan berjudul.", koin: true },
    { tool: "rakit_ebook", desc: "Rakit PDF, EPUB, dan DOCX dengan tata letak rapi." },
  ] },
  { kategori: "TikTok", ikon: "🎬", alat: [
    { tool: "cek_tiktok", desc: "Gerbang mutu naskah, caption, kalender, dan cover." },
    { tool: "buat_visual", desc: "Cover dan gambar adegan 9:16.", koin: true },
    { tool: "buat_suara", desc: "Voice over premium atau standar.", koin: true },
    { tool: "buat_klip", desc: "Gambar jadi klip video bergerak.", koin: true },
    { tool: "rakit_video", desc: "Gabung visual, suara, dan teks jadi MP4." },
    { tool: "status_video", desc: "Cek status render video." },
    { tool: "paket_unggah", desc: "ZIP berisi video, cover, caption, dan jadwal." },
    { tool: "video_berikutnya", desc: "Mulai video berikutnya dari kalender." },
  ] },
];
