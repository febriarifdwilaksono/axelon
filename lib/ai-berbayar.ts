// KHUSUS SERVER. Layanan AI berbayar koin untuk pelanggan yang tidak punya ChatGPT/Claude:
// - Asisten AI (chat teks)  - Transkrip video/audio.
// Penyedia internal: DeepInfra (OpenAI-compatible). Jangan tampilkan nama penyedia ke pelanggan.
// Mati otomatis kalau DEEPINFRA_API_KEY kosong.
import { spawn } from "node:child_process";
import { mkdtemp, rm, stat, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

const DI = process.env.DEEPINFRA_BASE_URL || "https://api.deepinfra.com/v1/openai";
const kunci = () => process.env.DEEPINFRA_API_KEY || "";
export const aiBerbayarAktif = () => !!kunci();

const angka = (v: string | undefined, d: number) => {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : d;
};

// Harga (koin, 1 koin = Rp1). Modal acuan Des 2026 (kurs ~Rp17.000):
// - Chat Llama-3.3-70B-Turbo: $0,10 masuk / $0,32 keluar per 1 juta token -> rata-rata < Rp4 per 1.000 token.
// - Transkrip whisper-large-v3-turbo: $0,0002/menit -> < Rp4/menit (plus CPU VPS untuk ambil audio).
// Aturan owner: untung minimal 100% dari modal. Ganti model lebih mahal = naikkan harga lewat env.
export const HARGA_AI = {
  tanyaPer1k: angka(process.env.KOIN_TANYA_PER_1K, 8),
  tanyaMin: angka(process.env.KOIN_TANYA_MIN, 10),
  transkripPerMenit: angka(process.env.KOIN_TRANSKRIP_PER_MENIT, 30),
  transkripMaksMenit: angka(process.env.TRANSKRIP_MAKS_MENIT, 60),
  transkripMaksMb: angka(process.env.TRANSKRIP_MAKS_MB, 300),
};

// ---------- Chat ----------
export type Pesan = { role: "user" | "assistant"; content: string };
export type HasilChat = { teks: string; token: number } | { error: string; status: number };

export async function chat(system: string, pesan: Pesan[], maxToken: number): Promise<HasilChat> {
  const res = await fetch(`${DI}/chat/completions`, {
    method: "POST",
    headers: { authorization: `Bearer ${kunci()}`, "content-type": "application/json" },
    body: JSON.stringify({
      model: process.env.DEEPINFRA_LLM_MODEL || "meta-llama/Llama-3.3-70B-Instruct-Turbo",
      messages: [{ role: "system", content: system }, ...pesan],
      max_tokens: maxToken,
      temperature: 0.7,
    }),
    signal: AbortSignal.timeout(110_000),
  }).catch(() => null);
  if (!res) return { error: "Asisten AI tidak bisa dihubungi, coba lagi.", status: 502 };
  const j = (await res.json().catch(() => null)) as {
    choices?: { message?: { content?: string } }[];
    usage?: { prompt_tokens?: number; completion_tokens?: number; total_tokens?: number };
    error?: unknown;
    detail?: unknown;
  } | null;
  const teks = j?.choices?.[0]?.message?.content?.trim();
  if (!res.ok || !teks) {
    console.error("ai chat error", res.status, JSON.stringify(j?.error ?? j?.detail ?? j).slice(0, 400));
    return { error: res.status === 429 ? "Asisten AI sedang ramai, coba sebentar lagi." : "Asisten AI gagal menjawab, coba lagi.", status: 502 };
  }
  const u = j?.usage;
  const token = Number(u?.total_tokens ?? (u?.prompt_tokens ?? 0) + (u?.completion_tokens ?? 0)) || 0;
  return { teks, token };
}

export const koinTanya = (token: number) => Math.max(HARGA_AI.tanyaMin, Math.ceil((token / 1000) * HARGA_AI.tanyaPer1k));

// ---------- Transkrip ----------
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

// Satu ekstraksi audio pada satu waktu supaya VPS kecil tidak kehabisan CPU.
let jalan = 0;
const antri: (() => void)[] = [];
async function giliran<T>(fn: () => Promise<T>): Promise<T> {
  if (jalan >= 1) await new Promise<void>((r) => antri.push(r));
  jalan++;
  try { return await fn(); } finally { jalan--; antri.shift()?.(); }
}

export async function folderSementara() {
  return mkdtemp(path.join(tmpdir(), "transkrip-"));
}
export async function hapusFolder(dir: string) {
  await rm(dir, { recursive: true, force: true }).catch(() => {});
}

/** Ambil audio mono 16 kHz (mp3 32 kbps, ~14 MB/jam) dari video/audio, lalu ukur durasinya (detik). */
export async function siapkanAudio(dir: string, masuk: string): Promise<{ file: string; detik: number }> {
  const keluar = path.join(dir, "audio.mp3");
  await giliran(() =>
    jalankan("ffmpeg", ["-hide_banner", "-loglevel", "error", "-nostdin", "-y", "-i", masuk, "-vn", "-ac", "1", "-ar", "16000", "-b:a", "32k", "-f", "mp3", keluar], 600_000),
  );
  const s = await stat(keluar).catch(() => null);
  if (!s || s.size < 1000) throw new Error("audio kosong");
  const d = await jalankan("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", keluar], 30_000);
  const detik = Number(d.trim());
  if (!Number.isFinite(detik) || detik <= 0) throw new Error("durasi tidak terbaca");
  return { file: keluar, detik };
}

export const koinTranskrip = (detik: number) => Math.max(1, Math.ceil(detik / 60)) * HARGA_AI.transkripPerMenit;

export type Segmen = { mulai: number; selesai: number; teks: string };
export type HasilTranskrip = { teks: string; segmen: Segmen[] } | { error: string };

export async function transkrip(file: string, bahasa: string): Promise<HasilTranskrip> {
  const buf = await readFile(file);
  const fd = new FormData();
  fd.append("file", new Blob([new Uint8Array(buf)], { type: "audio/mpeg" }), "audio.mp3");
  fd.append("model", process.env.DEEPINFRA_STT_MODEL || "openai/whisper-large-v3-turbo");
  fd.append("response_format", "verbose_json");
  if (bahasa && bahasa !== "auto") fd.append("language", bahasa);
  const res = await fetch(`${DI}/audio/transcriptions`, {
    method: "POST",
    headers: { authorization: `Bearer ${kunci()}` },
    body: fd,
    signal: AbortSignal.timeout(600_000),
  }).catch(() => null);
  if (!res) return { error: "jaringan" };
  const j = (await res.json().catch(() => null)) as { text?: string; segments?: { start?: number; end?: number; text?: string }[]; error?: unknown; detail?: unknown } | null;
  if (!res.ok || typeof j?.text !== "string") {
    console.error("ai transkrip error", res.status, JSON.stringify(j?.error ?? j?.detail ?? j).slice(0, 400));
    return { error: `kode ${res.status}` };
  }
  const segmen = (j.segments ?? [])
    .filter((s) => typeof s.text === "string" && s.text.trim())
    .map((s) => ({ mulai: Number(s.start) || 0, selesai: Number(s.end) || 0, teks: String(s.text).trim() }));
  return { teks: j.text.trim(), segmen };
}

const jam = (t: number) => {
  const ms = Math.round(t * 1000);
  const p = (n: number, w = 2) => String(n).padStart(w, "0");
  return `${p(Math.floor(ms / 3_600_000))}:${p(Math.floor(ms / 60_000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
};

/** Subtitle SRT dari segmen (kosong kalau penyedia tidak memberi segmen). */
export function keSrt(segmen: Segmen[]) {
  return segmen.map((s, i) => `${i + 1}\n${jam(s.mulai)} --> ${jam(s.selesai)}\n${s.teks}\n`).join("\n");
}
