import { NextResponse } from "next/server";
import { getUser } from "@/lib/session";
import { BASE_URL } from "@/lib/auth";
import { batasCepat } from "@/lib/batas";
import { cekBentukKunci, simpanKunci, type Penyedia } from "@/lib/tiktok-suara";

/** Simpan / hapus kunci API suara AI milik pelanggan. Kunci tidak pernah dikirim balik ke browser. */
export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.redirect(`${BASE_URL}/masuk?next=/app/profil`, 303);
  const balik = (q: string) => NextResponse.redirect(`${BASE_URL}/app/profil?${q}#suara`, 303);
  if (!batasCepat(`suara-kunci:${user.id}`, 10, 300)) return balik("suara=batas");
  const f = await req.formData();
  const p = String(f.get("penyedia") ?? "") as Penyedia;
  if (p !== "google" && p !== "elevenlabs") return balik("suara=salah");
  if (f.get("hapus")) { await simpanKunci(user.id, p, ""); return balik("suara=hapus"); }
  const kunci = String(f.get("kunci") ?? "").trim().slice(0, 6000);
  if (!kunci) return balik("suara=kosong");
  const salah = cekBentukKunci(p, kunci);
  if (salah) return balik(`suara=salah&p=${p}`);
  await simpanKunci(user.id, p, kunci);
  return balik("suara=ok");
}
