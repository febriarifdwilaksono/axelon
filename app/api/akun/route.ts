import { NextResponse } from "next/server";
import { getUser } from "@/lib/session";
import { pool } from "@/lib/db";
import { BASE_URL } from "@/lib/auth";

// Ubah nama tampilan akun dari halaman Pengaturan.
export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.redirect(`${BASE_URL}/masuk?next=/app/pengaturan`, 303);
  const f = await req.formData();
  const nama = String(f.get("nama") ?? "").replace(/\s+/g, " ").trim().slice(0, 60);
  if (nama.length >= 2) await pool.query(`update "user" set name=$2, "updatedAt"=now() where id=$1`, [user.id, nama]);
  return NextResponse.redirect(`${BASE_URL}/app/pengaturan?ok=akun`, 303);
}
