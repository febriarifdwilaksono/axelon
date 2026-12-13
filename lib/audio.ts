// KHUSUS SERVER. Ambil audio dari unggahan video/audio pelanggan dengan ffmpeg sebelum ditranskrip:
// file besar (sampai TRANSKRIP_MAKS_MB) jadi mp3 kecil, dan durasi diketahui SEBELUM koin dipotong.
// Keamanan: file pelanggan tidak dipercaya. ffmpeg/ffprobe dikunci ke protokol "file" saja dan ke format
// audio/video biasa, supaya file playlist (hls/concat) tidak bisa membaca file server atau memanggil jaringan.
import { spawn } from "node:child_process";
import { mkdtemp, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

// Nama demuxer ffmpeg yang diterima (sesuai keluaran ffprobe format_name).
const FORMAT_OK = ["mov", "mp4", "m4a", "3gp", "3g2", "mj2", "matroska", "webm", "mp3", "wav", "ogg", "flac", "aac", "avi", "asf", "flv", "mpegts", "mpeg"];
const KUNCI = ["-protocol_whitelist", "file", "-format_whitelist", FORMAT_OK.join(",")];

function jalankan(cmd: string, args: string[], batasMs: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, args, { stdio: ["ignore", "pipe", "pipe"] });
    let out = "";
    let err = "";
    p.stdout.on("data", (d) => { out = (out + d).slice(-4000); });
    p.stderr.on("data", (d) => { err = (err + d).slice(-2000); });
    const t = setTimeout(() => p.kill("SIGKILL"), batasMs);
    p.on("error", (e) => { clearTimeout(t); reject(new Error(e.message.includes("ENOENT") ? `${cmd} belum terpasang di server` : e.message)); });
    p.on("close", (code) => { clearTimeout(t); code === 0 ? resolve(out) : reject(new Error(err.trim().split("\n").slice(-2).join(" ") || `${cmd} keluar ${code}`)); });
  });
}

// Satu ekstraksi pada satu waktu supaya VPS kecil tidak kehabisan CPU; satu pengguna hanya boleh satu antrean.
const sedangJalan = new Set<string>();
export function kunciPengguna(userId: string): (() => void) | null {
  if (sedangJalan.has(userId)) return null;
  sedangJalan.add(userId);
  return () => sedangJalan.delete(userId);
}
let jalan = 0;
const antri: (() => void)[] = [];
async function giliran<T>(fn: () => Promise<T>): Promise<T> {
  if (jalan >= 1) await new Promise<void>((r) => antri.push(r));
  jalan++;
  try { return await fn(); } finally { jalan--; antri.shift()?.(); }
}

export const folderSementara = () => mkdtemp(path.join(tmpdir(), "transkrip-"));
export const hapusFolder = (dir: string) => rm(dir, { recursive: true, force: true }).catch(() => {});

export class TerlaluPanjang extends Error {
  constructor(public menit: number) { super("terlalu panjang"); }
}

/**
 * Ambil audio mono 16 kHz (mp3 32 kbps, ~14 MB/jam) lalu ukur durasinya (detik). Melempar error kalau file tidak bisa dibaca,
 * atau TerlaluPanjang kalau durasi di atas maksMenit (dicek dari header SEBELUM decode; ffmpeg juga dipotong di batas itu).
 */
export async function siapkanAudio(dir: string, masuk: string, maksMenit: number): Promise<{ file: string; detik: number }> {
  const info = (await jalankan("ffprobe", ["-v", "error", ...KUNCI, "-show_entries", "format=format_name,duration", "-of", "default=nw=1", masuk], 30_000)).trim();
  const fmt = /format_name=(.*)/.exec(info)?.[1]?.trim() ?? "";
  if (!fmt || !fmt.split(",").some((f) => FORMAT_OK.includes(f))) throw new Error(`format ditolak: ${fmt.slice(0, 40)}`);
  const durasiHeader = Number(/duration=([\d.]+)/.exec(info)?.[1]);
  if (Number.isFinite(durasiHeader) && durasiHeader > maksMenit * 60) throw new TerlaluPanjang(Math.ceil(durasiHeader / 60));
  const keluar = path.join(dir, "audio.mp3");
  await giliran(() =>
    jalankan("ffmpeg", ["-hide_banner", "-loglevel", "error", "-nostdin", "-y", ...KUNCI, "-i", masuk, "-t", String(maksMenit * 60 + 1), "-vn", "-ac", "1", "-ar", "16000", "-b:a", "32k", "-f", "mp3", keluar], 300_000),
  );
  const s = await stat(keluar).catch(() => null);
  if (!s || s.size < 1000) throw new Error("audio kosong");
  const d = await jalankan("ffprobe", ["-v", "error", "-protocol_whitelist", "file", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", keluar], 30_000);
  const detik = Number(d.trim());
  if (!Number.isFinite(detik) || detik <= 0) throw new Error("durasi tidak terbaca");
  if (detik > maksMenit * 60) throw new TerlaluPanjang(Math.ceil(detik / 60));
  return { file: keluar, detik };
}

export type Segmen = { mulai: number; selesai: number; teks: string };

const jam = (t: number) => {
  const ms = Math.round(t * 1000);
  const p = (n: number, w = 2) => String(n).padStart(w, "0");
  return `${p(Math.floor(ms / 3_600_000))}:${p(Math.floor(ms / 60_000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
};

/** Subtitle SRT dari segmen (kosong kalau penyedia tidak memberi segmen). */
export const keSrt = (segmen: Segmen[]) => segmen.map((s, i) => `${i + 1}\n${jam(s.mulai)} --> ${jam(s.selesai)}\n${s.teks}\n`).join("\n");
