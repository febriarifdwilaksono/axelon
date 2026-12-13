// KHUSUS SERVER. Satu-satunya mesin suara Axelon (owner 2026-12-14): semua teks-ke-suara lewat penyedia ini.
// Nama/alamat penyedia tidak boleh sampai ke pelanggan: pratinjau & hasil selalu dilewatkan server Axelon.
// Kunci: env GIGGY_API_KEY, atau kunci yang ditambahkan admin di /admin/studio (jenis "giggy", tersimpan terenkripsi).
import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { pool } from "../db";
import { dekrip } from "../studio/rahasia";
import { GAYA, ID_SUARA, bahasaOf, suaraShortlist, type Gaya } from "./daftar";

const API = (process.env.GIGGY_BASE_URL || "https://api.giggy.ai/v1").replace(/\/$/, "");
const WEB = (process.env.GIGGY_WEB_URL || "https://giggy.ai").replace(/\/$/, "");
export const DIR_PRATINJAU = path.join(process.env.DATA_DIR || "/app/data", "suara-pratinjau");
// Harga publik penyedia (Des 2026): mode Fast $0,80 per 1 juta karakter, minimal 10 kredit (100.000 kredit = $1) per permintaan.
export const USD_PER_KARAKTER = 0.8 / 1e6;
export const USD_MIN_PERMINTAAN = 10 / 100_000;

let cacheKunci: { k: string | null; t: number } = { k: null, t: 0 };
/** Kunci API: dari .env, atau penyedia "giggy" aktif yang ditambahkan admin. Disimpan di memori 1 menit. */
export async function kunciSuara(): Promise<string | null> {
  if (process.env.GIGGY_API_KEY) return process.env.GIGGY_API_KEY;
  if (Date.now() - cacheKunci.t < 60_000) return cacheKunci.k;
  const r = await pool.query<{ api_key_enc: string }>(`select api_key_enc from ai_provider where kind='giggy' and enabled order by fail_count asc, id asc limit 1`).catch(() => ({ rows: [] as { api_key_enc: string }[] }));
  let k: string | null = null;
  try {
    k = r.rows[0] ? dekrip(r.rows[0].api_key_enc) : null;
  } catch {
    k = null;
  }
  cacheKunci = { k, t: Date.now() };
  return k;
}
export const suaraAktif = async () => !!(await kunciSuara());

export class GagalSuara extends Error {
  constructor(pesan: string, public saldoHabis = false, public kodeKlien = false) {
    super(pesan);
  }
}

/** Teks → MP3 (24 kHz). `kecepatan` 0,5–2. Mengembalikan audio dan perkiraan biaya (USD). */
export async function bacakan(teks: string, voiceId: string, opsi: { kecepatan?: number; key?: string } = {}): Promise<{ mp3: Buffer; biayaUsd: number }> {
  const key = opsi.key ?? (await kunciSuara());
  if (!key) throw new GagalSuara("Mesin suara belum diaktifkan admin.");
  if (!ID_SUARA.test(voiceId)) throw new GagalSuara("Suara tidak dikenal.", false, true);
  const speed = Math.min(2, Math.max(0.5, Number(opsi.kecepatan) || 1));
  const res = await fetch(`${API}/text-to-speech`, {
    method: "POST",
    headers: { "xi-api-key": key, "content-type": "application/json", "idempotency-key": randomUUID() },
    body: JSON.stringify({ text: teks, voice_id: voiceId, mode: "fast", output_format: "mp3_24000_160", model_id: "giggyspeech", voice_settings: { speed } }),
    signal: AbortSignal.timeout(180_000),
  }).catch((e: Error) => {
    console.error("[suara] jaringan", e.message);
    return null;
  });
  if (!res) throw new GagalSuara("Server suara tidak bisa dihubungi.");
  if (!res.ok) {
    const t = (await res.text().catch(() => "")).slice(0, 300);
    console.error("[suara] ditolak", res.status, t);
    throw new GagalSuara(`kode ${res.status}`, res.status === 402 || /credit|balance|insufficient/i.test(t), res.status === 400 || res.status === 422);
  }
  const mp3 = Buffer.from(await res.arrayBuffer());
  if (mp3.length < 200) throw new GagalSuara("Hasil suara kosong.");
  return { mp3, biayaUsd: Math.max(USD_MIN_PERMINTAAN, Math.ceil(teks.length / 50) * 50 * USD_PER_KARAKTER) };
}

export async function saldoSuara(key?: string): Promise<number | null> {
  const k = key ?? (await kunciSuara());
  if (!k) return null;
  const r = await fetch(`${API}/credits/balance`, { headers: { "xi-api-key": k }, signal: AbortSignal.timeout(15_000) }).catch(() => null);
  const j = r?.ok ? ((await r.json().catch(() => null)) as { credit_balance?: number } | null) : null;
  return typeof j?.credit_balance === "number" ? j.credit_balance : null;
}

// ---------- Pustaka suara ----------
export type SuaraPublik = { id: string; nama: string; pria: boolean | null; umur: string; gaya: Gaya; ket: string };
type VoiceApi = {
  voice_id: string; name?: string; preview_url?: string; category?: string; is_owner?: boolean; description?: string;
  labels?: Record<string, unknown>; verified_languages?: { language?: string }[];
};
const UMUR_EN: Record<string, string> = { young: "muda", adult: "dewasa", "middle aged": "paruh baya", middle_aged: "paruh baya", old: "senior", senior: "senior" };
const GAYA_EN: Record<string, Gaya> = {
  conversational: "c", social_media: "s", advertisement: "a", narrative_story: "n", informative_educational: "e", entertainment_tv: "t", characters_animation: "k",
};
function petakan(v: VoiceApi): SuaraPublik {
  const lb = (v.labels ?? {}) as Record<string, string>;
  const jk = String(lb.gender ?? lb.sex ?? "").toLowerCase();
  const uc = String(lb.use_case ?? lb.use_case_group ?? "").toLowerCase().replace(/[\s/&]+/g, "_");
  const gaya = GAYA_EN[uc] ?? (Object.entries(GAYA_EN).find(([k]) => uc.includes(k.split("_")[0]))?.[1] ?? "x");
  const umur = UMUR_EN[String(lb.age ?? "").toLowerCase()] ?? "";
  const pria = jk.startsWith("m") ? true : jk.startsWith("f") ? false : null;
  return {
    id: v.voice_id,
    nama: String(v.name ?? "Suara").slice(0, 60),
    pria,
    umur,
    gaya,
    ket: [pria == null ? "" : pria ? "Pria" : "Wanita", umur, GAYA[gaya].label].filter(Boolean).join(" · "),
  };
}

/** Cari di seluruh pustaka suara untuk satu bahasa. Suara milik akun Axelon sendiri (hasil kloning) tidak ikut. */
export async function cariSuara(bahasa: string, q: string, offset = 0): Promise<{ suara: SuaraPublik[]; lagi: boolean }> {
  const key = await kunciSuara();
  const b = bahasaOf(bahasa);
  if (!key || !b) return { suara: [], lagi: false };
  const u = new URL(`${API}/voices`);
  u.searchParams.set("language", b.cari);
  if (q.trim()) u.searchParams.set("q", q.trim().slice(0, 80));
  u.searchParams.set("limit", "30");
  u.searchParams.set("offset", String(Math.max(0, Math.min(10_000, Math.trunc(offset) || 0))));
  const r = await fetch(u, { headers: { "xi-api-key": key }, signal: AbortSignal.timeout(20_000) }).catch(() => null);
  if (!r?.ok) {
    console.error("[suara] cari gagal", r?.status);
    return { suara: [], lagi: false };
  }
  const j = (await r.json().catch(() => null)) as { voices?: VoiceApi[] } | null;
  const vs = (j?.voices ?? []).filter((v) => v.voice_id && ID_SUARA.test(v.voice_id) && !v.is_owner && !/clon|custom|generated/i.test(String(v.category ?? "")));
  for (const v of vs) {
    await pool.query(
      `insert into suara_pustaka (id, nama, bahasa, info, pratinjau, updated_at) values ($1,$2,$3,$4,$5,now())
       on conflict (id) do update set nama=excluded.nama, bahasa=excluded.bahasa, info=excluded.info, pratinjau=excluded.pratinjau, updated_at=now()`,
      [v.voice_id, String(v.name ?? "Suara").slice(0, 60), bahasa, JSON.stringify(v.labels ?? {}), v.preview_url ?? null],
    );
  }
  return { suara: vs.map(petakan), lagi: (j?.voices?.length ?? 0) >= 30 };
}

/** Suara milik akun Axelon (dipakai admin memeriksa id suara hasil kloning). */
export async function suaraMilikAkun(): Promise<{ id: string; nama: string }[] | null> {
  const key = await kunciSuara();
  if (!key) return null;
  const out: { id: string; nama: string }[] = [];
  for (let off = 0; off <= 400; off += 20) {
    const r = await fetch(`${API}/my-voices?limit=20&offset=${off}`, { headers: { "xi-api-key": key }, signal: AbortSignal.timeout(20_000) }).catch(() => null);
    if (!r?.ok) return off === 0 ? null : out;
    const j = (await r.json().catch(() => null)) as { voices?: VoiceApi[] } | null;
    const vs = j?.voices ?? [];
    out.push(...vs.map((v) => ({ id: v.voice_id, nama: String(v.name ?? "") })));
    if (vs.length < 20) break;
  }
  return out;
}

/** Suara ini boleh dipakai pelanggan? (shortlist, pernah muncul di pencarian pustaka, atau hasil kloning miliknya sendiri) */
export async function bolehDipakai(userId: string, voiceId: string): Promise<boolean> {
  if (!ID_SUARA.test(voiceId)) return false;
  if (suaraShortlist(voiceId)) return true;
  const r = await pool.query(
    `select 1 from suara_pustaka where id=$1
     union all select 1 from suara_klon where voice_id=$1 and user_id=$2 and status='siap' and not dihapus limit 1`,
    [voiceId, userId],
  );
  return !!r.rowCount;
}

/** Nama suara untuk ditampilkan (riwayat, dokumen proyek). */
export async function namaSuara(voiceId: string): Promise<string> {
  const s = suaraShortlist(voiceId);
  if (s) return s.nama;
  const r = await pool.query<{ nama: string }>(`select nama from suara_pustaka where id=$1 union all select nama from suara_klon where voice_id=$1 limit 1`, [voiceId]);
  return r.rows[0]?.nama ?? "Suara";
}

/** Contoh suara (MP3) dari pustaka, disimpan di server supaya cepat dan alamat penyedia tidak terlihat. */
export async function pratinjau(voiceId: string): Promise<Buffer | null> {
  if (!ID_SUARA.test(voiceId)) return null;
  const file = path.join(DIR_PRATINJAU, `${voiceId}.mp3`);
  const ada = await readFile(file).catch(() => null);
  if (ada) return ada;
  const r = await pool.query<{ pratinjau: string | null }>(`select pratinjau from suara_pustaka where id=$1`, [voiceId]);
  const p = r.rows[0]?.pratinjau;
  const url = p ? (p.startsWith("http") ? p : `${WEB}${p.startsWith("/") ? "" : "/"}${p}`) : `${WEB}/api/voices/${voiceId}/preview`;
  const a = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(20_000) }).catch(() => null);
  if (!a?.ok) return null;
  const buf = Buffer.from(await a.arrayBuffer());
  if (buf.length < 500 || buf.length > 5 * 1024 * 1024) return null;
  await mkdir(DIR_PRATINJAU, { recursive: true });
  await writeFile(file, buf).catch(() => {});
  return buf;
}
