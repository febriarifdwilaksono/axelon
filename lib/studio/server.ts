// KHUSUS SERVER. Mesin Studio AI: router penyedia termurah + cadangan, harga acuan otomatis, job & pengembalian koin.
import { createWriteStream } from "node:fs";
import { mkdir, readFile, readdir, rename, stat, unlink } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { pool } from "../db";
import { pakai, tambah } from "../koin";
import { ADAPTOR, type Adaptor } from "./penyedia";
import { dekrip, enkrip } from "./rahasia";
import { MODELS, bersihkan, modelOf } from "./katalog";
import { SETELAN_AWAL, type SetelanHarga } from "./harga";
import { hargaDari, type TabelHarga } from "./hitung";

const BASE = (process.env.BETTER_AUTH_URL || "https://axelon.online").replace(/\/$/, "");
export const MAX_JOB_JALAN = 3; // job berjalan bersamaan per akun
const NAIK_LANGSUNG = 0.1; // biaya naik >10% → harga acuan langsung ikut naik (lindungi untung)
const TURUN_AMBANG = 0.1; // biaya turun >10%...
const TURUN_TUNGGU_JAM = 72; // ...selama 3 hari → harga acuan turun bertahap
const TURUN_MAKS = 0.15; // maks turun 15% per langkah

type Num = string | number;
const n = (v: Num | null | undefined) => (v == null ? 0 : Number(v));

// ---------------- Setelan ----------------
async function bacaSetelan<T>(key: string): Promise<T | null> {
  const r = await pool.query<{ value: T }>(`select value from app_setting where key=$1`, [key]);
  return r.rows[0]?.value ?? null;
}
async function tulisSetelan(key: string, value: unknown) {
  await pool.query(`insert into app_setting (key, value, updated_at) values ($1,$2,now()) on conflict (key) do update set value=$2, updated_at=now()`, [key, JSON.stringify(value)]);
}

export type InfoKurs = { dipakai: number; pasar?: number; waktu?: string; manual?: number | null };

export async function setelanHarga(): Promise<SetelanHarga & { infoKurs: InfoKurs }> {
  const [s, k] = await Promise.all([bacaSetelan<Partial<SetelanHarga>>("studio_harga"), bacaSetelan<InfoKurs>("kurs_usd")]);
  const kurs = k?.manual || k?.dipakai || Number(process.env.KURS_USD) || SETELAN_AWAL.kurs;
  // suaraBlok: admin (DB) > env KOIN_SUARA_1000 > bawaan 100.
  const suaraBlok = s?.suaraBlok ?? (Number(process.env.KOIN_SUARA_1000) > 0 ? Number(process.env.KOIN_SUARA_1000) : SETELAN_AWAL.suaraBlok);
  return { ...SETELAN_AWAL, ...(s ?? {}), kurs, suaraBlok, infoKurs: { dipakai: kurs, ...(k ?? {}) } };
}

export async function simpanSetelanHarga(s: Partial<SetelanHarga>, kursManual: number | null) {
  const cur = (await bacaSetelan<Partial<SetelanHarga>>("studio_harga")) ?? {};
  const ok: Partial<SetelanHarga> = { ...cur };
  const set = (k: keyof SetelanHarga, min: number, max: number) => {
    const v = Number(s[k]);
    if (Number.isFinite(v) && v >= min && v <= max) ok[k] = v;
  };
  set("cadangan", 0, 0.5);
  set("marginDasar", 1.0, 3); // minimal 100% (aturan owner)
  set("marginTambah", 0, 5);
  set("titik", 0, 1_000_000);
  set("minKoin", 0, 100_000);
  set("suaraBlok", 0, 100_000);
  await tulisSetelan("studio_harga", ok);
  const k = (await bacaSetelan<InfoKurs>("kurs_usd")) ?? { dipakai: SETELAN_AWAL.kurs };
  await tulisSetelan("kurs_usd", { ...k, manual: kursManual && kursManual > 1000 && kursManual < 100000 ? kursManual : null });
}

// Kurs USD→IDR otomatis (sekali per jam lewat sweep). Hanya berubah kalau selisih >1,5% supaya harga tidak goyang.
export async function segarkanKurs() {
  const r = await fetch("https://open.er-api.com/v6/latest/USD", { signal: AbortSignal.timeout(15_000) }).catch(() => null);
  const j = r ? ((await r.json().catch(() => null)) as { rates?: { IDR?: number } } | null) : null;
  const pasar = j?.rates?.IDR;
  if (!pasar || pasar < 5000 || pasar > 50000) return;
  const k = (await bacaSetelan<InfoKurs>("kurs_usd")) ?? { dipakai: Number(process.env.KURS_USD) || SETELAN_AWAL.kurs };
  const dipakai = Math.abs(pasar - k.dipakai) / k.dipakai > 0.015 ? Math.ceil(pasar / 10) * 10 : k.dipakai;
  await tulisSetelan("kurs_usd", { ...k, dipakai, pasar, waktu: new Date().toISOString() });
}

// ---------------- Penyedia ----------------
type RowProvider = { id: number; kind: string; name: string; api_key_enc: string; usd_per_credit: Num; enabled: boolean; fail_count: number; cooldown_until: Date | null; last_error: string | null };

let sudahSinkron = false;
export async function sinkronPenyedia(paksa = false) {
  if (sudahSinkron && !paksa) return;
  sudahSinkron = true;
  // Kunci lama di .env (KIE_API_KEY) otomatis jadi penyedia pertama.
  if (process.env.KIE_API_KEY) {
    const ada = await pool.query(`select 1 from ai_provider where kind='kie' limit 1`);
    if (!ada.rowCount) await pool.query(`insert into ai_provider (kind, name, api_key_enc) values ('kie','kie.ai (dari .env)',$1)`, [enkrip(process.env.KIE_API_KEY)]);
  }
  // Mesin suara: kunci di .env (GIGGY_API_KEY) otomatis jadi penyedia suara.
  if (process.env.GIGGY_API_KEY) {
    const ada = await pool.query(`select 1 from ai_provider where kind='giggy' limit 1`);
    if (!ada.rowCount) await pool.query(`insert into ai_provider (kind, name, api_key_enc, usd_per_credit) values ('giggy','Suara (dari .env)',$1,0.00001)`, [enkrip(process.env.GIGGY_API_KEY)]);
  }
  // Model yang sudah dihapus dari katalog (mis. suara lama) tidak dijual lagi.
  await pool.query(`update ai_offer set enabled=false where enabled and model_key <> all($1::text[])`, [MODELS.map((m) => m.key)]);
  const ps = await pool.query<{ id: number; kind: string }>(`select id, kind from ai_provider`);
  for (const p of ps.rows) {
    const a = ADAPTOR[p.kind];
    if (!a) continue;
    for (const o of a.penawaran) {
      await pool.query(
        `insert into ai_offer (provider_id, model_key, variant, provider_model, cost_usd) values ($1,$2,$3,$4,$5)
         on conflict (provider_id, model_key, variant) do update set provider_model=excluded.provider_model`,
        [p.id, o.model, o.varian, o.modelPenyedia, o.biayaUsd],
      );
    }
  }
}

export async function tambahPenyedia(kind: string, name: string, apiKey: string, usdPerKredit?: number) {
  const a = ADAPTOR[kind];
  if (!a) throw new Error("Jenis penyedia belum didukung");
  const r = await pool.query<{ id: number }>(
    `insert into ai_provider (kind, name, api_key_enc, usd_per_credit) values ($1,$2,$3,$4) returning id`,
    [kind, name.slice(0, 60) || a.label, enkrip(apiKey.trim()), usdPerKredit && usdPerKredit > 0 ? usdPerKredit : a.usdPerKredit],
  );
  await sinkronPenyedia(true);
  return r.rows[0].id;
}

async function penyedia(id: number) {
  const r = await pool.query<RowProvider>(`select * from ai_provider where id=$1`, [id]);
  return r.rows[0] ?? null;
}

export async function saldoPenyedia(p: RowProvider) {
  const a = ADAPTOR[p.kind];
  if (!a) return null;
  try {
    const kredit = await a.saldo(dekrip(p.api_key_enc));
    return kredit == null ? null : { kredit, usd: kredit * n(p.usd_per_credit) };
  } catch {
    return null;
  }
}

async function tandaiOk(id: number) {
  await pool.query(`update ai_provider set fail_count=0, cooldown_until=null where id=$1 and fail_count>0`, [id]);
}
// 3x gagal beruntun → istirahat 10 menit; saldo penyedia habis → 30 menit. Selama istirahat router pakai penyedia lain.
async function tandaiGagal(id: number, pesan: string, saldoHabis = false) {
  await pool.query(
    `update ai_provider set fail_count=fail_count+1, last_error=$2,
       cooldown_until = case when $3 then now() + interval '30 minutes' when fail_count+1 >= 3 then now() + interval '10 minutes' else cooldown_until end
     where id=$1`,
    [id, pesan.slice(0, 300), saldoHabis],
  );
}

// ---------------- Penawaran & harga acuan ----------------
type RowOffer = { id: number; provider_id: number; provider_model: string; cost_usd: Num; kind: string; api_key_enc: string; usd_per_credit: Num };

// Penawaran yang bisa dipakai sekarang, termurah dulu.
async function penawaranAktif(model: string, varian: string, kecuali: number[] = []) {
  const r = await pool.query<RowOffer>(
    `select o.id, o.provider_id, o.provider_model, o.cost_usd, p.kind, p.api_key_enc, p.usd_per_credit
     from ai_offer o join ai_provider p on p.id=o.provider_id
     where o.model_key=$1 and o.variant=$2 and o.enabled and p.enabled
       and (p.cooldown_until is null or p.cooldown_until < now()) and not (o.id = any($3::int[]))
     order by o.cost_usd asc, p.fail_count asc, o.id asc`,
    [model, varian, kecuali],
  );
  return r.rows.filter((o) => ADAPTOR[o.kind]);
}

function median(xs: number[]) {
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

// Biaya pasar = median biaya semua penyedia aktif (bukan yang termurah) → pelanggan bayar harga "pasar",
// Axelon beli di penyedia termurah, selisihnya jadi untung tambahan.
async function biayaPasar(model: string, varian: string) {
  const r = await pool.query<{ cost_usd: Num }>(
    `select o.cost_usd from ai_offer o join ai_provider p on p.id=o.provider_id where o.model_key=$1 and o.variant=$2 and o.enabled and p.enabled`,
    [model, varian],
  );
  const xs = r.rows.map((x) => n(x.cost_usd)).filter((x) => x > 0);
  return xs.length ? median(xs) : null;
}

// Aturan peredam: naik >10% langsung ikut; naik kecil diserap; turun >10% baru diikuti setelah 3 hari, maks 15% per langkah.
export async function hitungUlangAcuan(model: string, varian: string) {
  const target = await biayaPasar(model, varian);
  if (target == null) return null;
  const r = await pool.query<{ acuan_usd: Num; turun_sejak: Date | null }>(`select acuan_usd, turun_sejak from ai_price where model_key=$1 and variant=$2`, [model, varian]);
  const cur = r.rows[0];
  if (!cur) {
    await pool.query(`insert into ai_price (model_key, variant, acuan_usd) values ($1,$2,$3) on conflict do nothing`, [model, varian, target]);
    return target;
  }
  const acuan = n(cur.acuan_usd);
  if (target > acuan * (1 + NAIK_LANGSUNG)) {
    await pool.query(`update ai_price set acuan_usd=$3, turun_sejak=null, updated_at=now() where model_key=$1 and variant=$2`, [model, varian, target]);
    return target;
  }
  if (target < acuan * (1 - TURUN_AMBANG)) {
    if (!cur.turun_sejak) {
      await pool.query(`update ai_price set turun_sejak=now() where model_key=$1 and variant=$2`, [model, varian]);
      return acuan;
    }
    if (Date.now() - new Date(cur.turun_sejak).getTime() >= TURUN_TUNGGU_JAM * 3600_000) {
      const baru = Math.max(target, acuan * (1 - TURUN_MAKS));
      await pool.query(`update ai_price set acuan_usd=$3, turun_sejak=$4, updated_at=now() where model_key=$1 and variant=$2`, [model, varian, baru, baru > target ? new Date() : null]);
      return baru;
    }
    return acuan;
  }
  if (cur.turun_sejak) await pool.query(`update ai_price set turun_sejak=null where model_key=$1 and variant=$2`, [model, varian]);
  return acuan;
}

// Admin: terapkan biaya pasar sekarang juga tanpa peredam (mis. setelah ubah biaya manual).
export async function terapkanAcuanSekarang(model: string, varian: string) {
  const target = await biayaPasar(model, varian);
  if (target == null) return;
  await pool.query(
    `insert into ai_price (model_key, variant, acuan_usd) values ($1,$2,$3) on conflict (model_key, variant) do update set acuan_usd=$3, turun_sejak=null, updated_at=now()`,
    [model, varian, target],
  );
}

export async function hitungUlangSemua() {
  await sinkronPenyedia();
  const r = await pool.query<{ model_key: string; variant: string }>(`select distinct model_key, variant from ai_offer`);
  for (const x of r.rows) await hitungUlangAcuan(x.model_key, x.variant);
}

// Tabel harga untuk tampilan: acuan USD per satuan per varian + kunci harga manual.
export async function tabelHarga(): Promise<TabelHarga> {
  await sinkronPenyedia();
  const [harga, tersedia] = await Promise.all([
    pool.query<{ model_key: string; variant: string; acuan_usd: Num; lock_koin: number | null }>(`select model_key, variant, acuan_usd, lock_koin from ai_price`),
    pool.query<{ model_key: string; variant: string }>(
      `select distinct o.model_key, o.variant from ai_offer o join ai_provider p on p.id=o.provider_id where o.enabled and p.enabled`,
    ),
  ]);
  const t: TabelHarga = {};
  const ada = new Set(tersedia.rows.map((x) => `${x.model_key}|${x.variant}`));
  for (const h of harga.rows) (t[h.model_key] ??= {})[h.variant] = { acuanUsd: n(h.acuan_usd), lockKoin: h.lock_koin, tersedia: ada.has(`${h.model_key}|${h.variant}`) };
  // varian yang belum punya acuan → hitung sekarang
  for (const k of ada) {
    const [m, v] = k.split("|");
    if (!t[m]?.[v]) {
      const a = await hitungUlangAcuan(m, v);
      if (a != null) (t[m] ??= {})[v] = { acuanUsd: a, lockKoin: null, tersedia: true };
    }
  }
  return t;
}

// ---------------- Job ----------------
export type Job = {
  id: number;
  user_id: string;
  model_key: string;
  variant: string;
  input: Record<string, unknown>;
  units: Num;
  price_koin: number;
  status: "antri" | "jalan" | "selesai" | "gagal";
  offer_id: number | null;
  provider_id: number | null;
  task_id: string | null;
  tried: number[];
  cost_usd: Num | null;
  result_urls: string[] | null;
  result_files: string[] | null;
  error: string | null;
  checked_at: Date | null;
  created_at: Date;
  project_id?: number | null;
};

/** projectId: generate dari ruang kerja proyek; hasilnya ikut disalin ke Drive & papan tugas proyek itu. */
export async function buatJob(userId: string, modelKey: string, raw: Record<string, unknown>, projectId: number | null = null) {
  const m = modelOf(modelKey);
  if (!m) return { error: "Model tidak ditemukan.", status: 404 };
  const b = bersihkan(m, raw);
  if ("error" in b) return { error: b.error, status: 400 };
  if (typeof b.ok.gambar === "string") {
    const f = await pool.query(`select 1 from studio_file where id=$1 and user_id=$2`, [b.ok.gambar, userId]);
    if (!f.rowCount) return { error: "Foto sudah kedaluwarsa, unggah ulang.", status: 400 };
  }
  if (m.kategori === "suara") {
    const { bolehDipakai } = await import("../suara/server");
    if (!(await bolehDipakai(userId, String(b.ok.suara ?? "")))) return { error: "Suara tidak ditemukan. Pilih suara lagi.", status: 400 };
  }
  const [t, s] = await Promise.all([tabelHarga(), setelanHarga()]);
  const h = hargaDari(t, s, modelKey, b.ok);
  if (!h) return { error: "Model ini sedang tidak tersedia. Coba model lain.", status: 503 };
  const jalan = await pool.query<{ c: number }>(`select count(*)::int c from studio_job where user_id=$1 and status in ('antri','jalan')`, [userId]);
  if (jalan.rows[0].c >= MAX_JOB_JALAN) return { error: `Maksimal ${MAX_JOB_JALAN} pekerjaan berjalan bersamaan. Tunggu yang lain selesai dulu.`, status: 429 };

  // Potong koin dulu (atomik). Kalau gagal di mana pun, koin dikembalikan lewat gagalKembalikan().
  const sisa = await pakai(userId, h.koin, `Studio: ${m.nama}`);
  if (sisa == null) return { error: `Koin kurang. Butuh ${h.koin.toLocaleString("id-ID")} koin.`, status: 402, butuh: h.koin };
  const r = await pool.query<{ id: number }>(
    `insert into studio_job (user_id, model_key, variant, input, units, price_koin, project_id) values ($1,$2,$3,$4,$5,$6,$7) returning id`,
    [userId, modelKey, h.varian, JSON.stringify(b.ok), h.satuan, h.koin, projectId],
  );
  const id = r.rows[0].id;
  await kirim(id);
  return { id, koin: h.koin, sisa };
}

async function ambil(id: number) {
  const r = await pool.query<Job>(`select * from studio_job where id=$1`, [id]);
  return r.rows[0] ?? null;
}

// Kirim ke penyedia termurah yang belum dicoba; kalau gagal pindah ke penyedia berikutnya.
async function kirim(id: number) {
  const job = await ambil(id);
  if (!job || job.status !== "antri") return;
  const offers = await penawaranAktif(job.model_key, job.variant, job.tried);
  for (const o of offers) {
    const a = ADAPTOR[o.kind] as Adaptor;
    const k = a.siapkan(job.model_key, job.input, (fid) => `${BASE}/api/studio/berkas/${fid}`);
    if (!k) continue;
    let key: string;
    try {
      key = dekrip(o.api_key_enc);
    } catch {
      await tandaiGagal(o.provider_id, "kunci tidak bisa dibaca");
      continue;
    }
    const res = await a.buat(key, k);
    await pool.query(`update studio_job set tried = array_append(tried, $2), updated_at=now() where id=$1`, [id, o.id]);
    if ("taskId" in res) {
      await tandaiOk(o.provider_id);
      await pool.query(
        `update studio_job set status='jalan', offer_id=$2, provider_id=$3, task_id=$4, checked_at=now(), updated_at=now() where id=$1 and status='antri'`,
        [id, o.id, o.provider_id, res.taskId],
      );
      return;
    }
    if (!res.kodeKlien) await tandaiGagal(o.provider_id, res.error, res.saldoHabis);
  }
  await gagalKembalikan(id, "Semua server sedang sibuk. Koin sudah dikembalikan, coba lagi sebentar.");
}

async function gagalKembalikan(id: number, pesan: string) {
  const r = await pool.query<{ user_id: string; price_koin: number; model_key: string }>(
    `update studio_job set status='gagal', error=$2, updated_at=now() where id=$1 and status in ('antri','jalan') returning user_id, price_koin, model_key`,
    [id, pesan],
  );
  const j = r.rows[0];
  if (j) await tambah(j.user_id, j.price_koin, `Pengembalian: ${modelOf(j.model_key)?.nama ?? "Studio"} gagal`);
}

// Biaya nyata per satuan = median 5 job sukses terakhir di penawaran ini → menggantikan perkiraan katalog.
async function pelajariBiaya(offerId: number) {
  const r = await pool.query<{ m: Num | null }>(
    `select percentile_cont(0.5) within group (order by c) m from (
       select cost_usd/nullif(units,0) c from studio_job where offer_id=$1 and status='selesai' and cost_usd > 0 order by created_at desc limit 5) x`,
    [offerId],
  );
  const m = r.rows[0]?.m;
  if (m == null || !(n(m) > 0)) return;
  const o = await pool.query<{ model_key: string; variant: string }>(
    `update ai_offer set cost_usd=$2, cost_src='terukur', updated_at=now() where id=$1 returning model_key, variant`,
    [offerId, n(m)],
  );
  if (o.rows[0]) await hitungUlangAcuan(o.rows[0].model_key, o.rows[0].variant);
}

export async function cekJob(id: number, paksa = false) {
  let job = await ambil(id);
  if (!job) return null;
  if (job.status === "antri" && Date.now() - new Date(job.created_at).getTime() > 3 * 60_000) {
    await gagalKembalikan(id, "Pekerjaan macet. Koin sudah dikembalikan.");
    return ambil(id);
  }
  if (job.status !== "jalan" || !job.provider_id || !job.task_id) return job;
  const instan = job.task_id.startsWith("lokal:"); // penyedia yang langsung mengembalikan hasil (suara)
  if (!paksa && !instan && job.checked_at && Date.now() - new Date(job.checked_at).getTime() < 4000) return job;
  const klaim = await pool.query(`update studio_job set checked_at=now() where id=$1 and status='jalan' and ($2 or checked_at is null or checked_at < now() - interval '3 seconds') returning id`, [id, instan]);
  if (!klaim.rowCount) return job;
  const p = await penyedia(job.provider_id);
  const a = p && ADAPTOR[p.kind];
  if (!p || !a) {
    await gagalKembalikan(id, "Server tidak tersedia. Koin sudah dikembalikan.");
    return ambil(id);
  }
  const res = await a.cek(dekrip(p.api_key_enc), job.task_id, n(p.usd_per_credit), { model: job.model_key, varian: job.variant, satuan: n(job.units), input: job.input });
  if (res.state === "selesai") {
    const u = await pool.query(
      `update studio_job set status='selesai', result_urls=$2, cost_usd=$3, updated_at=now() where id=$1 and status='jalan' returning id`,
      [id, res.urls, res.biayaUsd],
    );
    if (u.rowCount && job.offer_id && res.biayaUsd) await pelajariBiaya(job.offer_id);
    if (u.rowCount) {
      if (res.urls.every((x) => x.startsWith("lokal:"))) await simpanHasil(id, res.urls);
      else void simpanHasil(id, res.urls);
    }
  } else if (res.state === "gagal") {
    console.error("studio job gagal", id, p.kind, res.pesan);
    const pesan = /nsfw|sensitive|policy|safety|inappropriate|prohibited/i.test(res.pesan)
      ? "Permintaan ditolak filter konten. Ubah deskripsi lalu coba lagi. Koin sudah dikembalikan."
      : "Gagal membuat hasil. Koin sudah dikembalikan.";
    // Gagal tanpa kena biaya → coba penyedia lain yang lebih mahal sedikit (pelanggan sudah bayar).
    const lain = !res.biayaUsd && !/filter konten/.test(pesan) ? await penawaranAktif(job.model_key, job.variant, job.tried) : [];
    if (lain.length) {
      const back = await pool.query(`update studio_job set status='antri', task_id=null, updated_at=now() where id=$1 and status='jalan' returning id`, [id]);
      if (back.rowCount) await kirim(id);
    } else {
      if (res.biayaUsd) await pool.query(`update studio_job set cost_usd=$2 where id=$1`, [id, res.biayaUsd]);
      await gagalKembalikan(id, pesan);
    }
  } else if (Date.now() - new Date(job.created_at).getTime() > 60 * 60_000) {
    await gagalKembalikan(id, "Pembuatan terlalu lama. Koin sudah dikembalikan.");
  }
  job = await ambil(id);
  return job;
}

// ---------------- Simpan hasil di server sendiri ----------------
// Penyedia menghapus hasil setelah ~14 hari; salinan disimpan di DATA_DIR selama SIMPAN_HARI (bawaan 90 hari).
export const DIR_HASIL = path.join(process.env.DATA_DIR || "/app/data", "studio");
const SIMPAN_HARI = Math.max(7, Number(process.env.STUDIO_SIMPAN_HARI) || 90);
const MAKS_BYTE = 400 * 1024 * 1024;
const EKS: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "video/mp4": "mp4", "audio/mpeg": "mp3", "audio/wav": "wav", "audio/x-wav": "wav" };

async function simpanHasil(id: number, urls: string[]) {
  try {
    await mkdir(DIR_HASIL, { recursive: true });
    const files: string[] = [];
    for (let i = 0; i < urls.length; i++) {
      const lokal = /^lokal:(sementara-[\w-]+\.mp3)$/.exec(urls[i]);
      if (lokal) {
        const nama = `${id}-${i}.mp3`;
        await rename(path.join(DIR_HASIL, lokal[1]), path.join(DIR_HASIL, nama));
        files.push(nama);
        continue;
      }
      if (!/^https:\/\//.test(urls[i])) return;
      const r = await fetch(urls[i], { signal: AbortSignal.timeout(300_000) });
      if (!r.ok || !r.body) return;
      if (Number(r.headers.get("content-length") || 0) > MAKS_BYTE) return;
      const type = (r.headers.get("content-type") || "").split(";")[0];
      const nama = `${id}-${i}.${EKS[type] ?? "bin"}`;
      await pipeline(Readable.fromWeb(r.body as never), createWriteStream(path.join(DIR_HASIL, nama)));
      files.push(nama);
    }
    await pool.query(`update studio_job set result_files=$2 where id=$1`, [id, files]);
    await keProyek(id, files);
  } catch (e) {
    console.error("studio simpan hasil", id, e instanceof Error ? e.message : e);
  }
}

// Salin hasil job proyek ke Drive proyek (base64 di project_doc) supaya muncul di Hasil AI, Drive, dan papan tugas.
const MAKS_KE_DRIVE = 40 * 1024 * 1024;
export async function keProyek(id: number, files: string[]) {
  const j = await ambil(id);
  if (!j?.project_id) return;
  const m = modelOf(j.model_key);
  const { saveDoc } = await import("../docs");
  for (let i = 0; i < files.length; i++) {
    const ext = files[i].split(".").pop() ?? "";
    const dir = ["jpg", "png", "webp"].includes(ext) ? "media" : ext === "mp4" ? "video" : ["mp3", "wav"].includes(ext) ? "audio" : "";
    if (!dir) continue;
    const st = await stat(path.join(DIR_HASIL, files[i])).catch(() => null);
    if (!st || st.size > MAKS_KE_DRIVE) continue;
    const p = `${dir}/ai-${id}${files.length > 1 ? `-${i + 1}` : ""}.${ext}`;
    await saveDoc(Number(j.project_id), p, (await readFile(path.join(DIR_HASIL, files[i]))).toString("base64"));
    const prompt = String(j.input.prompt ?? j.input.teks ?? "").replace(/\s+/g, " ").slice(0, 70);
    await pool.query(`update project_task set title=$3, biaya=$4, catatan=coalesce(catatan, $5) where project_id=$1 and hasil=$2`, [
      j.project_id, p, `${m?.nama ?? "Studio AI"}: ${prompt || p}`.slice(0, 200), i === 0 ? j.price_koin : null, `Dibuat di Studio AI proyek. Prompt: ${String(j.input.prompt ?? j.input.teks ?? "").slice(0, 1500)}`,
    ]);
  }
}

async function bersihkanHasilLama() {
  const batas = Date.now() - SIMPAN_HARI * 86400_000;
  const xs = await readdir(DIR_HASIL).catch(() => [] as string[]);
  for (const f of xs) {
    const st = await stat(path.join(DIR_HASIL, f)).catch(() => null);
    if (st && st.mtimeMs < batas) await unlink(path.join(DIR_HASIL, f)).catch(() => {});
  }
}

// Dijalankan berkala dari instrumentation.ts: selesaikan job yang ditinggal pelanggan, bersihkan file, segarkan kurs & harga.
let sweepJalan = false;
let terakhirJam = 0;
export async function sweep() {
  if (sweepJalan) return;
  sweepJalan = true;
  try {
    const r = await pool.query<{ id: number }>(
      `select id from studio_job where status in ('antri','jalan') and (checked_at is null or checked_at < now() - interval '15 seconds') order by id limit 25`,
    );
    for (const x of r.rows) await cekJob(x.id, true).catch((e) => console.error("sweep job", x.id, e));
    if (Date.now() - terakhirJam > 3600_000) {
      terakhirJam = Date.now();
      // Bersih-bersih per jam (bukan tiap 20 detik): unggahan sementara, sesi login & kode verifikasi kedaluwarsa.
      await pool.query(`delete from studio_file where created_at < now() - interval '24 hours'`);
      await pool.query(`delete from "session" where "expiresAt" < now() - interval '1 day'`).catch(() => {});
      await pool.query(`delete from "verification" where "expiresAt" < now() - interval '1 day'`).catch(() => {});
      await segarkanKurs().catch(() => {});
      await bersihkanHasilLama().catch(() => {});
      // job selesai yang belum punya salinan (mis. server restart saat mengunduh)
      const blm = await pool.query<{ id: number; result_urls: string[] }>(
        `select id, result_urls from studio_job where status='selesai' and result_files is null and updated_at > now() - interval '10 days' limit 20`,
      );
      for (const b of blm.rows) await simpanHasil(b.id, b.result_urls);
      await hitungUlangSemua().catch((e) => console.error("hitung ulang harga", e));
    }
  } finally {
    sweepJalan = false;
  }
}

export function publikJob(j: Job) {
  const m = modelOf(j.model_key);
  return {
    id: j.id,
    model: j.model_key,
    nama: m?.nama ?? j.model_key,
    kategori: m?.kategori ?? "gambar",
    prompt: String(j.input.prompt ?? j.input.teks ?? "").slice(0, 200),
    koin: j.price_koin,
    status: j.status,
    error: j.status === "gagal" ? j.error : null,
    hasil: j.status === "selesai" ? (j.result_urls ?? []).map((_, i) => `/api/studio/hasil/${j.id}?i=${i}`) : [],
    dibuat: j.created_at,
    proyek: j.project_id ? Number(j.project_id) : null,
  };
}

export async function riwayatJob(userId: string, limit = 24, projectId?: number) {
  const r = projectId
    ? await pool.query<Job>(`select * from studio_job where user_id=$1 and project_id=$3 order by created_at desc limit $2`, [userId, limit, projectId])
    : await pool.query<Job>(`select * from studio_job where user_id=$1 order by created_at desc limit $2`, [userId, limit]);
  return r.rows;
}

export { MODELS, hargaDari, type TabelHarga };
