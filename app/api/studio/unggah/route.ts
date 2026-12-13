// Unggah foto acuan (untuk video dari foto / edit gambar). Disimpan 24 jam.
import { randomBytes } from "node:crypto";
import { getUser } from "@/lib/session";
import { batasCepat } from "@/lib/batas";
import { pool } from "@/lib/db";

export const dynamic = "force-dynamic";
const MAX = 8 * 1024 * 1024;
const BOLEH = ["image/png", "image/jpeg", "image/webp"];

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return Response.json({ error: "Silakan masuk dulu." }, { status: 401 });
  if (!batasCepat(`unggah:${user.id}`, 10, 60)) return Response.json({ error: "Terlalu banyak unggahan. Tunggu sebentar." }, { status: 429 });
  const form = await req.formData().catch(() => null);
  const f = form?.get("file");
  if (!(f instanceof File)) return Response.json({ error: "Pilih foto dulu." }, { status: 400 });
  if (!BOLEH.includes(f.type)) return Response.json({ error: "Format foto harus JPG, PNG, atau WEBP." }, { status: 400 });
  if (f.size > MAX) return Response.json({ error: "Ukuran foto maksimal 8 MB." }, { status: 400 });
  const buf = Buffer.from(await f.arrayBuffer());
  // cek tanda tangan file, jangan percaya type dari browser saja
  const sig = buf.subarray(0, 12).toString("hex");
  const asli = sig.startsWith("89504e47") ? "image/png" : sig.startsWith("ffd8ff") ? "image/jpeg" : sig.startsWith("52494646") && sig.slice(16, 24) === "57454250" ? "image/webp" : null;
  if (!asli) return Response.json({ error: "File bukan foto yang valid." }, { status: 400 });
  const id = randomBytes(16).toString("hex");
  await pool.query(`insert into studio_file (id, user_id, mime, data) values ($1,$2,$3,$4)`, [id, user.id, asli, buf]);
  return Response.json({ id });
}
