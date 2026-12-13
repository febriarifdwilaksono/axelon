// KHUSUS SERVER. Klien Vast.ai Serverless (GPU sewaan per detik) untuk model open-source, mis. Wan 2.2 image-to-video.
// Nama penyedia tidak boleh sampai ke pelanggan: pesan error di sini hanya untuk log admin.
//
// Alur (sama dengan vastai-sdk resmi, github.com/vast-ai/vast-sdk vastai/serverless/client):
//  1. GET  console.vast.ai/api/v0/endptjobs/?client_id=me (kunci akun)  -> cari endpoint by nama -> kunci endpoint
//  2. POST run.vast.ai/route/ {endpoint, api_key, cost, request_idx}     -> url worker + tanda tangan (auth_data)
//     Belum ada worker siap (scale-to-zero / sedang bangun) -> ulangi dengan request_idx yang sama.
//  3. POST <url worker>/generate/sync {auth_data, payload}               -> hasil ComfyUI (output base64)
// Sertifikat worker ditandatangani CA milik Vast sendiri, jadi panggilan ke worker memakai CA itu (bukan CA umum).
import http from "node:http";
import https from "node:https";
import { saklarNyala } from "./saklar";

const WEB = process.env.VAST_WEB_URL || "https://console.vast.ai";
const RUN = process.env.VAST_RUN_URL || "https://run.vast.ai";
const CA_URL = process.env.VAST_CA_URL || "https://console.vast.ai/static/jvastai_root.cer";

// Worker gabungan (disarankan): satu endpoint ComfyUI berisi Wan 2.2 (klip) + node VoxCPM2 (suara), env VAST_ENDPOINT_GPU.
// Dua jenis pekerjaan memakai worker yang sama, jadi kalau ada 2 worker keduanya saling cadangan. Kalau VAST_ENDPOINT_GPU
// kosong, dipakai endpoint lama terpisah (VAST_ENDPOINT_KLIP = Comfy klip, VAST_ENDPOINT_SUARA = vLLM-Omni suara).
const endpointGpu = () => process.env.VAST_ENDPOINT_GPU || "";
const endpointKlip = () => endpointGpu() || process.env.VAST_ENDPOINT_KLIP || "";
const endpointSuara = () => endpointGpu() || process.env.VAST_ENDPOINT_SUARA || "";

/** Klip Wan 2.2: aktif kalau kunci + endpoint diisi DAN saklar admin nyala. */
export function vastAktif() {
  return !!(process.env.VAST_API_KEY && endpointKlip()) && saklarNyala("gpu:klip");
}
/** Suara (VoxCPM 2) di GPU sendiri: aktif kalau kunci akun + nama endpoint suara diisi DAN saklar admin nyala. */
export function vastSuaraAktif() {
  return !!(process.env.VAST_API_KEY && endpointSuara()) && saklarNyala("gpu:suara");
}
/** Untuk admin: kunci/endpoint sudah diisi di env? */
export const vastSiap = { klip: () => !!(process.env.VAST_API_KEY && endpointKlip()), suara: () => !!(process.env.VAST_API_KEY && endpointSuara()), gabung: () => !!endpointGpu() };

let caPem: string | null = null;
async function caVast() {
  if (caPem) return caPem;
  const r = await fetch(CA_URL, { signal: AbortSignal.timeout(15_000) });
  if (!r.ok) throw new Error(`CA vast ${r.status}`);
  const buf = Buffer.from(await r.arrayBuffer());
  const s = buf.toString("utf8");
  caPem = s.includes("-----BEGIN") ? s : `-----BEGIN CERTIFICATE-----\n${buf.toString("base64").match(/.{1,64}/g)!.join("\n")}\n-----END CERTIFICATE-----\n`;
  return caPem;
}

const kunciEndpoint = new Map<string, { key: string; waktu: number }>();
async function kunciDari(nama: string) {
  const c = kunciEndpoint.get(nama);
  if (c && Date.now() - c.waktu < 24 * 3600_000) return c.key;
  const r = await fetch(`${WEB}/api/v0/endptjobs/?client_id=me`, {
    headers: { authorization: `Bearer ${process.env.VAST_API_KEY}` },
    signal: AbortSignal.timeout(20_000),
  });
  const j = (await r.json().catch(() => null)) as { results?: { endpoint_name?: string; name?: string; api_key?: string }[] } | null;
  const e = j?.results?.find((x) => (x.endpoint_name ?? x.name) === nama);
  if (!e?.api_key) throw new Error(`endpoint "${nama}" tidak ditemukan (HTTP ${r.status})`);
  kunciEndpoint.set(nama, { key: e.api_key, waktu: Date.now() });
  return e.api_key;
}

type Rute = { url?: string; request_idx?: number; status?: unknown; [k: string]: unknown };
async function rute(nama: string, key: string, cost: number, idx: number): Promise<Rute> {
  const r = await fetch(`${RUN}/route/`, {
    method: "POST",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({ endpoint: nama, api_key: key, cost, request_idx: idx, replay_timeout: 60 }),
    signal: AbortSignal.timeout(15_000),
  });
  if (r.status === 401) kunciEndpoint.delete(nama);
  if (!r.ok) throw new Error(`route HTTP ${r.status}: ${(await r.text().catch(() => "")).slice(0, 200)}`);
  return (await r.json()) as Rute;
}

type JawabWorker = { status: number; json: unknown; buf: Buffer; jenis: string };
function postWorker(url: string, body: unknown, ca: string, batasMs: number): Promise<JawabWorker> {
  return new Promise((resolve, reject) => {
    const data = Buffer.from(JSON.stringify(body));
    const u = new URL(url);
    const req = (u.protocol === "https:" ? https.request : http.request)(
      u,
      { method: "POST", ca, headers: { "content-type": "application/json", "content-length": data.length }, timeout: batasMs },
      (res) => {
        const parts: Buffer[] = [];
        res.on("data", (c: Buffer) => parts.push(c));
        res.on("end", () => {
          const buf = Buffer.concat(parts);
          const jenis = String(res.headers["content-type"] ?? "");
          let json: unknown = null;
          // Rute audio (/v1/audio/speech) membalas byte audio, bukan JSON.
          if (!/^audio\//.test(jenis)) {
            const s = buf.toString("utf8");
            try { json = JSON.parse(s); } catch { json = { raw: s.slice(0, 300) }; }
          }
          resolve({ status: res.statusCode ?? 0, json, buf, jenis });
        });
      },
    );
    req.on("timeout", () => req.destroy(new Error("worker timeout")));
    req.on("error", reject);
    req.end(data);
  });
}

export type HasilVast = { ok: true; json: unknown; buf: Buffer; jenis: string; detikGpu: number | null; detikTotal: number } | { ok: false; pesan: string };

/** Kirim satu permintaan ke endpoint serverless. Menunggu worker bangun (cold start) sampai `tungguMaksMs`. */
export async function mintaVast(nama: string, rutePath: string, payload: unknown, opsi: { cost?: number; tungguMaksMs?: number; kerjaMaksMs?: number } = {}): Promise<HasilVast> {
  const mulai = Date.now();
  const tungguMaks = opsi.tungguMaksMs ?? 15 * 60_000;
  const kerjaMaks = opsi.kerjaMaksMs ?? 10 * 60_000;
  try {
    const [key, ca] = await Promise.all([kunciDari(nama), caVast()]);
    let idx = 0;
    for (let coba = 0; coba < 3; coba++) {
      let r = await rute(nama, key, opsi.cost ?? 100, idx);
      idx = r.request_idx ?? idx;
      let jeda = 2000;
      while (!r.url) {
        if (Date.now() - mulai > tungguMaks) return { ok: false, pesan: `worker tidak siap dalam ${Math.round(tungguMaks / 60000)} menit (status ${JSON.stringify(r.status ?? null).slice(0, 120)})` };
        await new Promise((s) => setTimeout(s, jeda));
        jeda = Math.min(jeda * 1.5, 15_000);
        r = await rute(nama, key, opsi.cost ?? 100, idx);
        idx = r.request_idx ?? idx;
      }
      const mulaiKerja = Date.now();
      const res: JawabWorker = await postWorker(new URL(rutePath, r.url).toString(), { auth_data: r, session_id: null, payload }, ca, kerjaMaks).catch((e: Error) => ({ status: 0, json: { error: e.message }, buf: Buffer.alloc(0), jenis: "" }));
      if (res.status >= 200 && res.status < 300) {
        const t = (res.json as { timings?: { generation_ms?: number } } | null)?.timings;
        const detikGpu = t?.generation_ms ? t.generation_ms / 1000 : (Date.now() - mulaiKerja) / 1000;
        return { ok: true, json: res.json, buf: res.buf, jenis: res.jenis, detikGpu, detikTotal: (Date.now() - mulai) / 1000 };
      }
      // Worker hilang / sibuk (503, 429, koneksi putus) -> rute ulang ke worker lain.
      if (res.status === 0 || res.status === 429 || res.status >= 500) {
        console.error("vast worker", res.status, JSON.stringify(res.json).slice(0, 300));
        continue;
      }
      return { ok: false, pesan: `worker HTTP ${res.status}: ${JSON.stringify(res.json).slice(0, 300)}` };
    }
    return { ok: false, pesan: "worker gagal 3x" };
  } catch (e) {
    return { ok: false, pesan: (e as Error).message.slice(0, 300) };
  }
}

// ---------------- Wan 2.2 image-to-video (14B fp8 + LoRA 4 langkah lightx2v) ----------------
// Workflow API ComfyUI, diratakan dari template resmi Comfy-Org "video_wan2_2_14B_i2v" (versi 4 langkah).
// Patokan template di RTX 4090 24GB: 640x640, 81 frame (5 dtk @16fps) ≈ 71-97 detik.
export const WAN_UKURAN: Record<string, [number, number]> = {
  "480p": [480, 832],
  "576p": [576, 1024],
  "720p": [720, 1280],
};

export function workflowWanI2V(o: { prompt: string; gambarUrl: string; ukuran?: string; detik?: number; vertikal?: boolean }) {
  const [a, b] = WAN_UKURAN[o.ukuran ?? ""] ?? WAN_UKURAN["576p"];
  const [w, h] = o.vertikal === false ? [b, a] : [a, b];
  const frame = Math.round((o.detik ?? 5) * 16) + 1;
  const NEG = "色调艳丽，过曝，静态，细节模糊不清，字幕，风格，作品，画作，画面，静止，整体发灰，最差质量，低质量，JPEG压缩残留，丑陋的，残缺的，多余的手指，画得不好的手部，画得不好的脸部，畸形的，毁容的，形态畸形的肢体，手指融合，静止不动的画面，杂乱的背景，三条腿，背景人很多，倒着走，裸露，NSFW";
  return {
    "84": { class_type: "CLIPLoader", inputs: { clip_name: "umt5_xxl_fp8_e4m3fn_scaled.safetensors", type: "wan", device: "default" } },
    "89": { class_type: "CLIPTextEncode", inputs: { text: NEG, clip: ["84", 0] } },
    "93": { class_type: "CLIPTextEncode", inputs: { text: o.prompt, clip: ["84", 0] } },
    "90": { class_type: "VAELoader", inputs: { vae_name: "wan_2.1_vae.safetensors" } },
    "95": { class_type: "UNETLoader", inputs: { unet_name: "wan2.2_i2v_high_noise_14B_fp8_scaled.safetensors", weight_dtype: "default" } },
    "96": { class_type: "UNETLoader", inputs: { unet_name: "wan2.2_i2v_low_noise_14B_fp8_scaled.safetensors", weight_dtype: "default" } },
    "101": { class_type: "LoraLoaderModelOnly", inputs: { lora_name: "wan2.2_i2v_lightx2v_4steps_lora_v1_high_noise.safetensors", strength_model: 1, model: ["95", 0] } },
    "102": { class_type: "LoraLoaderModelOnly", inputs: { lora_name: "wan2.2_i2v_lightx2v_4steps_lora_v1_low_noise.safetensors", strength_model: 1, model: ["96", 0] } },
    "104": { class_type: "ModelSamplingSD3", inputs: { shift: 5, model: ["101", 0] } },
    "103": { class_type: "ModelSamplingSD3", inputs: { shift: 5, model: ["102", 0] } },
    // URL di input dipindai & diunduh otomatis oleh comfyui-api-wrapper sebelum dijalankan.
    "97": { class_type: "LoadImage", inputs: { image: o.gambarUrl, upload: "image" } },
    "98": { class_type: "WanImageToVideo", inputs: { width: w, height: h, length: frame, batch_size: 1, positive: ["93", 0], negative: ["89", 0], vae: ["90", 0], start_image: ["97", 0] } },
    "86": { class_type: "KSamplerAdvanced", inputs: { add_noise: "enable", noise_seed: "__RANDOM_INT__", steps: 4, cfg: 1, sampler_name: "euler", scheduler: "simple", start_at_step: 0, end_at_step: 2, return_with_leftover_noise: "enable", model: ["104", 0], positive: ["98", 0], negative: ["98", 1], latent_image: ["98", 2] } },
    "85": { class_type: "KSamplerAdvanced", inputs: { add_noise: "disable", noise_seed: 0, steps: 4, cfg: 1, sampler_name: "euler", scheduler: "simple", start_at_step: 2, end_at_step: 10000, return_with_leftover_noise: "disable", model: ["103", 0], positive: ["98", 0], negative: ["98", 1], latent_image: ["86", 0] } },
    "87": { class_type: "VAEDecode", inputs: { samples: ["85", 0], vae: ["90", 0] } },
    "94": { class_type: "CreateVideo", inputs: { fps: 16, images: ["87", 0] } },
    "108": { class_type: "SaveVideo", inputs: { filename_prefix: "video/axelon", format: "mp4", codec: "h264", video: ["94", 0] } },
  };
}

/** Buat klip Wan 2.2 dari gambar. Mengembalikan MP4 (Buffer) atau pesan gagal (untuk log admin). */
export async function klipWan(prompt: string, gambarUrl: string): Promise<{ mp4: Buffer; detikGpu: number | null; detikTotal: number } | { error: string }> {
  const nama = endpointKlip();
  const r = await mintaVast(nama, "/generate/sync", {
    input: { workflow_json: workflowWanI2V({ prompt, gambarUrl, ukuran: process.env.VAST_KLIP_UKURAN || "576p" }), return_outputs_as_base64: true },
  }, { cost: 10000, tungguMaksMs: Number(process.env.VAST_KLIP_TUNGGU_MENIT ?? 25) * 60_000 });
  // 25 menit: biasanya ada 1 worker tidur (bangun ±1-3 menit), tapi kalau GPU host-nya sedang disewa orang lain
  // Vast membuat worker baru yang harus mengunduh model ±37 GB (bisa >15 menit).
  if (!r.ok) return { error: r.pesan };
  const j = r.json as { status?: string; message?: string; output?: { data?: string; mimetype?: string; filename?: string; error?: string }[] };
  if (j.status && j.status !== "completed") return { error: `status ${j.status}: ${String(j.message ?? "").slice(0, 200)}` };
  const o = j.output?.find((x) => x.data && (/video/.test(x.mimetype ?? "") || /\.(mp4|webm)$/i.test(x.filename ?? "")));
  if (!o?.data) return { error: `output kosong ${JSON.stringify(j.output ?? []).slice(0, 200)}` };
  return { mp4: Buffer.from(o.data, "base64"), detikGpu: r.detikGpu, detikTotal: r.detikTotal };
}

// ---------------- Suara VoxCPM 2 ----------------
// Bahasa Indonesia didukung (30 bahasa). Suara dirancang dari deskripsi; supaya suara SAMA di semua kalimat, deskripsi dipakai
// untuk membuat rekaman acuan, lalu tiap kalimat meniru rekaman acuan itu.
// Dua jalur:
//  - Worker gabungan (VAST_ENDPOINT_GPU): workflow ComfyUI node ComfyUI-VoxCPM2. VoxCPM2_TTS (deskripsi + kalimat acuan, seed tetap)
//    -> VoxCPM2_Clone (meniru acuan, transkrip acuan diberikan) -> SaveAudio. Input node acuan selalu sama, jadi ComfyUI
//    menyimpan hasilnya di cache dan acuan hanya dibuat sekali per worker; seed tetap membuat suara sama di worker lain.
//  - Endpoint lama (VAST_ENDPOINT_SUARA): vLLM-Omni rute OpenAI /v1/audio/speech dengan ref_audio.
const MODEL_SUARA = () => process.env.VAST_SUARA_MODEL || "openbmb/VoxCPM2";
const KALIMAT_ACUAN = "Halo semuanya, selamat datang lagi. Hari ini aku mau berbagi cerita singkat yang semoga bermanfaat buat kamu.";
const SEED_ACUAN = 20251213;

export function workflowVoxCPM2(teks: string, deskripsi: string) {
  const umum = { model_name: "VoxCPM2", lora_name: "None", cfg_value: 2.0, inference_timesteps: 10, max_tokens: 4096, normalize_text: true, force_offload: false, dtype: "auto", device: "cuda", torch_compile: false };
  return {
    "1": { class_type: "VoxCPM2_TTS", inputs: { ...umum, voice_description: deskripsi, text: KALIMAT_ACUAN, seed: SEED_ACUAN } },
    "2": { class_type: "VoxCPM2_Clone", inputs: { ...umum, reference_audio: ["1", 0], prompt_text: KALIMAT_ACUAN, voice_description: "", text: teks, seed: SEED_ACUAN, enable_denoiser: false, enable_asr: false, retry_max_attempts: 3, retry_threshold: 6.0 } },
    "3": { class_type: "SaveAudio", inputs: { filename_prefix: "audio/axelon", audio: ["2", 0] } },
  };
}

async function suaraComfy(teks: string, deskripsi: string) {
  const r = await mintaVast(endpointGpu(), "/generate/sync", { input: { workflow_json: workflowVoxCPM2(teks, deskripsi), return_outputs_as_base64: true } }, { cost: 500, tungguMaksMs: Number(process.env.VAST_SUARA_TUNGGU_MENIT ?? 10) * 60_000, kerjaMaksMs: 4 * 60_000 });
  if (!r.ok) throw new Error(r.pesan);
  const j = r.json as { status?: string; message?: string; output?: { data?: string; mimetype?: string; filename?: string }[] };
  if (j.status && j.status !== "completed") throw new Error(`status ${j.status}: ${String(j.message ?? "").slice(0, 200)}`);
  // Node acuan juga punya pratinjau audio; ambil berkas SaveAudio ("axelon...") dulu, baru audio lain.
  const audio = (j.output ?? []).filter((x) => x.data && (/audio/.test(x.mimetype ?? "") || /\.(flac|wav|mp3|opus|ogg)$/i.test(x.filename ?? "")));
  const o = audio.find((x) => /axelon/.test(x.filename ?? "")) ?? audio[audio.length - 1];
  if (!o?.data) throw new Error(`output audio kosong ${JSON.stringify(j.output ?? []).slice(0, 200)}`);
  // FLAC dari SaveAudio; pemanggil mengubahnya ke PCM lewat ffmpeg (format dikenali otomatis).
  return { wav: Buffer.from(o.data, "base64"), detikGpu: r.detikGpu ?? 0 };
}

const acuan = new Map<string, Promise<string>>(); // deskripsi -> data:audio/wav;base64,...

async function ucapVast(payload: Record<string, unknown>) {
  const r = await mintaVast(process.env.VAST_ENDPOINT_SUARA!, "/v1/audio/speech", { model: MODEL_SUARA(), voice: "default", response_format: "wav", ...payload }, { cost: 500, tungguMaksMs: 10 * 60_000, kerjaMaksMs: 3 * 60_000 });
  if (!r.ok) throw new Error(r.pesan);
  if (r.buf.length < 1000 || !/audio|octet/.test(r.jenis)) throw new Error(`balasan bukan audio (${r.jenis}): ${JSON.stringify(r.json).slice(0, 200)}`);
  return { wav: r.buf, detikGpu: r.detikGpu ?? 0 };
}

function rekamanAcuan(deskripsi: string) {
  let p = acuan.get(deskripsi);
  if (!p) {
    p = ucapVast({ input: `(${deskripsi})${KALIMAT_ACUAN}` }).then((x) => `data:audio/wav;base64,${x.wav.toString("base64")}`);
    p.catch(() => acuan.delete(deskripsi));
    acuan.set(deskripsi, p);
  }
  return p;
}

/** Satu kalimat suara VoxCPM 2 dengan suara yang konsisten (meniru rekaman acuan dari deskripsi suara). */
export async function suaraVox(teks: string, deskripsi: string) {
  if (endpointGpu()) return suaraComfy(teks, deskripsi);
  const ref = await rekamanAcuan(deskripsi);
  return ucapVast({ input: teks, ref_audio: ref });
}
