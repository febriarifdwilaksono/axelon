import { pool } from "./db";

export const PROFIL_FIELDS = [
  { key: "nama", label: "Nama usaha / brand", hint: "mis. Akrilik Cirebon" },
  { key: "produk", label: "Produk atau jasa utama", hint: "apa yang dijual, varian, keunggulan" },
  { key: "target", label: "Target pembeli", hint: "usia, kota, kebiasaan, masalah mereka" },
  { key: "harga", label: "Kisaran harga", hint: "mis. Rp25rb - Rp150rb" },
  { key: "kanal", label: "Tempat jualan", hint: "Shopee, Tokopedia, TikTok Shop, WA, Instagram, toko offline" },
  { key: "gaya", label: "Gaya bahasa", hint: "santai gw/lu, sopan kak, formal, lucu" },
  { key: "warna", label: "Warna & kesan brand", hint: "mis. biru tua + putih, kesan premium" },
  { key: "fakta", label: "Fakta yang boleh dipakai", hint: "jumlah pembeli, rating, sertifikat, garansi, testimoni asli" },
] as const;

export type Profil = Partial<Record<(typeof PROFIL_FIELDS)[number]["key"], string>>;

export async function getProfil(userId: string): Promise<Profil> {
  const r = await pool.query<{ profil: Profil }>(`select profil from "user" where id=$1`, [userId]);
  return r.rows[0]?.profil ?? {};
}

export async function saveProfil(userId: string, data: Profil) {
  const clean: Profil = {};
  for (const f of PROFIL_FIELDS) {
    const v = String(data[f.key] ?? "").trim().slice(0, 1000);
    if (v) clean[f.key] = v;
  }
  await pool.query(`update "user" set profil=$2 where id=$1`, [userId, JSON.stringify(clean)]);
  return clean;
}

export function profilText(p: Profil) {
  const rows = PROFIL_FIELDS.filter((f) => p[f.key]).map((f) => `- ${f.label}: ${p[f.key]}`);
  return rows.join("\n");
}
