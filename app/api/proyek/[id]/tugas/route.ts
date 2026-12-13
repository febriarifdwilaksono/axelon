import { NextResponse } from "next/server";
import { getUser } from "@/lib/session";
import { getProject } from "@/lib/projects";
import { BASE_URL } from "@/lib/auth";
import { centangTugas, hapusTugas, tambahTugas } from "@/lib/workspace";

// Tugas manual di ruang kerja proyek: tambah, centang, hapus (form biasa, tanpa JavaScript pun jalan).
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  if (!user) return NextResponse.redirect(`${BASE_URL}/masuk`, 303);
  const { id } = await params;
  const p = await getProject(user.id, Number(id) || -1);
  if (!p) return NextResponse.redirect(`${BASE_URL}/app/proyek`, 303);
  const f = await req.formData();
  const aksi = String(f.get("aksi") ?? "");
  const tid = Number(f.get("tid"));
  if (aksi === "tambah") await tambahTugas(p.id, String(f.get("judul") ?? ""));
  else if (aksi === "centang" && tid) await centangTugas(p.id, tid);
  else if (aksi === "hapus" && tid) await hapusTugas(p.id, tid);
  const balik = String(f.get("tab") ?? "tugas") === "ringkasan" ? "" : "?tab=tugas";
  return NextResponse.redirect(`${BASE_URL}/app/proyek/${p.id}${balik}`, 303);
}
