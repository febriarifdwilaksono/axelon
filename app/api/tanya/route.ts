import { getUser } from "@/lib/session";
import { pakai, tambah } from "@/lib/koin";
import { getProfil } from "@/lib/profil";
import { HARGA_AI, aiBerbayarAktif, chat, koinTanya, type Pesan } from "@/lib/ai-berbayar";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

const MAKS_PESAN = 20;
const MAKS_HURUF = 24_000; // total riwayat yang dikirim
const MAKS_JAWAB = 1500; // token

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return Response.json({ error: "Silakan masuk dulu." }, { status: 401 });
  if (!aiBerbayarAktif()) return Response.json({ error: "Asisten AI belum diaktifkan oleh admin." }, { status: 503 });

  const body = (await req.json().catch(() => null)) as { pesan?: unknown } | null;
  const raw = Array.isArray(body?.pesan) ? body!.pesan : [];
  let pesan: Pesan[] = raw
    .filter((m): m is Pesan => !!m && typeof m === "object" && ((m as Pesan).role === "user" || (m as Pesan).role === "assistant") && typeof (m as Pesan).content === "string")
    .map((m) => ({ role: m.role, content: m.content.slice(0, 8000) }))
    .slice(-MAKS_PESAN);
  // buang pesan lama sampai total muat
  while (pesan.length > 1 && pesan.reduce((n, m) => n + m.content.length, 0) > MAKS_HURUF) pesan = pesan.slice(1);
  if (!pesan.length || pesan[pesan.length - 1].role !== "user" || pesan[pesan.length - 1].content.trim().length < 2)
    return Response.json({ error: "Tulis pertanyaannya dulu." }, { status: 400 });

  const profil = await getProfil(user.id).catch(() => ({}));
  const infoBisnis = Object.entries(profil).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join("\n").slice(0, 2000);
  const system =
    "Kamu Asisten AI Axelon untuk pemilik usaha di Indonesia. Jawab dalam bahasa Indonesia yang jelas, ramah, dan praktis " +
    "(kecuali pengguna memakai bahasa lain). Bantu menulis caption, naskah, deskripsi produk, ide konten, balasan pelanggan, " +
    "strategi jualan, dan pertanyaan bisnis lain. Jangan mengarang data/angka; katakan kalau tidak tahu. Jangan sebut model atau penyedia AI di balik layanan ini." +
    (infoBisnis ? `\n\nProfil bisnis pengguna (pakai kalau relevan):\n${infoBisnis}` : "");

  // Potong koin perkiraan maksimal dulu, lalu kembalikan selisih sesuai token nyata.
  const perkiraanToken = Math.ceil((system.length + pesan.reduce((n, m) => n + m.content.length, 0)) / 3) + MAKS_JAWAB;
  const tahan = koinTanya(perkiraanToken);
  const sisaAwal = await pakai(user.id, tahan, "Asisten AI");
  if (sisaAwal == null)
    return Response.json({ error: `Koin kurang (butuh sekitar ${tahan.toLocaleString("id-ID")} koin untuk pertanyaan ini, minimal ${HARGA_AI.tanyaMin}). Isi koin di menu Koin.` }, { status: 402 });

  const h = await chat(system, pesan, MAKS_JAWAB).catch(() => ({ error: "Asisten AI gagal menjawab, coba lagi.", status: 502 }));
  if ("error" in h) {
    const s = await tambah(user.id, tahan, "Pengembalian: Asisten AI gagal");
    return Response.json({ error: `${h.error} Koin sudah dikembalikan.`, sisa: s }, { status: h.status });
  }
  const biaya = Math.min(tahan, koinTanya(h.token || perkiraanToken));
  const lebih = tahan - biaya;
  const sisa = lebih > 0 ? await tambah(user.id, lebih, "Asisten AI: sisa perkiraan dikembalikan") : sisaAwal;
  return Response.json({ jawaban: h.teks, biaya, sisa });
}
