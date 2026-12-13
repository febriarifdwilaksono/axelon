import { NextResponse } from "next/server";
import { getUser } from "@/lib/session";
import { getProject } from "@/lib/projects";
import { BASE_URL } from "@/lib/auth";
import { cleanPath, deleteDoc, saveDoc } from "@/lib/docs";
import { UNGGAH, namaUnggah } from "@/lib/workspace";

// Unggah file pengguna ke Drive proyek (folder unggahan/). Agen bisa membacanya lewat baca_dokumen (teks).
// Teks disimpan apa adanya; gambar disimpan base64 seperti media buatan agen.
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  if (!user) return NextResponse.redirect(`${BASE_URL}/masuk`, 303);
  const { id } = await params;
  const p = await getProject(user.id, Number(id) || -1);
  if (!p) return NextResponse.redirect(`${BASE_URL}/app/proyek`, 303);
  const back = (q: string) => NextResponse.redirect(`${BASE_URL}/app/proyek/${p.id}?tab=drive${q}`, 303);
  const f = await req.formData();

  if (f.get("aksi") === "hapus") {
    const path = cleanPath(String(f.get("path") ?? ""));
    if (path && path.startsWith("unggahan/")) await deleteDoc(p.id, path);
    return back("");
  }

  const file = f.get("file");
  if (!(file instanceof File) || !file.size) return back("&galat=kosong");
  const { dasar, ext } = namaUnggah(file.name);
  const teks = (UNGGAH.teks.ext as readonly string[]).includes(ext);
  const gambar = (UNGGAH.gambar.ext as readonly string[]).includes(ext);
  if (!teks && !gambar) return back("&galat=jenis");
  if (file.size > (teks ? UNGGAH.teks.max : UNGGAH.gambar.max)) return back("&galat=besar");
  const path = cleanPath(`unggahan/${dasar}.${ext}`);
  if (!path) return back("&galat=nama");
  const buf = Buffer.from(await file.arrayBuffer());
  if (gambar) {
    // Cek isi benar-benar gambar (bukan hanya nama file).
    const jpg = buf[0] === 0xff && buf[1] === 0xd8;
    const png = buf.subarray(0, 4).toString("hex") === "89504e47";
    const webp = buf.subarray(0, 4).toString() === "RIFF" && buf.subarray(8, 12).toString() === "WEBP";
    if (!jpg && !png && !webp) return back("&galat=jenis");
  }
  await saveDoc(p.id, path, teks ? buf.toString("utf8") : buf.toString("base64"));
  return back("&ok=1");
}
