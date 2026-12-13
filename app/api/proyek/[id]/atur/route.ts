import { NextResponse } from "next/server";
import { getUser } from "@/lib/session";
import { getProject } from "@/lib/projects";
import { BASE_URL } from "@/lib/auth";
import { aturProyek } from "@/lib/workspace";

// Ubah judul, tujuan, dan tenggat proyek dari ruang kerja.
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  if (!user) return NextResponse.redirect(`${BASE_URL}/masuk`, 303);
  const { id } = await params;
  const p = await getProject(user.id, Number(id) || -1);
  if (!p) return NextResponse.redirect(`${BASE_URL}/app/proyek`, 303);
  const f = await req.formData();
  await aturProyek(user.id, p.id, { title: String(f.get("judul") ?? ""), tujuan: String(f.get("tujuan") ?? ""), due: String(f.get("tenggat") ?? "") || null });
  return NextResponse.redirect(`${BASE_URL}/app/proyek/${p.id}`, 303);
}
