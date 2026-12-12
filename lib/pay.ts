// Pembayaran otomatis lewat iPaymu (QRIS & VA). Status selalu diverifikasi ulang ke iPaymu, bukan dipercaya dari notifikasi.
import crypto from "node:crypto";
import { pool } from "./db";
import { BASE_URL } from "./auth";
import { PLANS, AKTIF_PLANS, minMonths, type PlanId } from "./plans";
import { PAKET_ISI } from "./koin";

const VA = process.env.IPAYMU_VA || "";
const KEY = process.env.IPAYMU_API_KEY || "";
const HOST = process.env.IPAYMU_HOST || (process.env.IPAYMU_SANDBOX === "1" ? "https://sandbox.ipaymu.com" : "https://my.ipaymu.com");

export const payReady = () => !!VA && !!KEY;

function headers(body: string) {
  const bodyHash = crypto.createHash("sha256").update(body).digest("hex").toLowerCase();
  const signature = crypto.createHmac("sha256", KEY).update(`POST:${VA}:${bodyHash}:${KEY}`).digest("hex");
  const d = new Date(Date.now() + 7 * 3600_000).toISOString(); // WIB
  const timestamp = d.slice(0, 19).replace(/[-T:]/g, "");
  return { "content-type": "application/json", accept: "application/json", va: VA, signature, timestamp };
}

async function api<T>(path: string, payload: Record<string, unknown>): Promise<T> {
  const body = JSON.stringify(payload);
  const r = await fetch(`${HOST}${path}`, { method: "POST", headers: headers(body), body });
  const j = (await r.json().catch(() => ({}))) as { Status?: number; Message?: string; Data?: T };
  if (j.Status !== 200 || !j.Data) throw new Error(j.Message || `iPaymu ${r.status}`);
  return j.Data;
}

export type Item = { kind: "koin"; amount: number } | { kind: "plan"; plan: PlanId; months?: number };

export function priceOf(it: Item) {
  if (it.kind === "koin") return PAKET_ISI.includes(it.amount) ? { amount: it.amount, label: `Isi ${it.amount.toLocaleString("id-ID")} koin`, item: String(it.amount) } : null;
  const p = PLANS[it.plan];
  // Hanya paket yang sedang dijual. Paket lama (Hemat/Pro) membuka semua tim tanpa minimal 3 bulan.
  if (!p || p.price <= 0 || !AKTIF_PLANS.includes(p.id)) return null;
  const min = minMonths(p);
  const m = Math.round(Number(it.months ?? min));
  if (![1, 3, 6, 12].includes(m) || m < min) return null;
  return { amount: p.price * m, label: `Paket ${p.name} ${m} bulan`, item: m === 1 ? p.id : `${p.id}:${m}` };
}

export async function createPayment(user: { id: string; name: string; email: string }, it: Item) {
  const pr = priceOf(it);
  if (!pr) throw new Error("Item tidak valid");
  const orderId = `AX${Date.now().toString(36).toUpperCase()}${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
  await pool.query(`insert into payment (order_id, user_id, kind, item, amount, provider) values ($1,$2,$3,$4,$5,'ipaymu')`, [
    orderId, user.id, it.kind, pr.item, pr.amount,
  ]);
  const data = await api<{ SessionID: string; Url: string }>("/api/v2/payment", {
    product: [pr.label],
    qty: ["1"],
    price: [String(pr.amount)],
    referenceId: orderId,
    returnUrl: `${BASE_URL}/app/bayar/${orderId}`,
    cancelUrl: `${BASE_URL}/app/bayar/${orderId}`,
    notifyUrl: `${BASE_URL}/api/bayar/notif`,
    buyerName: user.name.slice(0, 60),
    buyerEmail: user.email,
    expired: 24,
    expiredType: "hours",
  });
  await pool.query(`update payment set provider_ref=$2 where order_id=$1`, [orderId, data.SessionID]);
  return data.Url;
}

type Trx = { TransactionId: number; ReferenceId?: string; Status: number; StatusDesc?: string; Amount?: number; Total?: number };

// Cek status asli ke iPaymu lalu penuhi pesanan bila lunas. Aman dipanggil berkali-kali.
export async function settle(orderId: string, trxId?: string | number) {
  const r = await pool.query<{ id: number; user_id: string; kind: string; item: string; amount: number; status: string }>(
    `select id, user_id, kind, item, amount, status from payment where order_id=$1`, [orderId],
  );
  const p = r.rows[0];
  if (!p || p.status === "paid" || !trxId) return p?.status ?? "unknown";
  const t = await api<Trx>("/api/v2/transaction", { transactionId: Number(trxId) });
  if (String(t.ReferenceId ?? "") !== orderId) return "mismatch"; // wajib cocok, tolak kalau kosong
  if (t.Status !== 1) return t.Status === -2 || t.Status === 2 ? "failed" : "pending";
  if (Number(t.Amount ?? t.Total ?? 0) < p.amount) return "mismatch";
  // Satu transaksi iPaymu hanya boleh melunasi satu pesanan (dijaga juga oleh unique index).
  const used = await pool.query(`select 1 from payment where provider='ipaymu' and provider_ref=$1 and status='paid' and id<>$2`, [String(trxId), p.id]);
  if (used.rowCount) return "mismatch";
  // Tandai lunas dan berikan isinya dalam satu transaksi: tidak ada lunas tanpa isi, dan tidak ada isi dobel.
  const c = await pool.connect();
  try {
    await c.query("begin");
    const u = await c.query(`update payment set status='paid', paid_at=now(), provider_ref=$2 where id=$1 and status<>'paid'`, [p.id, String(trxId)]);
    if (!u.rowCount) {
      await c.query("rollback");
      return "paid"; // sudah diproses
    }
    if (p.kind === "koin") {
      const amt = Number(p.item);
      const k = await c.query<{ koin: number }>(`update "user" set koin = koin + $2 where id=$1 returning koin`, [p.user_id, amt]);
      if (!k.rowCount) throw new Error("user hilang");
      await c.query(`insert into koin_log (user_id, amount, balance, reason, by_email) values ($1,$2,$3,$4,'ipaymu')`, [p.user_id, amt, k.rows[0].koin, `Isi koin (${orderId})`]);
    } else {
      const [planId, mStr] = p.item.split(":");
      const months = Math.max(1, Number(mStr || 1));
      // Langganan per platform: tiap paket punya masa aktif sendiri (user_plan), jadi beli TikTok tidak menghapus Ebook.
      await c.query(
        `insert into user_plan (user_id, plan, until)
           select $1, $2, greatest(now(), coalesce((select case when plan=$2 then "planUntil" end from "user" where id=$1), now())) + make_interval(days => $3::int)
         on conflict (user_id, plan) do update set until = greatest(user_plan.until, now()) + make_interval(days => $3::int), updated_at = now()`,
        [p.user_id, planId, months * 30],
      );
      // Paket utama (kolom lama) diisi kalau masih Gratis/habis atau paket yang sama, supaya tampilan lama tetap benar.
      await c.query(
        `update "user" set plan=$2, "planUntil"=(select until from user_plan where user_id=$1 and plan=$2), "updatedAt"=now()
         where id=$1 and (plan=$2 or plan is null or plan='gratis' or "planUntil" is null or "planUntil" < now())`,
        [p.user_id, planId],
      );
      await c.query(`insert into plan_log (user_id, plan, plan_until, changed_by) select user_id, plan, until, $3 from user_plan where user_id=$1 and plan=$2`, [p.user_id, planId, `ipaymu:${orderId}`]);
    }
    await c.query("commit");
  } catch (e) {
    await c.query("rollback").catch(() => undefined);
    // Pelanggaran unique index (transaksi iPaymu sama dipakai dua pesanan) = tolak.
    if ((e as { code?: string }).code === "23505") return "mismatch";
    throw e;
  } finally {
    c.release();
  }
  return "paid";
}

export async function getPayment(userId: string, orderId: string) {
  const r = await pool.query<{ order_id: string; kind: string; item: string; amount: number; status: string; created_at: Date }>(
    `select order_id, kind, item, amount, status, created_at from payment where user_id=$1 and order_id=$2`, [userId, orderId],
  );
  return r.rows[0] ?? null;
}
