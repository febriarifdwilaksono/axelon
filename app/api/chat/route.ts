import { getUser } from "@/lib/session";
import { pakai, saldo } from "@/lib/koin";
import { batasCepat } from "@/lib/batas";
import { getAgent } from "@/lib/agents";
import { getProfil, profilText } from "@/lib/profil";
import { KOIN_CHAT_MIN, chatLlm, deepinfraAktif, koinChat, type Pesan } from "@/lib/deepinfra";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

const MAKS_RIWAYAT = 12; // pesan terakhir yang dikirim ke model
const MAKS_HURUF = 16_000;

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return Response.json({ error: "Silakan masuk dulu." }, { status: 401 });
  if (!deepinfraAktif()) return Response.json({ error: "Chat agen belum diaktifkan oleh admin." }, { status: 503 });
  if (!batasCepat(`chat:${user.id}`, 20, 60)) return Response.json({ error: "Terlalu cepat, coba lagi sebentar." }, { status: 429 });

  const body = (await req.json().catch(() => null)) as { agen?: string; pesan?: { role?: string; content?: string }[] } | null;
  const agen = getAgent(String(body?.agen ?? ""));
  if (!agen) return Response.json({ error: "Agen tidak ditemukan." }, { status: 400 });
  const riwayat: Pesan[] = (body?.pesan ?? [])
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .slice(-MAKS_RIWAYAT)
    .map((m) => ({ role: m.role as "user" | "assistant", content: m.content!.slice(0, 6000) }));
  if (!riwayat.length || riwayat[riwayat.length - 1].role !== "user") return Response.json({ error: "Tulis pesannya dulu." }, { status: 400 });
  while (riwayat.length > 1 && riwayat.reduce((n, m) => n + m.content.length, 0) > MAKS_HURUF) riwayat.shift();

  const min = KOIN_CHAT_MIN();
  if ((await saldo(user.id)) < min) return Response.json({ error: `Koin kurang (minimal ${min} koin per balasan). Isi koin di menu Koin.` }, { status: 402 });

  // Profil bisnis pengguna ikut dikirim supaya jawaban agen langsung sesuai usahanya.
  const profil = profilText(await getProfil(user.id).catch(() => ({}))).slice(0, 2000);
  const system = profil ? `${agen.system}\n\nProfil bisnis pengguna (pakai kalau relevan, jangan mengarang di luar ini):\n${profil}` : agen.system;
  const r = await chatLlm([{ role: "system", content: system }, ...riwayat]);
  if ("error" in r) return Response.json({ error: r.error }, { status: r.status ?? 502 });

  let biaya = koinChat(r.masuk, r.keluar);
  let sisa = await pakai(user.id, biaya, `Chat ${agen.name}`);
  if (sisa == null) {
    biaya = await saldo(user.id);
    sisa = biaya > 0 ? await pakai(user.id, biaya, `Chat ${agen.name}`) : 0;
  }
  return Response.json({ jawaban: r.jawaban, koin: biaya, saldo: sisa ?? 0 });
}
