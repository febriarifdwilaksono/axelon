import { NextResponse } from "next/server";
import { getUser } from "@/lib/session";
import { getProject, pindahProyek } from "@/lib/projects";
import { BASE_URL } from "@/lib/auth";

// Pindahkan proyek ke dalam proyek lain (jadi pekerjaannya) atau keluarkan jadi proyek sendiri.
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  if (!user) return NextResponse.redirect(`${BASE_URL}/masuk`, 303);
  const { id } = await params;
  const p = await getProject(user.id, Number(id) || -1);
  if (!p) return NextResponse.redirect(`${BASE_URL}/app/proyek`, 303);
  const induk = Number((await req.formData()).get("induk")) || null;
  const galat = await pindahProyek(user.id, Number(p.id), induk);
  if (galat) return NextResponse.redirect(`${BASE_URL}/app/proyek/${p.id}?tab=atur&pindah=${encodeURIComponent(galat)}`, 303);
  return NextResponse.redirect(`${BASE_URL}/app/proyek/${induk ?? p.id}${induk ? "?tab=pekerjaan" : "?tab=atur&ok=1"}`, 303);
}
