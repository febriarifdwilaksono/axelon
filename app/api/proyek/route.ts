import { bolehTim } from "@/lib/plans";
import { NextResponse } from "next/server";
import { getUser, userPlan } from "@/lib/session";
import { AKTIF, getTeam } from "@/lib/teams";
import { countActive, createProject } from "@/lib/projects";
import { BASE_URL } from "@/lib/auth";
import { simpanAgen } from "@/lib/proyek-agen";
import { aturProyek, bersihModul } from "@/lib/workspace";

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.redirect(`${BASE_URL}/masuk?next=/app/proyek/baru`, 303);
  const f = await req.formData();
  const slug = String(f.get("tim") ?? "");
  const team = AKTIF.has(slug) ? getTeam(slug) : undefined;
  const title = String(f.get("judul") ?? "").trim();
  const brief = String(f.get("brief") ?? "").trim();
  const induk = Number(f.get("induk")) || null;
  const back = (e: string) => NextResponse.redirect(`${BASE_URL}/app/proyek/baru?tim=${team?.slug ?? ""}&err=${e}${induk ? `&induk=${induk}` : ""}`, 303);
  if (!team) return back("tim");
  if (title.length < 2 || brief.length < 5) return back("isi");
  const plan = await userPlan(user);
  if (!bolehTim(plan, team.slug, team.free)) return back("paket");
  if ((await countActive(user.id)) >= (plan.id === "gratis" ? 2 : 20)) return back("batas");
  const p = await createProject(user.id, team.slug, title, brief, induk);
  // Agen & fitur yang dipilih di depan. Agen hanya ditautkan (slug katalog), tidak disalin.
  if (f.get("pilih_agen")) await simpanAgen(Number(p.id), team, f.getAll("agen").map(String));
  const tujuan = String(f.get("tujuan") ?? "").trim();
  if (f.get("pilih_modul") || tujuan)
    await aturProyek(user.id, Number(p.id), { tujuan, setelan: f.get("pilih_modul") ? { modul: bersihModul(f.getAll("modul")) } : undefined });
  return NextResponse.redirect(`${BASE_URL}/app/proyek/${p.id}?baru=1`, 303);
}
