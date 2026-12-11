import { NextResponse } from "next/server";
import { getUser } from "@/lib/session";
import { saveProfil, PROFIL_FIELDS, type Profil } from "@/lib/profil";
import { BASE_URL } from "@/lib/auth";

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.redirect(`${BASE_URL}/masuk?next=/app/profil`, 303);
  const f = await req.formData();
  const data: Profil = {};
  for (const x of PROFIL_FIELDS) data[x.key] = String(f.get(x.key) ?? "");
  await saveProfil(user.id, data);
  return NextResponse.redirect(`${BASE_URL}/app/profil?ok=1`, 303);
}
