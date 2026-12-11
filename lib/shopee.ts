// Konektor resmi Shopee Open Platform v2 (tanpa cookies).
// Butuh SHOPEE_PARTNER_ID + SHOPEE_PARTNER_KEY dari app di open.shopee.com.
import crypto from "node:crypto";
import { pool } from "./db";
import { BASE_URL } from "./auth";

const HOST = process.env.SHOPEE_HOST || "https://partner.shopeemobile.com";
const PARTNER_ID = Number(process.env.SHOPEE_PARTNER_ID || 0);
const PARTNER_KEY = process.env.SHOPEE_PARTNER_KEY || "";

export const shopeeReady = () => PARTNER_ID > 0 && PARTNER_KEY.length > 0;
export const SHOPEE_CALLBACK = `${BASE_URL}/api/shopee/callback`;

const now = () => Math.floor(Date.now() / 1000);
const sign = (base: string) => crypto.createHmac("sha256", PARTNER_KEY).update(base).digest("hex");

// ---------- enkripsi token di database ----------
function encKey() {
  const secret = process.env.SHOPEE_TOKEN_SECRET || process.env.BETTER_AUTH_SECRET || "";
  return crypto.createHash("sha256").update("axelon-shopee:" + secret).digest();
}
export function seal(plain: string) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv("aes-256-gcm", encKey(), iv);
  const data = Buffer.concat([c.update(plain, "utf8"), c.final()]);
  return [iv, c.getAuthTag(), data].map((b) => b.toString("base64url")).join(".");
}
export function unseal(box: string) {
  const [iv, tag, data] = box.split(".").map((s) => Buffer.from(s, "base64url"));
  const d = crypto.createDecipheriv("aes-256-gcm", encKey(), iv);
  d.setAuthTag(tag);
  return Buffer.concat([d.update(data), d.final()]).toString("utf8");
}

// ---------- state OAuth (ditandatangani, kedaluwarsa 15 menit) ----------
export function makeState(userId: string) {
  const body = Buffer.from(JSON.stringify({ u: userId, t: now() })).toString("base64url");
  const mac = crypto.createHmac("sha256", encKey()).update(body).digest("base64url");
  return `${body}.${mac}`;
}
export function readState(state: string): string | null {
  const [body, mac] = state.split(".");
  if (!body || !mac) return null;
  const good = crypto.createHmac("sha256", encKey()).update(body).digest("base64url");
  if (good.length !== mac.length || !crypto.timingSafeEqual(Buffer.from(good), Buffer.from(mac))) return null;
  const p = JSON.parse(Buffer.from(body, "base64url").toString()) as { u: string; t: number };
  return now() - p.t < 900 ? p.u : null;
}

// ---------- otorisasi ----------
export function authLink(userId: string) {
  const path = "/api/v2/shop/auth_partner";
  const ts = now();
  const redirect = `${SHOPEE_CALLBACK}?state=${encodeURIComponent(makeState(userId))}`;
  const q = new URLSearchParams({
    partner_id: String(PARTNER_ID),
    timestamp: String(ts),
    sign: sign(`${PARTNER_ID}${path}${ts}`),
    redirect,
  });
  return `${HOST}${path}?${q}`;
}

type TokenResp = { access_token?: string; refresh_token?: string; expire_in?: number; error?: string; message?: string };

async function publicPost(path: string, body: Record<string, unknown>): Promise<TokenResp> {
  const ts = now();
  const q = new URLSearchParams({ partner_id: String(PARTNER_ID), timestamp: String(ts), sign: sign(`${PARTNER_ID}${path}${ts}`) });
  const r = await fetch(`${HOST}${path}?${q}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ ...body, partner_id: PARTNER_ID }),
  });
  return (await r.json()) as TokenResp;
}

export type ShopRow = {
  id: number;
  user_id: string;
  shop_id: string;
  shop_name: string | null;
  region: string | null;
  access_token: string;
  refresh_token: string;
  expires_at: Date;
};

async function saveTokens(userId: string, shopId: string, t: TokenResp) {
  if (!t.access_token || !t.refresh_token) throw new Error(t.message || t.error || "Token Shopee tidak didapat");
  const exp = new Date(Date.now() + ((t.expire_in ?? 14400) - 120) * 1000);
  await pool.query(
    `insert into shopee_shop (user_id, shop_id, access_token, refresh_token, expires_at)
     values ($1,$2,$3,$4,$5)
     on conflict (user_id, shop_id) do update set access_token=$3, refresh_token=$4, expires_at=$5, updated_at=now()`,
    [userId, shopId, seal(t.access_token), seal(t.refresh_token), exp],
  );
}

export async function connectShop(userId: string, code: string, shopId: string) {
  const t = await publicPost("/api/v2/auth/token/get", { code, shop_id: Number(shopId) });
  await saveTokens(userId, shopId, t);
  const shop = await getShop(userId, shopId);
  if (shop) {
    const info = await shopCall<{ shop_name?: string; region?: string }>(shop, "/api/v2/shop/get_shop_info").catch(() => null);
    if (info) await pool.query(`update shopee_shop set shop_name=$1, region=$2 where id=$3`, [info.shop_name ?? null, info.region ?? null, shop.id]);
  }
}

export async function listShops(userId: string) {
  const r = await pool.query<ShopRow>(`select * from shopee_shop where user_id=$1 order by created_at`, [userId]);
  return r.rows;
}
export async function getShop(userId: string, shopId?: string) {
  const r = shopId
    ? await pool.query<ShopRow>(`select * from shopee_shop where user_id=$1 and shop_id=$2`, [userId, shopId])
    : await pool.query<ShopRow>(`select * from shopee_shop where user_id=$1 order by created_at limit 1`, [userId]);
  return r.rows[0] ?? null;
}
export async function removeShop(userId: string, shopId: string) {
  await pool.query(`delete from shopee_shop where user_id=$1 and shop_id=$2`, [userId, shopId]);
}

async function freshToken(shop: ShopRow) {
  if (new Date(shop.expires_at).getTime() > Date.now()) return unseal(shop.access_token);
  const t = await publicPost("/api/v2/auth/access_token/get", {
    refresh_token: unseal(shop.refresh_token),
    shop_id: Number(shop.shop_id),
  });
  await saveTokens(shop.user_id, shop.shop_id, t);
  return t.access_token!;
}

type Envelope<T> = { error?: string; message?: string; response?: T };

export async function shopCall<T = Record<string, unknown>>(
  shop: ShopRow,
  path: string,
  params: Record<string, string | number> = {},
  body?: Record<string, unknown>,
): Promise<T> {
  const token = await freshToken(shop);
  const ts = now();
  const q = new URLSearchParams({
    partner_id: String(PARTNER_ID),
    timestamp: String(ts),
    access_token: token,
    shop_id: shop.shop_id,
    sign: sign(`${PARTNER_ID}${path}${ts}${token}${shop.shop_id}`),
  });
  for (const [k, v] of Object.entries(params)) q.set(k, String(v));
  const r = await fetch(`${HOST}${path}?${q}`, {
    method: body ? "POST" : "GET",
    headers: body ? { "content-type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const j = (await r.json()) as Envelope<T> & T;
  if (j.error) throw new Error(`${j.error}: ${j.message ?? ""}`.trim());
  return (j.response ?? j) as T;
}

// ---------- fungsi siap pakai ----------
export type Item = { item_id: number; item_name: string; item_status: string; price?: number; stock?: number; has_model?: boolean };

export async function listItems(shop: ShopRow, limit = 50, status = "NORMAL"): Promise<Item[]> {
  const ids: number[] = [];
  let offset = 0;
  while (ids.length < limit) {
    const r = await shopCall<{ item?: { item_id: number }[]; has_next_page?: boolean; next_offset?: number }>(
      shop,
      "/api/v2/product/get_item_list",
      { offset, page_size: Math.min(100, limit - ids.length), item_status: status },
    );
    ids.push(...(r.item ?? []).map((i) => i.item_id));
    if (!r.has_next_page) break;
    offset = r.next_offset ?? offset + 100;
  }
  const out: Item[] = [];
  for (let i = 0; i < ids.length; i += 50) {
    const r = await shopCall<{
      item_list?: {
        item_id: number;
        item_name: string;
        item_status: string;
        has_model?: boolean;
        price_info?: { current_price: number; original_price: number }[];
        stock_info_v2?: { summary_info?: { total_available_stock?: number } };
      }[];
    }>(shop, "/api/v2/product/get_item_base_info", { item_id_list: ids.slice(i, i + 50).join(",") });
    for (const it of r.item_list ?? [])
      out.push({
        item_id: it.item_id,
        item_name: it.item_name,
        item_status: it.item_status,
        has_model: it.has_model,
        price: it.price_info?.[0]?.current_price,
        stock: it.stock_info_v2?.summary_info?.total_available_stock,
      });
  }
  return out;
}

export async function listModels(shop: ShopRow, itemId: number) {
  return shopCall<{
    model?: { model_id: number; model_name?: string; price_info?: { current_price: number }[]; stock_info_v2?: { summary_info?: { total_available_stock?: number } } }[];
  }>(shop, "/api/v2/product/get_model_list", { item_id: itemId });
}

export async function updatePrice(shop: ShopRow, itemId: number, price: number, modelId?: number) {
  return shopCall(shop, "/api/v2/product/update_price", {}, {
    item_id: itemId,
    price_list: [{ model_id: modelId ?? 0, original_price: price }],
  });
}

export async function updateStock(shop: ShopRow, itemId: number, stock: number, modelId?: number) {
  return shopCall(shop, "/api/v2/product/update_stock", {}, {
    item_id: itemId,
    stock_list: [{ model_id: modelId ?? 0, seller_stock: [{ stock }] }],
  });
}

export type Order = { order_sn: string; order_status: string; total_amount?: number; create_time?: number; buyer_username?: string; item_list?: { item_name: string; model_quantity_purchased: number }[] };

export async function listOrders(shop: ShopRow, days = 7, status?: string): Promise<Order[]> {
  const to = now();
  const from = to - Math.min(days, 15) * 86400;
  const sns: string[] = [];
  let cursor = "";
  for (let page = 0; page < 5; page++) {
    const p: Record<string, string | number> = { time_range_field: "create_time", time_from: from, time_to: to, page_size: 100, cursor };
    if (status) p.order_status = status;
    const r = await shopCall<{ order_list?: { order_sn: string }[]; more?: boolean; next_cursor?: string }>(shop, "/api/v2/order/get_order_list", p);
    sns.push(...(r.order_list ?? []).map((o) => o.order_sn));
    if (!r.more) break;
    cursor = r.next_cursor ?? "";
  }
  const out: Order[] = [];
  for (let i = 0; i < sns.length; i += 50) {
    const r = await shopCall<{ order_list?: Order[] }>(shop, "/api/v2/order/get_order_detail", {
      order_sn_list: sns.slice(i, i + 50).join(","),
      response_optional_fields: "total_amount,item_list,buyer_username",
    });
    out.push(...(r.order_list ?? []));
  }
  return out;
}

export const rp = (n?: number) => (n == null ? "-" : "Rp" + Math.round(n).toLocaleString("id-ID"));
