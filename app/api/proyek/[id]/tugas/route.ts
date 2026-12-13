import { NextResponse } from "next/server";
import { getUser } from "@/lib/session";
import { getProject } from "@/lib/projects";
import { BASE_URL } from "@/lib/auth";
import { centangTugas, hapusTugas, pindahTugas, tambahTugas, ubahTugas } from "@/lib/workspace";
import { agenProyek } from "@/lib/proyek-agen";
import { getTeam } from "@/lib/teams";

// Papan tugas proyek: tambah, pindah kolom, ubah, centang, hapus.
// Form biasa (redirect) atau fetch dari papan seret-lepas (balas JSON kalau ada field json=1).
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  if (!user) return NextResponse.redirect(`${BASE_URL}/masuk`, 303);
  const { id } = await params;
  const p = await getProject(user.id, Number(id) || -1);
  if (!p) return NextResponse.redirect(`${BASE_URL}/app/proyek`, 303);
  const f = await req.formData();
  const aksi = String(f.get("aksi") ?? "");
  const tid = Number(f.get("tid"));
  let buka = "";
  // Penanggung jawab tugas: hanya agen yang tertaut ke proyek ini (kosong = kamu sendiri).
  const t = getTeam(p.team);
  const minta = f.has("agen") ? String(f.get("agen") ?? "") : undefined;
  const agen = minta === undefined ? undefined : minta && t && (await agenProyek(Number(p.id), t)).includes(minta) ? minta : null;
  if (aksi === "tambah") await tambahTugas(p.id, String(f.get("judul") ?? ""), String(f.get("kolom") ?? "todo"), String(f.get("catatan") ?? ""), agen ?? null);
  else if (aksi === "pindah" && tid) { await pindahTugas(p.id, tid, String(f.get("kolom") ?? "")); buka = f.get("tetap") ? `&t=${tid}` : ""; }
  else if (aksi === "ubah" && tid) { await ubahTugas(p.id, tid, String(f.get("judul") ?? ""), String(f.get("catatan") ?? ""), agen); buka = `&t=${tid}`; }
  else if (aksi === "centang" && tid) await centangTugas(p.id, tid);
  else if (aksi === "hapus" && tid) await hapusTugas(p.id, tid);
  if (f.get("json")) return NextResponse.json({ ok: true });
  return NextResponse.redirect(`${BASE_URL}/app/proyek/${p.id}?tab=tugas${buka}`, 303);
}
