import { NextResponse } from "next/server";
import { getUser } from "@/lib/session";
import { keluarkan, keluarkanSemua } from "@/lib/perangkat";
import { BASE_URL } from "@/lib/auth";

// Keluarkan satu perangkat, atau semua perangkat lain.
export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.redirect(`${BASE_URL}/masuk?next=/app/profil`, 303);
  const f = await req.formData();
  const id = String(f.get("id") ?? "");
  if (f.get("semua") === "1") await keluarkanSemua(user.id, user.sessionId);
  else if (id) await keluarkan(user.id, id);
  return NextResponse.redirect(`${BASE_URL}/app/profil?keluar=1#perangkat`, 303);
}
