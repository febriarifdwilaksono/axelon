// Voice over AI untuk platform TikTok. Pelanggan memilih sendiri sumber suaranya:
//   1) rekam sendiri (tautan audio ke rakit_video), 2) teks-ke-suara bawaan aplikasi TikTok saat upload,
//   3) Google Chirp 3 HD, 4) ElevenLabs (hanya paket berbayar: paket gratis ElevenLabs tidak boleh untuk komersial).
// Kunci API: milik pelanggan (disimpan terenkripsi aes-256-gcm di tabel kunci_suara, diisi di /app/profil),
// atau kunci platform dari env (GOOGLE_TTS_KEY / GOOGLE_TTS_SA_JSON, ELEVENLABS_API_KEY) bila admin mengisinya.
// Alur dan angka diadaptasi dari YT-Motion (suaraonline.mjs, prosodi.mjs, rantai vokal & caption per kata).
import crypto from "node:crypto";
import { spawn } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { pool } from "./db";
import { PROSODI, markupChirp, suku, type Kalimat } from "./tiktok-lafal";

export type Penyedia = "google" | "elevenlabs";
export const NAMA_PENYEDIA: Record<Penyedia, string> = { google: "Google Chirp 3 HD", elevenlabs: "ElevenLabs" };

// Suara Chirp 3 HD bahasa Indonesia (id-ID-Chirp3-HD-<Nama>).
export const CHIRP: Record<string, "pria" | "wanita"> = Object.fromEntries([
  ..."Achird Algenib Algieba Alnilam Charon Enceladus Fenrir Iapetus Orus Puck Rasalgethi Sadachbia Sadaltager Schedar Umbriel Zubenelgenubi".split(" ").map((n) => [n, "pria"] as const),
  ..."Achernar Aoede Autonoe Callirrhoe Despina Erinome Gacrux Kore Laomedeia Leda Pulcherrima Sulafat Vindemiatrix Zephyr".split(" ").map((n) => [n, "wanita"] as const),
]);
export const ELEVEN_MODEL = ["eleven_multilingual_v2", "eleven_flash_v2_5", "eleven_v3"] as const;
export type ElevenModel = (typeof ELEVEN_MODEL)[number];

// ---------- kunci (terenkripsi) ----------
function encKey() {
  const secret = process.env.SUARA_KEY_SECRET || process.env.BETTER_AUTH_SECRET || "";
  return crypto.createHash("sha256").update("axelon-suara:" + secret).digest();
}
function seal(plain: string) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv("aes-256-gcm", encKey(), iv);
  const data = Buffer.concat([c.update(plain, "utf8"), c.final()]);
  return [iv, c.getAuthTag(), data].map((b) => b.toString("base64url")).join(".");
}
function unseal(box: string) {
  const [iv, tag, data] = box.split(".").map((s) => Buffer.from(s, "base64url"));
  const d = crypto.createDecipheriv("aes-256-gcm", encKey(), iv);
  d.setAuthTag(tag);
  return Buffer.concat([d.update(data), d.final()]).toString("utf8");
}

type SA = { client_email: string; private_key: string };
function bacaSA(s: string): SA | null {
  try {
    const j = JSON.parse(s) as Partial<SA> & { type?: string };
    if (!j.client_email || !j.private_key?.includes("PRIVATE KEY")) return null;
    crypto.createPrivateKey(j.private_key); // tolak kunci privat yang tidak bisa diparse
    return { client_email: j.client_email, private_key: j.private_key };
  } catch { return null; }
}

/** Cek bentuk kunci sebelum disimpan. null = bentuk benar. */
export function cekBentukKunci(p: Penyedia, k: string): string | null {
  const v = k.trim();
  if (p === "google") {
    if (v.startsWith("{")) return bacaSA(v) ? null : "JSON akun layanan Google tidak lengkap (butuh client_email dan private_key).";
    if (v.startsWith("AQ.")) return "Kunci 'AQ.' terikat akun layanan dan ditolak Google untuk Text-to-Speech. Buat API key biasa (AIza...) atau tempel JSON akun layanan.";
    return /^AIza[0-9A-Za-z_-]{30,45}$/.test(v) ? null : "API key Google harus diawali AIza... (Google Cloud Console → APIs & Services → Credentials).";
  }
  return /^(sk_)?[0-9A-Za-z]{20,80}$/.test(v) ? null : "API key ElevenLabs tidak dikenali (ElevenLabs → Developers → API Keys).";
}

export async function simpanKunci(userId: string, p: Penyedia, kunci: string) {
  const v = kunci.trim();
  if (!v) { await pool.query(`delete from kunci_suara where user_id=$1 and penyedia=$2`, [userId, p]); return; }
  const ujung = v.startsWith("{") ? (bacaSA(v)?.client_email.split("@")[0] ?? "akun layanan") : `…${v.slice(-4)}`;
  await pool.query(
    `insert into kunci_suara (user_id, penyedia, box, ujung, updated_at) values ($1,$2,$3,$4,now())
     on conflict (user_id, penyedia) do update set box=excluded.box, ujung=excluded.ujung, updated_at=now()`,
    [userId, p, seal(v), ujung],
  );
}

/** Status kunci untuk ditampilkan (tanpa isi kunci). */
export async function statusKunci(userId: string) {
  const r = await pool.query<{ penyedia: Penyedia; ujung: string }>(`select penyedia, ujung from kunci_suara where user_id=$1`, [userId]);
  const milik = Object.fromEntries(r.rows.map((x) => [x.penyedia, x.ujung])) as Partial<Record<Penyedia, string>>;
  return {
    google: { milik: milik.google ?? null, platform: !!(process.env.GOOGLE_TTS_KEY || process.env.GOOGLE_TTS_SA_JSON) },
    elevenlabs: { milik: milik.elevenlabs ?? null, platform: !!process.env.ELEVENLABS_API_KEY },
  };
}

export type Kunci = { nilai: string; via: "pengguna" | "platform" };
/** Kunci pelanggan dulu; kalau tidak ada, kunci platform (env). */
export async function ambilKunci(userId: string, p: Penyedia): Promise<Kunci | null> {
  const r = await pool.query<{ box: string }>(`select box from kunci_suara where user_id=$1 and penyedia=$2`, [userId, p]);
  if (r.rows[0]) {
    try { return { nilai: unseal(r.rows[0].box), via: "pengguna" }; } catch { /* rahasia server berubah: anggap tidak ada */ }
  }
  const env = p === "google" ? process.env.GOOGLE_TTS_KEY || process.env.GOOGLE_TTS_SA_JSON : process.env.ELEVENLABS_API_KEY;
  return env ? { nilai: env, via: "platform" } : null;
}

// ---------- Google ----------
const tokenSA = new Map<string, { token: string; exp: number }>();
async function kepalaGoogle(kunci: string): Promise<Record<string, string>> {
  const sa = bacaSA(kunci);
  if (!sa) return { "x-goog-api-key": kunci.trim() };
  // Cache dikunci dengan hash email + kunci privat, bukan email saja: email bersifat publik,
  // jadi kunci palsu dengan email orang lain tidak boleh mendapat token milik orang itu.
  const ck = crypto.createHash("sha256").update(`${sa.client_email}\n${sa.private_key}`).digest("hex");
  const c = tokenSA.get(ck);
  if (c && c.exp > Date.now() + 60_000) return { authorization: `Bearer ${c.token}` };
  const now = Math.floor(Date.now() / 1000);
  const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const body = `${b64({ alg: "RS256", typ: "JWT" })}.${b64({ iss: sa.client_email, scope: "https://www.googleapis.com/auth/cloud-platform", aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600 })}`;
  const sig = crypto.createSign("RSA-SHA256").update(body).sign(sa.private_key).toString("base64url");
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST", signal: AbortSignal.timeout(20_000),
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${body}.${sig}` }),
  });
  const j = (await r.json().catch(() => ({}))) as { access_token?: string; expires_in?: number; error_description?: string };
  if (!j.access_token) throw new Error(`Login akun layanan Google gagal: ${j.error_description ?? r.status}`);
  tokenSA.set(ck, { token: j.access_token, exp: Date.now() + (j.expires_in ?? 3600) * 1000 });
  return { authorization: `Bearer ${j.access_token}` };
}

async function pesanGagal(r: Response, siapa: string) {
  const t = await r.text().catch(() => "");
  let m = t;
  try { const j = JSON.parse(t) as { error?: { message?: string }; detail?: { message?: string } | string }; m = j.error?.message ?? (typeof j.detail === "string" ? j.detail : j.detail?.message) ?? t; } catch { /* teks biasa */ }
  if (r.status === 401 || r.status === 403) return `${siapa} menolak kunci (${r.status}): ${m.slice(0, 200)}. Periksa kunci & API Text-to-Speech sudah diaktifkan.`;
  if (r.status === 429) return `${siapa}: kuota/batas permintaan habis (429).`;
  return `${siapa} gagal (${r.status}): ${m.slice(0, 200)}`;
}

async function ucapGoogle(k: Kalimat, suara: string, tempo: number, kunci: string): Promise<Buffer> {
  const laju = Math.min(2, Math.max(0.25, +(tempo * PROSODI[k.nada].laju).toFixed(2)));
  const kirim = async (input: { markup: string } | { text: string }) => fetch("https://texttospeech.googleapis.com/v1/text:synthesize", {
    method: "POST", signal: AbortSignal.timeout(45_000),
    headers: { ...(await kepalaGoogle(kunci)), "content-type": "application/json" },
    body: JSON.stringify({ input, voice: { languageCode: "id-ID", name: `id-ID-Chirp3-HD-${suara}` }, audioConfig: { audioEncoding: "LINEAR16", sampleRateHertz: 24000, speakingRate: laju } }),
  });
  let r = await kirim({ markup: markupChirp(k.ucap, k.nada) });
  // Markup [pause] belum diterima semua suara/region: ulang dengan teks polos.
  if (r.status === 400) r = await kirim({ text: k.ucap.replace(/\[pause[^\]]*\]\s*/g, "") });
  if (!r.ok) throw new Error(await pesanGagal(r, "Google"));
  const j = (await r.json()) as { audioContent?: string };
  if (!j.audioContent) throw new Error("Google tidak mengirim audio.");
  return Buffer.from(j.audioContent, "base64"); // WAV (LINEAR16 + header)
}

export async function daftarSuaraGoogle() {
  return Object.entries(CHIRP).map(([nama, jenis]) => ({ id: nama, nama, jenis }));
}

// ---------- ElevenLabs ----------
const paketCek = new Map<string, { ok: boolean; tier: string; exp: number }>();
/** Paket gratis ElevenLabs = non-komersial (wajib atribusi), jadi ditolak untuk konten jualan. */
export async function cekPaketEleven(kunci: string) {
  const h = crypto.createHash("sha256").update(kunci).digest("hex");
  const c = paketCek.get(h);
  if (c && c.exp > Date.now()) return c;
  const r = await fetch("https://api.elevenlabs.io/v1/user/subscription", { headers: { "xi-api-key": kunci.trim() }, signal: AbortSignal.timeout(20_000) });
  if (!r.ok) throw new Error(await pesanGagal(r, "ElevenLabs"));
  const j = (await r.json()) as { tier?: string };
  const tier = String(j.tier ?? "unknown");
  const out = { ok: tier !== "free", tier, exp: Date.now() + 3600_000 };
  paketCek.set(h, out);
  return out;
}

export async function daftarSuaraEleven(kunci: string) {
  const r = await fetch("https://api.elevenlabs.io/v1/voices", { headers: { "xi-api-key": kunci.trim() }, signal: AbortSignal.timeout(20_000) });
  if (!r.ok) throw new Error(await pesanGagal(r, "ElevenLabs"));
  const j = (await r.json()) as { voices?: { voice_id: string; name: string; category?: string; labels?: Record<string, string> }[] };
  return (j.voices ?? []).slice(0, 60).map((v) => ({ id: v.voice_id, nama: v.name, jenis: [v.labels?.gender, v.labels?.accent, v.labels?.age, v.category].filter(Boolean).join(", ") }));
}

function wavDariPcm(pcm: Buffer, rate = 24000) {
  const h = Buffer.alloc(44);
  h.write("RIFF", 0); h.writeUInt32LE(36 + pcm.length, 4); h.write("WAVE", 8); h.write("fmt ", 12);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(rate, 24);
  h.writeUInt32LE(rate * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write("data", 36); h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}

async function ucapEleven(k: Kalimat, suara: string, tempo: number, model: ElevenModel, kunci: string, seed: number): Promise<Buffer> {
  const P = PROSODI[k.nada];
  const polos = k.ucap.replace(/\[pause short\]\s*/g, ", ").replace(/\[pause[^\]]*\]\s*/g, "... ").replace(/,\s*,/g, ",");
  const v3 = model === "eleven_v3";
  const body: Record<string, unknown> = {
    text: v3 && P.tag ? `${P.tag} ${polos}` : polos,
    model_id: model, seed,
    voice_settings: v3
      ? { stability: 0.5, similarity_boost: 0.75 }
      : { stability: P.stab, similarity_boost: 0.75, style: P.gaya, use_speaker_boost: true, speed: Math.min(1.2, Math.max(0.7, +(tempo * P.laju).toFixed(2))) },
  };
  if (model === "eleven_flash_v2_5") body.language_code = "id";
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(suara)}?output_format=pcm_24000`, {
    method: "POST", signal: AbortSignal.timeout(60_000),
    headers: { "xi-api-key": kunci.trim(), "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!r.ok) throw new Error(await pesanGagal(r, "ElevenLabs"));
  return wavDariPcm(Buffer.from(await r.arrayBuffer()));
}

// ---------- ffmpeg ----------
function ff(args: string[], input?: Buffer, batasMs = 120_000): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const p = spawn("ffmpeg", ["-hide_banner", "-loglevel", "error", "-nostdin", "-y", ...args], { stdio: ["pipe", "pipe", "pipe"] });
    const out: Buffer[] = [];
    let err = "";
    p.stdout.on("data", (d: Buffer) => out.push(d));
    p.stderr.on("data", (d) => { err = (err + d).slice(-2000); });
    const t = setTimeout(() => p.kill("SIGKILL"), batasMs);
    p.on("error", (e) => { clearTimeout(t); reject(new Error(e.message.includes("ENOENT") ? "ffmpeg belum terpasang di server" : e.message)); });
    p.on("close", (code) => { clearTimeout(t); code === 0 ? resolve(Buffer.concat(out)) : reject(new Error(err.trim().split("\n").slice(-3).join(" ") || `ffmpeg keluar ${code}`)); });
    p.stdin.on("error", () => {});
    if (input) p.stdin.end(input); else p.stdin.end();
  });
}
const RATE = 48000; // PCM s16le mono: 2 byte per sampel

/** Satu kalimat: buang diam di ujung, saring dengung rendah, samakan keras suara per nada → PCM 48 kHz mono. */
async function rapikanKalimat(wav: Buffer, vol: number) {
  const trim = "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05";
  return ff(["-i", "pipe:0", "-af", `highpass=f=80,${trim},areverse,${trim},areverse,loudnorm=I=${-16 + vol}:TP=-1.5:LRA=7,aresample=${RATE}`, "-ac", "1", "-f", "s16le", "-acodec", "pcm_s16le", "pipe:1"], wav);
}

export type Waktu = { teks: string; mulai: number; akhir: number };
export type HasilSuara = { audio: Buffer; durasi: number; kalimat: (Waktu & { nada: string })[]; potongan: Waktu[] };

/** Potongan caption: maks 5 kata, satu baris, putus di tanda baca; waktu kata dibagi menurut suku kata. */
export function potongCaption(kalimat: (Waktu & { nada?: string })[], maksKata = 5): Waktu[] {
  const out: Waktu[] = [];
  for (const k of kalimat) {
    const kata = k.teks.split(/\s+/).filter(Boolean);
    if (!kata.length) continue;
    const bobot = kata.map(suku);
    const total = bobot.reduce((a, b) => a + b, 0);
    let t = k.mulai, buf: string[] = [], awal = k.mulai;
    kata.forEach((w, i) => {
      if (!buf.length) awal = t;
      buf.push(w);
      t += ((k.akhir - k.mulai) * bobot[i]) / total;
      if (buf.length >= maksKata || /[,.!?;:…—]$/.test(w) || i === kata.length - 1) { out.push({ teks: buf.join(" "), mulai: +awal.toFixed(2), akhir: +t.toFixed(2) }); buf = []; }
    });
  }
  return out;
}

export type OpsiSuara = { penyedia: Penyedia; suara: string; tempo: number; kunci: string; model?: ElevenModel; seed?: number };

/** Kalimat → voice over utuh (M4A AAC) + waktu tiap kalimat & potongan caption. */
export async function buatSuara(kalimat: Kalimat[], o: OpsiSuara): Promise<HasilSuara> {
  const pcm: Buffer[] = [];
  const waktu: (Waktu & { nada: string })[] = [];
  let t = 0.15; // napas kecil sebelum kalimat pertama
  pcm.push(Buffer.alloc(Math.round(0.15 * RATE) * 2));
  const seed = o.seed ?? Math.floor(Math.random() * 1e6);
  for (const [i, k] of kalimat.entries()) {
    const wav = o.penyedia === "google" ? await ucapGoogle(k, o.suara, o.tempo, o.kunci) : await ucapEleven(k, o.suara, o.tempo, o.model ?? "eleven_multilingual_v2", o.kunci, seed);
    const raw = await rapikanKalimat(wav, PROSODI[k.nada].vol);
    const d = raw.length / 2 / RATE;
    waktu.push({ teks: k.tampil, mulai: +t.toFixed(2), akhir: +(t + d).toFixed(2), nada: k.nada });
    pcm.push(raw);
    t += d;
    if (i < kalimat.length - 1) { const j = PROSODI[k.nada].jeda; pcm.push(Buffer.alloc(Math.round(j * RATE) * 2)); t += j; }
  }
  pcm.push(Buffer.alloc(Math.round(0.3 * RATE) * 2)); t += 0.3;
  // Rantai vokal: de-esser, kompresor lembut, target -16 LUFS (TikTok menyamakan ke ± -14), batas puncak.
  // M4A butuh keluaran yang bisa di-seek (moov di depan), jadi lewat file sementara.
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "axs-"));
  let audio: Buffer;
  try {
    const out = path.join(dir, "vo.m4a");
    await ff([
      "-f", "s16le", "-ar", String(RATE), "-ac", "1", "-i", "pipe:0",
      "-af", "deesser=i=0.4,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=140:makeup=2,afade=t=in:d=0.05,loudnorm=I=-16:TP=-1.5:LRA=7,aresample=44100",
      "-ac", "1", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", "-f", "ipod", out,
    ], Buffer.concat(pcm), 180_000);
    audio = await fs.readFile(out);
  } finally { await fs.rm(dir, { recursive: true, force: true }); }
  return { audio, durasi: +t.toFixed(2), kalimat: waktu, potongan: potongCaption(waktu) };
}
