// KHUSUS SERVER. Penyedia API murah (internal; jangan tampilkan nama penyedia ke pelanggan):
// cadangan gambar saat jatah gratis habis, transkrip audio/video, dan LLM untuk chat agen berbayar koin.
// Aktif kalau env DEEPINFRA_API_KEY diisi admin di deploy/.env. Harga jual selalu >= 2x modal (lib/untung.ts).
import { KALI_MIN, hargaAman, kurs } from "./untung";
import type { Segmen } from "./audio";
import { pool } from "./db";
import { catatGlobal } from "./quota";

const BASE = process.env.DEEPINFRA_BASE || "https://api.deepinfra.com/v1/openai";
export const deepinfraAktif = () => !!process.env.DEEPINFRA_API_KEY;
const auth = () => ({ authorization: `Bearer ${process.env.DEEPINFRA_API_KEY}` });

// ---------- gambar (cadangan) ----------
const UKURAN: Record<string, string> = { "1:1": "1024x1024", "3:4": "768x1024", "9:16": "576x1024", "16:9": "1024x576" };

export async function gambarDeepinfra(prompt: string, ratio: string): Promise<{ url: string } | { error: string; status?: number }> {
  const model = process.env.DEEPINFRA_IMAGE_MODEL || "black-forest-labs/FLUX-1-schnell";
  for (const size of [UKURAN[ratio] ?? "1024x1024", "1024x1024"]) {
    const res = await fetch(`${BASE}/images/generations`, {
      method: "POST",
      headers: { ...auth(), "content-type": "application/json" },
      body: JSON.stringify({ model, prompt, n: 1, size, response_format: "b64_json" }),
      signal: AbortSignal.timeout(90_000),
    }).catch(() => null);
    const j = (await res?.json().catch(() => null)) as { data?: { b64_json?: string }[] } | null;
    const b64 = j?.data?.[0]?.b64_json;
    if (res?.ok && b64) {
      await catatGlobal("deepinfra-gambar").catch(() => {}); // untuk laporan admin, tidak boleh menggagalkan gambar
      return { url: `data:image/jpeg;base64,${b64}` };
    }
    console.error("deepinfra image error", res?.status, size, JSON.stringify(j).slice(0, 300));
    if (res && res.status !== 400 && res.status !== 422) break; // ukuran ditolak -> coba 1024x1024; lainnya jangan diulang
  }
  return { error: "Gagal membuat gambar, coba lagi.", status: 502 };
}

// ---------- transkrip ----------
// Unggahan dialirkan ke disk lalu audionya diambil ffmpeg (lib/audio.ts), jadi video besar tetap bisa.
const angka = (v: string | undefined, d: number) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : d);
export const TRANSKRIP_MAKS_MB = angka(process.env.TRANSKRIP_MAKS_MB, 300);
export const TRANSKRIP_MAKS_MENIT = angka(process.env.TRANSKRIP_MAKS_MENIT, 60);
// Modal perkiraan per menit audio (Whisper turbo di agregator ~US$0,0006); diganti env kalau penyedia mengubah harga.
export const STT_USD_MENIT = () => Number(process.env.DEEPINFRA_STT_USD_MENIT ?? 0.0006);
/** Koin per menit audio (dibulatkan ke atas per menit). Minimal 2x modal; env KOIN_TRANSKRIP_MENIT = harga dasar admin. */
export const koinTranskripMenit = () => hargaAman("stt", Number(process.env.KOIN_TRANSKRIP_MENIT ?? 50), STT_USD_MENIT(), KALI_MIN, 10);

export async function transkrip(
  file: Blob,
  bahasa?: string,
): Promise<{ teks: string; menit: number; segmen: Segmen[] } | { error: string; status?: number }> {
  const fd = new FormData();
  fd.append("file", file, file instanceof File && file.name ? file.name : "audio.mp3");
  fd.append("model", process.env.DEEPINFRA_STT_MODEL || "openai/whisper-large-v3-turbo");
  fd.append("response_format", "verbose_json");
  if (bahasa && /^[a-z]{2}$/.test(bahasa)) fd.append("language", bahasa);
  const res = await fetch(`${BASE}/audio/transcriptions`, { method: "POST", headers: auth(), body: fd, signal: AbortSignal.timeout(280_000) }).catch(() => null);
  const j = (await res?.json().catch(() => null)) as { text?: string; duration?: number; segments?: { start?: number; end?: number; text?: string }[] } | null;
  if (!res?.ok || typeof j?.text !== "string") {
    console.error("deepinfra stt error", res?.status, JSON.stringify(j).slice(0, 300));
    return { error: "Gagal membuat transkrip. Pastikan file audio/video jelas dan tidak rusak.", status: 502 };
  }
  const akhir = Number(j.duration) || Math.max(0, ...(j.segments ?? []).map((s) => Number(s.end) || 0));
  // Kalau penyedia tidak mengirim durasi, perkirakan dari ukuran (audio ~16 KB/dtk), lalu naik ke menit terdekat.
  const detik = akhir > 0 ? akhir : file.size / 16_000;
  const segmen = (j.segments ?? [])
    .filter((s) => typeof s.text === "string" && s.text.trim())
    .map((s) => ({ mulai: Number(s.start) || 0, selesai: Number(s.end) || 0, teks: String(s.text).trim() }));
  return { teks: j.text.trim(), menit: Math.max(1, Math.ceil(detik / 60)), segmen };
}

// ---------- LLM (chat agen) ----------
export type Pesan = { role: "system" | "user" | "assistant"; content: string };
export const llmModel = () => process.env.DEEPINFRA_LLM_MODEL || "meta-llama/Llama-3.3-70B-Instruct-Turbo";
// Modal per sejuta token (USD): default Llama 3.3 70B Turbo. Ganti env kalau model diganti.
const LLM_IN = () => Number(process.env.DEEPINFRA_LLM_IN_USD ?? 0.1);
const LLM_OUT = () => Number(process.env.DEEPINFRA_LLM_OUT_USD ?? 0.32);
const KOIN_CHAT_KALI = () => Math.max(KALI_MIN, Number(process.env.KOIN_CHAT_KALI ?? 3));
export const KOIN_CHAT_MIN = () => Math.max(1, Number(process.env.KOIN_CHAT_MIN ?? 10));
/** Koin untuk satu balasan = modal token nyata x kali (minimal 2x modal), tidak kurang dari KOIN_CHAT_MIN. */
export function koinChat(tokMasuk: number, tokKeluar: number) {
  const usd = (tokMasuk * LLM_IN() + tokKeluar * LLM_OUT()) / 1e6;
  return Math.max(KOIN_CHAT_MIN(), Math.ceil(usd * kurs() * KOIN_CHAT_KALI()));
}

export async function chatLlm(pesan: Pesan[], maxToken = 1200): Promise<{ jawaban: string; masuk: number; keluar: number } | { error: string; status?: number }> {
  const res = await fetch(`${BASE}/chat/completions`, {
    method: "POST",
    headers: { ...auth(), "content-type": "application/json" },
    body: JSON.stringify({ model: llmModel(), messages: pesan, max_tokens: maxToken, temperature: 0.7 }),
    signal: AbortSignal.timeout(90_000),
  }).catch(() => null);
  const j = (await res?.json().catch(() => null)) as {
    choices?: { message?: { content?: string } }[];
    usage?: { prompt_tokens?: number; completion_tokens?: number };
  } | null;
  const jawaban = j?.choices?.[0]?.message?.content?.trim();
  if (!res?.ok || !jawaban) {
    console.error("deepinfra chat error", res?.status, JSON.stringify(j).slice(0, 300));
    return { error: res?.status === 429 ? "Server sedang ramai, coba sebentar lagi." : "Gagal menjawab, coba lagi.", status: 502 };
  }
  const kasar = Math.ceil(pesan.reduce((n, m) => n + m.content.length, 0) / 3);
  return { jawaban, masuk: j?.usage?.prompt_tokens ?? kasar, keluar: j?.usage?.completion_tokens ?? Math.ceil(jawaban.length / 3) };
}

// ---------- laporan admin (/admin/studio) ----------
// Modal perkiraan per gambar FLUX schnell 1024px (~US$0,0005); ganti env kalau model/harga berubah.
const GAMBAR_USD = () => Number(process.env.DEEPINFRA_IMAGE_USD ?? 0.0005);

export type BarisDeepinfra = { fungsi: string; model: string; jumlah: string; pendapatan: number | null; modalRp: number; catatan: string };

/** Ringkasan 30 hari per fungsi. Tidak pernah membaca/mengembalikan nilai kunci API. */
export async function ringkasDeepinfra(): Promise<BarisDeepinfra[]> {
  const [chat, stt, img] = await Promise.all([
    pool.query<{ n: number; koin: number }>(
      `select count(*)::int n, coalesce(sum(-amount),0)::int koin from koin_log where reason like 'Chat %' and amount < 0 and created_at > now() - interval '30 days'`,
    ),
    pool.query<{ n: number; koin: number; menit: number }>(
      `select (count(*) filter (where amount < 0) - count(*) filter (where amount > 0))::int n,
         coalesce(sum(-amount),0)::int koin,
         coalesce(sum(substring(reason from 'Transkrip ([0-9]+) menit')::int) filter (where amount < 0),0)::int menit
       from koin_log where (reason like 'Transkrip % menit' or reason = 'Kembali: transkrip gagal') and created_at > now() - interval '30 days'`,
    ),
    pool.query<{ n: number }>(`select coalesce(sum(count),0)::int n from usage_global where kind='deepinfra-gambar' and day > current_date - 30`),
  ]);
  const k = kurs();
  const c = chat.rows[0], t = stt.rows[0], g = img.rows[0];
  return [
    {
      fungsi: "Cadangan gambar (setelah Cloudflare)",
      model: process.env.DEEPINFRA_IMAGE_MODEL || "black-forest-labs/FLUX-1-schnell",
      jumlah: `${g.n.toLocaleString("id-ID")} gambar`,
      pendapatan: null,
      modalRp: g.n * GAMBAR_USD() * k,
      catatan: `perkiraan $${GAMBAR_USD()}/gambar; dibayar kuota/koin gambar biasa`,
    },
    {
      fungsi: "Chat agen (/app/chat)",
      model: llmModel(),
      jumlah: `${c.n.toLocaleString("id-ID")} balasan`,
      pendapatan: c.koin,
      modalRp: c.koin / KOIN_CHAT_KALI(),
      catatan: `modal maks. (harga = ${KOIN_CHAT_KALI()}x modal token, min ${KOIN_CHAT_MIN()} koin)`,
    },
    {
      fungsi: "Transkrip (/app/transkrip)",
      model: process.env.DEEPINFRA_STT_MODEL || "openai/whisper-large-v3-turbo",
      jumlah: `${t.n.toLocaleString("id-ID")} file · ${t.menit.toLocaleString("id-ID")} menit`,
      pendapatan: t.koin,
      modalRp: t.menit * STT_USD_MENIT() * k,
      catatan: `perkiraan $${STT_USD_MENIT()}/menit · ${koinTranskripMenit()} koin/menit`,
    },
  ];
}
