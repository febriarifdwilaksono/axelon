import { NextResponse } from "next/server";
import { getUser } from "@/lib/session";
import { getProject } from "@/lib/projects";
import { BASE_URL } from "@/lib/auth";
import { deleteDoc, saveDoc } from "@/lib/docs";
import { aturProyek, bersihSetelan } from "@/lib/workspace";

// Pengaturan proyek dari ruang kerja: judul, tujuan, tenggat, warna brand, website, kategori, logo.
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  if (!user) return NextResponse.redirect(`${BASE_URL}/masuk`, 303);
  const { id } = await params;
  const p = await getProject(user.id, Number(id) || -1);
  if (!p) return NextResponse.redirect(`${BASE_URL}/app/proyek`, 303);
  const f = await req.formData();
  const setelan = bersihSetelan({ warna1: f.get("warna1"), warna2: f.get("warna2"), website: f.get("website"), kategori: f.get("kategori"), modul: f.get("pilih_modul") ? f.getAll("modul") : undefined }, p.setelan ?? {});
  let galat = "";
  const logo = f.get("logo");
  if (f.get("hapus_logo") && setelan.logo) {
    await deleteDoc(p.id, setelan.logo);
    delete setelan.logo;
  } else if (logo instanceof File && logo.size) {
    const buf = Buffer.from(await logo.arrayBuffer());
    const ext = buf[0] === 0xff && buf[1] === 0xd8 ? "jpg" : buf.subarray(0, 4).toString("hex") === "89504e47" ? "png" : buf.subarray(0, 4).toString() === "RIFF" && buf.subarray(8, 12).toString() === "WEBP" ? "webp" : "";
    if (!ext) galat = "logo-jenis";
    else if (buf.length > 1_000_000) galat = "logo-besar";
    else {
      if (setelan.logo && setelan.logo !== `brand/logo.${ext}`) await deleteDoc(p.id, setelan.logo);
      await saveDoc(p.id, `brand/logo.${ext}`, buf.toString("base64"));
      setelan.logo = `brand/logo.${ext}`;
    }
  }
  await aturProyek(user.id, p.id, { title: String(f.get("judul") ?? ""), tujuan: String(f.get("tujuan") ?? ""), due: String(f.get("tenggat") ?? "") || null, setelan });
  return NextResponse.redirect(`${BASE_URL}/app/proyek/${p.id}?tab=atur&${galat ? `galat=${galat}` : "ok=1"}`, 303);
}
