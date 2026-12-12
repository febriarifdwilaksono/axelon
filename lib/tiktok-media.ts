// Render gambar & video TikTok di server dengan ffmpeg (dipasang di Dockerfile).
// - renderVisual: gambar 9:16 + teks yang ditempel di dalam zona aman (model gambar tidak perlu menulis teks).
// - renderVideo: adegan (gambar bergerak / klip) + teks terbakar → MP4 9:16, 4:5, 1:1.
// - ambilUrl: unduh gambar/klip/audio dari tautan pengguna dengan pelindung SSRF dan cek jenis file.
import { spawn } from "node:child_process";
import { lookup } from "node:dns/promises";
import fs from "node:fs/promises";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { TT } from "./standar-tiktok";

export type Rasio = "9:16" | "4:5" | "1:1";
export const UKURAN: Record<Rasio, { w: number; h: number; slug: string }> = {
  "9:16": { w: 1080, h: 1920, slug: "9x16" },
  "4:5": { w: 1080, h: 1350, slug: "4x5" },
  "1:1": { w: 1080, h: 1080, slug: "1x1" },
};
export type Posisi = "atas" | "tengah" | "bawah";
const FONT = path.join(process.cwd(), "assets", "fonts", "PlusJakartaSans-ExtraBold.ttf");

/** Zona aman (px) untuk ukuran tertentu. 9:16 memakai angka TikTok kasus terburuk. */
export function zonaAman(r: Rasio) {
  const { w, h } = UKURAN[r];
  if (r === "9:16") return { x0: TT.aman.kiri, x1: w - TT.aman.kanan, y0: TT.aman.atas, y1: h - TT.aman.bawah };
  return { x0: Math.round(w * 0.08), x1: Math.round(w * 0.92), y0: Math.round(h * 0.08), y1: Math.round(h * 0.85) };
}

// ---------- jenis file (magic bytes) ----------
export type Jenis = "jpg" | "png" | "webp" | "mp4" | "webm" | "mp3" | "m4a" | "wav" | "ogg";
export function jenisFile(b: Buffer): Jenis | null {
  if (b.length < 12) return null;
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") return "webp";
  if (b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WAVE") return "wav";
  if (b.toString("ascii", 4, 8) === "ftyp") return /M4A |M4B /.test(b.toString("ascii", 8, 12)) ? "m4a" : "mp4";
  if (b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3) return "webm";
  if (b.toString("ascii", 0, 3) === "ID3" || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0)) return "mp3";
  if (b.toString("ascii", 0, 4) === "OggS") return "ogg";
  return null;
}
const GAMBAR: Jenis[] = ["jpg", "png", "webp"];
const VIDEO: Jenis[] = ["mp4", "webm"];
const AUDIO: Jenis[] = ["mp3", "m4a", "wav", "ogg", "mp4"];
// Format input dipaksa (bukan ditebak ffmpeg) supaya file playlist/concat tidak bisa membaca file lokal.
const FMT: Record<Jenis, string[]> = {
  jpg: ["-f", "image2", "-c:v", "mjpeg"], png: ["-f", "image2", "-c:v", "png"], webp: ["-f", "image2", "-c:v", "webp"],
  mp4: ["-f", "mov"], m4a: ["-f", "mov"], webm: ["-f", "matroska"], mp3: ["-f", "mp3"], wav: ["-f", "wav"], ogg: ["-f", "ogg"],
};

// ---------- unduh aman ----------
function ipPrivat(ip: string) {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split(".").map(Number);
    return a === 0 || a === 10 || a === 127 || (a === 100 && b >= 64 && b <= 127) || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || a >= 224;
  }
  const x = ip.toLowerCase();
  if (x.startsWith("::ffff:")) return ipPrivat(x.slice(7));
  return x === "::1" || x === "::" || x.startsWith("fc") || x.startsWith("fd") || x.startsWith("fe8") || x.startsWith("fe9") || x.startsWith("fea") || x.startsWith("feb");
}

/** Unduh file dari tautan https publik (maks `maks` byte). Menolak alamat jaringan lokal. */
export async function ambilUrl(url: string, maks: number, boleh: "gambar" | "video" | "audio" | "media"): Promise<{ buf: Buffer; jenis: Jenis } | { error: string }> {
  let u: URL;
  try { u = new URL(url); } catch { return { error: "Tautan tidak valid." }; }
  // Tautan berbagi Google Drive → tautan unduh langsung.
  const gd = u.hostname === "drive.google.com" && u.pathname.match(/\/file\/d\/([\w-]+)/);
  if (gd) u = new URL(`https://drive.google.com/uc?export=download&id=${gd[1]}`);
  for (let lompat = 0; lompat < 4; lompat++) {
    if (u.protocol !== "https:") return { error: "Tautan harus https." };
    if (u.username || u.password || (u.port && u.port !== "443")) return { error: "Tautan tidak didukung." };
    const host = u.hostname.replace(/^\[|\]$/g, "");
    const addrs = net.isIP(host) ? [{ address: host }] : await lookup(host, { all: true }).catch(() => []);
    if (!addrs.length || addrs.some((a) => ipPrivat(a.address))) return { error: "Alamat tautan tidak diizinkan." };
    const r = await fetch(u, { redirect: "manual", signal: AbortSignal.timeout(60_000), headers: { "user-agent": "AxelonBot/1.0" } }).catch(() => null);
    if (!r) return { error: "Tautan tidak bisa dibuka." };
    if (r.status >= 300 && r.status < 400 && r.headers.get("location")) { u = new URL(r.headers.get("location")!, u); continue; }
    if (!r.ok || !r.body) return { error: `Tautan menjawab ${r.status}.` };
    if (Number(r.headers.get("content-length") ?? 0) > maks) return { error: `File terlalu besar (maks ${Math.round(maks / 1048576)} MB).` };
    const parts: Buffer[] = [];
    let n = 0;
    for await (const c of r.body as unknown as AsyncIterable<Uint8Array>) {
      n += c.length;
      if (n > maks) return { error: `File terlalu besar (maks ${Math.round(maks / 1048576)} MB).` };
      parts.push(Buffer.from(c));
    }
    const buf = Buffer.concat(parts);
    const j = jenisFile(buf);
    const ok = boleh === "gambar" ? GAMBAR : boleh === "video" ? VIDEO : boleh === "audio" ? AUDIO : [...GAMBAR, ...VIDEO];
    if (!j || !ok.includes(j)) return { error: `Jenis file tidak didukung (${boleh}: ${ok.join("/")}).` };
    return { buf, jenis: j };
  }
  return { error: "Terlalu banyak pengalihan tautan." };
}

// ---------- ffmpeg ----------
let jalan = 0;
const antri: (() => void)[] = [];
/** Satu render pada satu waktu supaya VPS kecil tidak kehabisan CPU/RAM. */
async function giliran<T>(fn: () => Promise<T>): Promise<T> {
  if (jalan >= Number(process.env.RENDER_PARALEL ?? 1)) await new Promise<void>((r) => antri.push(r));
  jalan++;
  try { return await fn(); } finally { jalan--; antri.shift()?.(); }
}
export const antrianRender = () => ({ jalan, antri: antri.length });

function ffmpeg(args: string[], batasMs = 240_000): Promise<void> {
  return new Promise((resolve, reject) => {
    const p = spawn("ffmpeg", ["-hide_banner", "-loglevel", "error", "-nostdin", "-y", ...args], { stdio: ["ignore", "ignore", "pipe"] });
    let err = "";
    p.stderr.on("data", (d) => { err = (err + d).slice(-2000); });
    const t = setTimeout(() => p.kill("SIGKILL"), batasMs);
    p.on("error", (e) => { clearTimeout(t); reject(new Error(e.message.includes("ENOENT") ? "ffmpeg belum terpasang di server" : e.message)); });
    p.on("close", (code) => { clearTimeout(t); code === 0 ? resolve() : reject(new Error(err.trim().split("\n").slice(-3).join(" ") || `ffmpeg keluar ${code}`)); });
  });
}

export async function ffmpegAda() {
  try { await ffmpeg(["-version"], 10_000); return true; } catch { return false; }
}

/** Bungkus teks jadi baris (maks `per` karakter), tanpa emoji (font tidak punya). */
export function bungkus(teks: string, per: number, maksBaris = 4) {
  const bersih = teks.replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, "").replace(/\s+/g, " ").trim();
  const baris: string[] = [];
  let cur = "";
  for (const w of bersih.split(" ")) {
    if ((cur + " " + w).trim().length > per && cur) { baris.push(cur); cur = w; } else cur = (cur + " " + w).trim();
  }
  if (cur) baris.push(cur);
  return baris.slice(0, maksBaris);
}

type GayaTeks = { ukuran: number; posisi: Posisi; warna?: string; kotak?: boolean };
/** Susun filter drawtext per baris (tiap baris file teks sendiri, jadi tanpa masalah escape). */
async function filterTeks(dir: string, id: string, teks: string, r: Rasio, g: GayaTeks, aktif?: [number, number]) {
  const z = zonaAman(r);
  const lebar = z.x1 - z.x0;
  const per = Math.max(8, Math.floor(lebar / (g.ukuran * 0.56)));
  const baris = bungkus(teks, per);
  if (!baris.length) return { filter: "", kotak: null as null | { x0: number; y0: number; x1: number; y1: number } };
  const tinggi = Math.round(g.ukuran * 1.38);
  const total = tinggi * baris.length;
  const ruang = z.y1 - z.y0;
  const y0 = g.posisi === "atas" ? z.y0 + 24 : g.posisi === "tengah" ? z.y0 + Math.round((ruang - total) / 2) : z.y1 - total - 24;
  const warna = /^#?[0-9a-f]{6}$/i.test(g.warna ?? "") ? `0x${g.warna!.replace("#", "")}@0.92` : "black@0.6";
  const en = aktif ? `:enable='between(t,${aktif[0].toFixed(2)},${aktif[1].toFixed(2)})'` : "";
  const parts: string[] = [];
  for (let i = 0; i < baris.length; i++) {
    const f = path.join(dir, `t-${id}-${i}.txt`);
    await fs.writeFile(f, baris[i]);
    parts.push(`drawtext=fontfile=${FONT}:textfile=${f}:fontsize=${g.ukuran}:fontcolor=white:x=${z.x0}+(${lebar}-text_w)/2:y=${y0 + i * tinggi}${g.kotak === false ? ":borderw=4:bordercolor=black@0.8" : `:box=1:boxcolor=${warna}:boxborderw=${Math.round(g.ukuran * 0.28)}`}${en}`);
  }
  return { filter: parts.join(","), kotak: { x0: z.x0, y0: Math.max(z.y0, y0 - Math.round(g.ukuran * 0.28)), x1: z.x1, y1: Math.min(z.y1, y0 + total) } };
}

async function tmp() { return fs.mkdtemp(path.join(os.tmpdir(), "axv-")); }

/** Gambar dasar (buffer) → JPG 1080×1920 dengan teks di zona aman. */
export async function renderVisual(base: Buffer, opt: { teks?: string; posisi?: Posisi; warna?: string; rasio?: Rasio }) {
  const j = jenisFile(base);
  if (!j || !GAMBAR.includes(j)) throw new Error("Gambar dasar tidak dikenali.");
  const r = opt.rasio ?? "9:16";
  const { w, h } = UKURAN[r];
  return giliran(async () => {
    const dir = await tmp();
    try {
      const inp = path.join(dir, `in.${j}`), out = path.join(dir, "out.jpg");
      await fs.writeFile(inp, base);
      const t = opt.teks?.trim() ? await filterTeks(dir, "v", opt.teks, r, { ukuran: r === "9:16" ? 78 : 64, posisi: opt.posisi ?? "atas", warna: opt.warna }) : { filter: "", kotak: null };
      const vf = [`scale=${w}:${h}:force_original_aspect_ratio=increase`, `crop=${w}:${h}`, "setsar=1", t.filter].filter(Boolean).join(",");
      await ffmpeg([...FMT[j], "-i", inp, "-vf", vf, "-frames:v", "1", "-q:v", "3", out], 60_000);
      return { buf: await fs.readFile(out), kotak: t.kotak, zona: zonaAman(r) };
    } finally { await fs.rm(dir, { recursive: true, force: true }); }
  });
}

export type AdeganRender = { buf: Buffer; jenis: Jenis; durasi: number; teks?: string; posisi?: Posisi };

/** Rakit adegan jadi MP4 (H.264 + AAC, 30 fps). Tanpa musik: suara dipilih pengguna saat upload. */
export async function renderVideo(adegan: AdeganRender[], rasio: Rasio[], audio?: { buf: Buffer; jenis: Jenis }, warna?: string, caption?: { teks: string; mulai: number; selesai: number }[]) {
  return giliran(async () => {
    const dir = await tmp();
    try {
      const total = adegan.reduce((a, x) => a + x.durasi, 0);
      const files: string[] = [];
      for (let i = 0; i < adegan.length; i++) {
        const f = path.join(dir, `a${i}.${adegan[i].jenis}`);
        await fs.writeFile(f, adegan[i].buf);
        files.push(f);
      }
      let audioFile: string | null = null;
      if (audio) { audioFile = path.join(dir, `vo.${audio.jenis}`); await fs.writeFile(audioFile, audio.buf); }
      const hasil = new Map<Rasio, Buffer>();
      for (const r of rasio) {
        const { w, h } = UKURAN[r];
        const args: string[] = [];
        adegan.forEach((a, i) => {
          if (GAMBAR.includes(a.jenis)) args.push("-loop", "1", "-framerate", "30", "-t", a.durasi.toFixed(2), ...FMT[a.jenis], "-i", files[i]);
          else args.push("-t", a.durasi.toFixed(2), ...FMT[a.jenis], "-i", files[i]);
        });
        if (audioFile) args.push(...FMT[audio!.jenis], "-i", audioFile);
        else args.push("-f", "lavfi", "-t", total.toFixed(2), "-i", "anullsrc=r=44100:cl=stereo");
        const chains: string[] = [];
        for (let i = 0; i < adegan.length; i++) {
          const a = adegan[i];
          const d = a.durasi.toFixed(2);
          const W = Math.round(w * 1.12 / 2) * 2, H = Math.round(h * 1.12 / 2) * 2;
          // Gambar diam diberi gerak pelan (geser kiri/kanan bergantian) supaya tidak terasa slide statis.
          const gerak = GAMBAR.includes(a.jenis)
            ? `scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},crop=${w}:${h}:x='(iw-${w})*${i % 2 ? `(1-t/${d})` : `t/${d}`}':y='(ih-${h})/2'`
            : `scale=${w}:${h}:force_original_aspect_ratio=increase,crop=${w}:${h},tpad=stop_mode=clone:stop_duration=${d},trim=duration=${d}`;
          const t = a.teks?.trim() ? await filterTeks(dir, `${r.replace(":", "")}-${i}`, a.teks, r, { ukuran: r === "9:16" ? 62 : 54, posisi: caption?.length ? "atas" : a.posisi ?? "bawah", warna }) : { filter: "" };
          chains.push(`[${i}:v]${gerak},setsar=1,fps=30,format=yuv420p${t.filter ? `,${t.filter}` : ""},setpts=PTS-STARTPTS[v${i}]`);
        }
        // Caption per kata (maks 5 kata, satu potongan di layar), mengikuti waktu voice over.
        const cap: string[] = [];
        for (const [j, c] of (caption ?? []).entries()) {
          const f = await filterTeks(dir, `${r.replace(":", "")}-c${j}`, c.teks, r, { ukuran: r === "9:16" ? 64 : 56, posisi: "bawah", kotak: false }, [c.mulai, c.selesai]);
          if (f.filter) cap.push(f.filter);
        }
        chains.push(`${adegan.map((_, i) => `[v${i}]`).join("")}concat=n=${adegan.length}:v=1:a=0${cap.length ? `[vcat];[vcat]${cap.join(",")}` : ""}[vout]`);
        const out = path.join(dir, `out-${UKURAN[r].slug}.mp4`);
        args.push(
          "-filter_complex", chains.join(";"), "-map", "[vout]", "-map", `${adegan.length}:a`,
          "-t", total.toFixed(2), "-c:v", "libx264", "-preset", "veryfast", "-crf", "22", "-maxrate", "5M", "-bufsize", "10M",
          "-pix_fmt", "yuv420p", "-r", "30", "-c:a", "aac", "-b:a", audio ? "192k" : "128k", "-ar", audio ? "48000" : "44100", "-movflags", "+faststart", "-threads", "2", out,
        );
        await ffmpeg(args, 300_000);
        hasil.set(r, await fs.readFile(out));
      }
      return hasil;
    } finally { await fs.rm(dir, { recursive: true, force: true }); }
  });
}
