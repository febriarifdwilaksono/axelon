// KHUSUS SERVER. Kloning suara pelanggan.
// Penyedia suara belum punya API kloning (hanya lewat aplikasinya), jadi alurnya:
// 1) pelanggan unggah/rekam sampel 3–30 detik + menyatakan punya izin → koin dipotong, status "menunggu";
// 2) admin membuka /admin/suara, mendengar & mengunduh sampel, membuat kloningnya di aplikasi penyedia, lalu menempel id suaranya;
// 3) status "siap" → suara muncul di "Suara saya" dan bisa dipakai di Studio & agen. Ditolak → koin kembali.
import { spawn } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { pool } from "../db";
import { pakai, tambah } from "../koin";
import { ID_SUARA, bahasaOf } from "./daftar";
import { suaraMilikAkun } from "./server";

export const KOIN_KLON = () => Math.max(0, Math.trunc(Number(process.env.KOIN_KLON ?? 1000)) || 0);
export const MAKS_MENUNGGU = 3;
export const MAKS_KLON = 10;
const MAKS_BYTE = 15 * 1024 * 1024;
const DETIK_MIN = 3;
const DETIK_SIMPAN = 20; // sampel dipotong maks 20 detik (penyedia menyarankan 3–10 detik suara jernih)

export type Klon = { id: number; nama: string; bahasa: string; status: "menunggu" | "siap" | "ditolak"; voice_id: string | null; catatan: string | null; koin: number; created_at: Date };

export async function daftarKlon(userId: string): Promise<Klon[]> {
  const r = await pool.query<Klon>(
    `select id, nama, bahasa, status, voice_id, catatan, koin, created_at from suara_klon where user_id=$1 and not dihapus order by created_at desc limit 30`,
    [userId],
  );
  return r.rows;
}

function ffmpeg(args: string[], ms = 60_000): Promise<string> {
  return new Promise((resolve, reject) => {
    const p = spawn("ffmpeg", ["-hide_banner", "-nostdin", "-y", ...args], { stdio: ["ignore", "ignore", "pipe"] });
    let err = "";
    p.stderr.on("data", (d) => { err = (err + d).slice(-4000); });
    const t = setTimeout(() => p.kill("SIGKILL"), ms);
    p.on("error", (e) => { clearTimeout(t); reject(e); });
    p.on("close", (code) => { clearTimeout(t); code === 0 ? resolve(err) : reject(new Error(err.slice(-500) || `ffmpeg ${code}`)); });
  });
}

/** Rapikan sampel: mono 24 kHz WAV, diam di awal/akhir dipangkas, maks DETIK_SIMPAN detik. Kembalikan wav + durasi. */
async function rapikanSampel(buf: Buffer): Promise<{ wav: Buffer; detik: number }> {
  const dir = await mkdtemp(path.join(os.tmpdir(), "axk-"));
  try {
    const inp = path.join(dir, "in.bin"), out = path.join(dir, "out.wav");
    await writeFile(inp, buf);
    await ffmpeg(["-i", inp, "-vn", "-af", `silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,highpass=f=70,loudnorm=I=-18:TP=-2`, "-t", String(DETIK_SIMPAN), "-ac", "1", "-ar", "24000", "-c:a", "pcm_s16le", out]);
    const wav = await readFile(out);
    return { wav, detik: Math.max(0, (wav.length - 44) / 2 / 24000) };
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

export async function ajukanKlon(userId: string, f: File, namaRaw: string, bahasaRaw: string, setuju: boolean) {
  const nama = namaRaw.replace(/\s+/g, " ").trim().slice(0, 40);
  if (nama.length < 2) return { error: "Beri nama suaranya dulu (mis. Suara Andi)." };
  const bahasa = bahasaOf(bahasaRaw) ? bahasaRaw : "id";
  if (!setuju) return { error: "Centang pernyataan izin dulu: hanya suara sendiri atau yang sudah memberi izin." };
  if (f.size > MAKS_BYTE) return { error: "Ukuran rekaman maksimal 15 MB." };
  if (f.size < 2000) return { error: "Rekaman terlalu pendek." };
  const ada = await pool.query<{ menunggu: number; total: number }>(
    `select count(*) filter (where status='menunggu')::int menunggu, count(*) filter (where status<>'ditolak')::int total from suara_klon where user_id=$1 and not dihapus`,
    [userId],
  );
  if (ada.rows[0].menunggu >= MAKS_MENUNGGU) return { error: `Masih ada ${MAKS_MENUNGGU} kloningan yang diproses. Tunggu selesai dulu.` };
  if (ada.rows[0].total >= MAKS_KLON) return { error: `Maksimal ${MAKS_KLON} suara kloningan per akun. Hapus yang tidak dipakai dulu.` };
  let s: { wav: Buffer; detik: number };
  try {
    s = await rapikanSampel(Buffer.from(await f.arrayBuffer()));
  } catch (e) {
    console.error("[klon] sampel tidak terbaca", (e as Error).message.slice(-200));
    return { error: "File tidak terbaca sebagai audio. Pakai MP3, WAV, M4A, atau rekam langsung." };
  }
  if (s.detik < DETIK_MIN) return { error: `Suara yang terdengar kurang dari ${DETIK_MIN} detik. Rekam ulang 5–10 detik bicara jelas.` };
  const harga = KOIN_KLON();
  if (harga > 0) {
    const sisa = await pakai(userId, harga, `Kloning suara: ${nama}`);
    if (sisa == null) return { error: `Koin kurang. Kloning suara butuh ${harga.toLocaleString("id-ID")} koin.` };
  }
  const r = await pool.query<{ id: number }>(
    `insert into suara_klon (user_id, nama, bahasa, mime, sampel, koin) values ($1,$2,$3,'audio/wav',$4,$5) returning id`,
    [userId, nama, bahasa, s.wav, harga],
  );
  return { id: r.rows[0].id, detik: Math.round(s.detik) };
}

/** Hapus kloningan milik pelanggan. Yang masih menunggu: koin dikembalikan. */
export async function hapusKlon(userId: string, id: number) {
  const r = await pool.query<{ status: string; koin: number; nama: string }>(
    `update suara_klon set dihapus=true, sampel=null, updated_at=now() where id=$1 and user_id=$2 and not dihapus returning status, koin, nama`,
    [id, userId],
  );
  const k = r.rows[0];
  if (k?.status === "menunggu" && k.koin > 0) await tambah(userId, k.koin, `Pengembalian: kloning suara ${k.nama} dibatalkan`);
  return !!k;
}

export async function sampelKlon(id: number, userId: string | null) {
  const r = await pool.query<{ sampel: Buffer | null }>(
    `select sampel from suara_klon where id=$1 and ($2::text is null or user_id=$2) and sampel is not null`,
    [id, userId],
  );
  return r.rows[0]?.sampel ?? null;
}

// ---------- Admin ----------
export type KlonAdmin = Klon & { user_id: string; email: string; nama_user: string; detik: number };
export async function antreanKlon(): Promise<KlonAdmin[]> {
  const r = await pool.query<KlonAdmin>(
    `select k.id, k.nama, k.bahasa, k.status, k.voice_id, k.catatan, k.koin, k.created_at, k.user_id, u.email, u.name nama_user,
       coalesce((octet_length(k.sampel) - 44) / 48000.0, 0)::float detik
     from suara_klon k join "user" u on u.id=k.user_id where not k.dihapus
     order by (k.status='menunggu') desc, k.created_at desc limit 100`,
  );
  return r.rows;
}

export async function selesaikanKlon(id: number, voiceId: string) {
  const v = voiceId.trim().toLowerCase();
  if (!ID_SUARA.test(v)) return { error: "Id suara harus berbentuk UUID (36 karakter), salin dari My Voices." };
  const milik = await suaraMilikAkun();
  if (milik && !milik.some((x) => x.id === v)) return { error: "Id suara ini tidak ada di My Voices akun penyedia. Periksa lagi workspace-nya." };
  const dobel = await pool.query(`select 1 from suara_klon where voice_id=$1 and id<>$2 and not dihapus`, [v, id]);
  if (dobel.rowCount) return { error: "Id suara ini sudah dipakai kloningan lain." };
  const r = await pool.query(`update suara_klon set status='siap', voice_id=$2, catatan=null, updated_at=now() where id=$1 and not dihapus returning id`, [id, v]);
  return r.rowCount ? { ok: true } : { error: "Permintaan tidak ditemukan." };
}

export async function tolakKlon(id: number, catatan: string) {
  const r = await pool.query<{ user_id: string; koin: number; nama: string }>(
    `update suara_klon set status='ditolak', catatan=$2, updated_at=now() where id=$1 and status='menunggu' and not dihapus returning user_id, koin, nama`,
    [id, catatan.trim().slice(0, 300) || "Sampel kurang jelas. Rekam ulang di tempat sepi, 5–10 detik bicara jelas."],
  );
  const k = r.rows[0];
  if (!k) return { error: "Hanya permintaan yang menunggu yang bisa ditolak." };
  if (k.koin > 0) await tambah(k.user_id, k.koin, `Pengembalian: kloning suara ${k.nama} ditolak`);
  return { ok: true };
}
