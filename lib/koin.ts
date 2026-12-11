// Dompet Koin Axelon: 1 koin = Rp1. Dipakai saat kuota harian gratis habis.
import { pool } from "./db";
import { takeQuota, refundQuota } from "./quota";
import type { Plan } from "./plans";

export const HARGA = { gambar: 150 } as const; // koin per item setelah kuota harian habis
export const PAKET_ISI = [5000, 10000, 20000, 50000, 100000, 250000];

export async function saldo(userId: string) {
  const r = await pool.query<{ koin: number }>(`select koin from "user" where id=$1`, [userId]);
  return Number(r.rows[0]?.koin ?? 0);
}

async function log(userId: string, amount: number, balance: number, reason: string, by?: string) {
  await pool.query(`insert into koin_log (user_id, amount, balance, reason, by_email) values ($1,$2,$3,$4,$5)`, [userId, amount, balance, reason, by ?? null]);
}

// Potong koin secara atomik. null kalau saldo kurang.
export async function pakai(userId: string, amount: number, reason: string) {
  const r = await pool.query<{ koin: number }>(`update "user" set koin = koin - $2 where id=$1 and koin >= $2 returning koin`, [userId, amount]);
  if (!r.rowCount) return null;
  await log(userId, -amount, r.rows[0].koin, reason);
  return r.rows[0].koin;
}

export async function tambah(userId: string, amount: number, reason: string, by?: string) {
  const r = await pool.query<{ koin: number }>(`update "user" set koin = greatest(koin + $2, 0) where id=$1 returning koin`, [userId, amount]);
  if (!r.rowCount) return null;
  await log(userId, amount, r.rows[0].koin, reason, by);
  return r.rows[0].koin;
}

export async function riwayat(userId: string, limit = 30) {
  const r = await pool.query<{ amount: number; balance: number; reason: string; created_at: Date }>(
    `select amount, balance, reason, created_at from koin_log where user_id=$1 order by created_at desc limit $2`,
    [userId, limit],
  );
  return r.rows;
}

// Ambil jatah 1 gambar: kuota harian dulu, lalu koin. Kembalikan cara bayar, atau null kalau tidak bisa.
export type Charge = { via: "kuota" } | { via: "koin"; sisa: number };
export async function ambilGambar(userId: string, plan: Plan): Promise<Charge | null> {
  if (await takeQuota(userId, "image", plan.imagePerDay)) return { via: "kuota" };
  const sisa = await pakai(userId, HARGA.gambar, "Gambar AI");
  return sisa == null ? null : { via: "koin", sisa };
}
export async function kembalikanGambar(userId: string, c: Charge) {
  if (c.via === "kuota") await refundQuota(userId, "image");
  else await tambah(userId, HARGA.gambar, "Pengembalian: gambar gagal");
}
