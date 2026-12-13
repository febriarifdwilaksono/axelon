import { NextResponse } from "next/server";
import { getUser } from "@/lib/session";
import { getProject } from "@/lib/projects";
import { BASE_URL } from "@/lib/auth";
import { cleanPath, getDoc } from "@/lib/docs";
import { publikasikan, tarikPublik } from "@/lib/workspace";

// Publikasikan / tarik halaman landing proyek ke tautan publik /p/<token>.
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  if (!user) return NextResponse.redirect(`${BASE_URL}/masuk`, 303);
  const { id } = await params;
  const p = await getProject(user.id, Number(id) || -1);
  if (!p) return NextResponse.redirect(`${BASE_URL}/app/proyek`, 303);
  const f = await req.formData();
  const path = cleanPath(String(f.get("path") ?? ""));
  if (path && /^landing\/[\w-]+\.html?$/.test(path) && (await getDoc(p.id, path)) !== null) {
    if (f.get("aksi") === "tarik") await tarikPublik(p.id, path);
    else await publikasikan(p.id, path);
  }
  return NextResponse.redirect(`${BASE_URL}/app/proyek/${p.id}?tab=landing${path ? `&hal=${encodeURIComponent(path)}` : ""}`, 303);
}
