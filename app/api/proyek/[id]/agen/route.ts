import { NextResponse } from "next/server";
import { getUser, userPlan } from "@/lib/session";
import { bolehTim } from "@/lib/plans";
import { agenBySlug } from "@/lib/agen-list";
import { getProject } from "@/lib/projects";
import { BASE_URL } from "@/lib/auth";
import { getTeam } from "@/lib/teams";
import { simpanAgen, tautkanAgen } from "@/lib/proyek-agen";
import { safeNext } from "@/lib/safe-next";

// Atur agen proyek. aksi=atur: ganti seluruh daftar (checkbox `agen`). aksi=tambah: tautkan satu agen (tombol Rekrut).
// Agen tidak pernah disalin: proyek hanya menyimpan tautan slug ke katalog agen.
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  if (!user) return NextResponse.redirect(`${BASE_URL}/masuk`, 303);
  const { id } = await params;
  const p = await getProject(user.id, Number(id) || -1);
  const t = p && getTeam(p.team);
  if (!p || !t) return NextResponse.redirect(`${BASE_URL}/app/proyek`, 303);
  const f = await req.formData();
  const aksi = String(f.get("aksi") ?? "atur");
  const json = !!f.get("json");
  if (aksi === "tambah") {
    const slug = String(f.get("agen") ?? "");
    const a = agenBySlug(slug);
    let pesan = "";
    if (!a) pesan = "Agen tidak ditemukan.";
    else if (!bolehTim(await userPlan(user), a.tim.slug, a.tim.free)) pesan = `${a.nama} agen platform ${a.tim.name}. Langganan platform itu dulu untuk merekrutnya.`;
    else if (!(await tautkanAgen(Number(p.id), t, slug)).includes(slug)) pesan = `${a.nama} adalah direktur ${a.tim.name} dan hanya memimpin proyek platformnya sendiri.`;
    if (json) return NextResponse.json(pesan ? { ok: false, pesan } : { ok: true, proyek: p.title });
  } else await simpanAgen(Number(p.id), t, f.getAll("agen").map(String));
  const balik = safeNext(String(f.get("next") ?? ""), `/app/proyek/${p.id}?tab=agen&ok=agen`);
  return NextResponse.redirect(`${BASE_URL}${balik}`, 303);
}
