import { getUser } from "@/lib/session";
import { pakai, saldo } from "@/lib/koin";
import { batasCepat } from "@/lib/batas";
import { TRANSKRIP_MAKS_MB, deepinfraAktif, koinTranskripMenit, transkrip } from "@/lib/deepinfra";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

const AUDIO_VIDEO = /^(audio|video)\//;

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return Response.json({ error: "Silakan masuk dulu." }, { status: 401 });
  if (!deepinfraAktif()) return Response.json({ error: "Transkrip belum diaktifkan oleh admin." }, { status: 503 });
  if (!batasCepat(`stt:${user.id}`, 6, 60)) return Response.json({ error: "Terlalu cepat, coba lagi sebentar." }, { status: 429 });

  const fd = await req.formData().catch(() => null);
  const file = fd?.get("file");
  if (!(file instanceof File) || file.size === 0) return Response.json({ error: "Pilih file audio atau video dulu." }, { status: 400 });
  if (file.size > TRANSKRIP_MAKS_MB * 1024 * 1024) return Response.json({ error: `File terlalu besar (maks ${TRANSKRIP_MAKS_MB} MB). Ekstrak audionya atau potong videonya dulu.` }, { status: 413 });
  if (file.type && !AUDIO_VIDEO.test(file.type)) return Response.json({ error: "Format harus audio atau video (mp3, m4a, wav, mp4, webm)." }, { status: 415 });
  const bahasa = String(fd?.get("bahasa") ?? "id");

  // Harus punya saldo minimal 5 menit; biaya sebenarnya ditagih sesuai durasi setelah selesai.
  const perMenit = koinTranskripMenit();
  const s = await saldo(user.id);
  if (s < perMenit * 5) return Response.json({ error: `Koin kurang. Transkrip ${perMenit} koin per menit audio (minimal saldo ${perMenit * 5} koin). Isi koin di menu Koin.` }, { status: 402 });

  const r = await transkrip(file, bahasa === "auto" ? undefined : bahasa);
  if ("error" in r) return Response.json({ error: r.error }, { status: r.status ?? 502 });

  let biaya = r.menit * perMenit;
  let sisa = await pakai(user.id, biaya, `Transkrip ${r.menit} menit`);
  if (sisa == null) {
    // Saldo turun saat proses berjalan: tagih sisa saldo supaya tidak rugi.
    biaya = await saldo(user.id);
    sisa = biaya > 0 ? await pakai(user.id, biaya, `Transkrip ${r.menit} menit`) : 0;
  }
  return Response.json({ teks: r.teks, menit: r.menit, koin: biaya, saldo: sisa ?? 0 });
}
