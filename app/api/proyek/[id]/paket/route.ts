import JSZip from "jszip";
import { getUser } from "@/lib/session";
import { getProject } from "@/lib/projects";
import { getDoc, listDocs } from "@/lib/docs";
import { field } from "@/lib/tiktok-cek";
import { BASE_URL } from "@/lib/auth";
import { batasCepat } from "@/lib/batas";

// Paket unggah TikTok satu video: video, cover/slide, caption siap tempel, komentar pin, checklist & jadwal.
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  const { id } = await params;
  if (!user) return Response.redirect(`${BASE_URL}/masuk?next=/app/proyek/${encodeURIComponent(id)}`, 303);
  const p = await getProject(user.id, Number(id));
  if (!p || p.team !== "tiktok") return new Response("Proyek tidak ditemukan", { status: 404 });
  if (!batasCepat(`unduh:${user.id}`, 30, 600)) return new Response("Terlalu sering mengunduh. Tunggu beberapa menit.", { status: 429 });
  const kode = (new URL(req.url).searchParams.get("kode") ?? "TT01").toUpperCase();
  if (!/^TT\d{2,3}$/.test(kode)) return new Response("Kode tidak valid", { status: 400 });
  const kecil = kode.toLowerCase();
  const zip = new JSZip();
  const docs = await listDocs(p.id);
  for (const d of docs) {
    const isi = () => getDoc(p.id, d.path);
    if (d.path.startsWith(`video/${kode}-`) && d.path.endsWith(".mp4")) zip.file(`${kode}/${d.path.split("/").pop()}`, Buffer.from((await isi())!, "base64"));
    else if (d.path === `audio/${kode}-vo.mp3`) zip.file(`${kode}/voice-over.mp3`, Buffer.from((await isi())!, "base64"));
    else if (d.path.startsWith(`media/${kecil}-`) && d.path.endsWith(".jpg")) zip.file(`${kode}/gambar/${d.path.split("/").pop()}`, Buffer.from((await isi())!, "base64"));
    else if (d.path.startsWith(`konten/${kode}/`)) zip.file(`${kode}/dokumen/${d.path.split("/").pop()}`, (await isi())!);
  }
  const cap = await getDoc(p.id, `konten/${kode}/caption.md`);
  if (cap) {
    const c = field(cap, "CAPTION") ?? "";
    const h = field(cap, "HASHTAG") ?? "";
    zip.file(`${kode}/1-CAPTION-siap-tempel.txt`, `${c}\n\n${h}`.trim() + "\n");
    const pin = field(cap, "KOMENTAR PIN");
    if (pin) zip.file(`${kode}/2-KOMENTAR-PIN.txt`, pin + "\n");
  }
  const paket = await getDoc(p.id, `konten/${kode}/paket.md`);
  if (paket) zip.file(`${kode}/0-BACA-DULU-checklist-dan-jadwal.md`, paket);
  for (const f of ["akun/bio.md", "strategi/kalender.md"]) { const c = await getDoc(p.id, f); if (c) zip.file(`akun/${f.split("/").pop()}`, c); }
  zip.file("README.txt", `Paket unggah ${kode} - proyek #${p.id} "${p.title}" (Axelon)\n\n1. Baca ${kode}/0-BACA-DULU-checklist-dan-jadwal.md\n2. Upload video ${kode}-9x16.mp4 dari aplikasi TikTok kamu sendiri\n3. Pilih suara dari Commercial Music Library, pilih cover dari folder gambar\n4. Tempel caption (1-CAPTION) lalu pin komentar (2-KOMENTAR-PIN)\n5. Beri label konten AI bila memakai gambar/klip AI\n6. Kirim angka 48 jam & 7 hari ke direktur untuk evaluasi\n\nAxelon tidak memposting dan tidak login ke akun TikTok kamu.\n`);
  const buf = await zip.generateAsync({ type: "uint8array", compression: "STORE" });
  const nama = `${p.title.replace(/[^\w-]+/g, "-").slice(0, 40)}-${kode}-paket-unggah.zip`;
  return new Response(new Uint8Array(buf), { headers: { "content-type": "application/zip", "content-disposition": `attachment; filename="${nama}"`, "cache-control": "private, no-store" } });
}
