import { createWriteStream } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { getUser } from "@/lib/session";
import { pakai, saldo, tambah } from "@/lib/koin";
import { batasCepat } from "@/lib/batas";
import { TRANSKRIP_MAKS_MB, TRANSKRIP_MAKS_MENIT, deepinfraAktif, koinTranskripMenit, transkrip } from "@/lib/deepinfra";
import { TerlaluPanjang, folderSementara, hapusFolder, keSrt, kunciPengguna, siapkanAudio } from "@/lib/audio";

export const dynamic = "force-dynamic";
export const maxDuration = 900;

const BAHASA = ["id", "en", "ms", "jv", "su", "auto"];

// Badan permintaan = isi file mentah (bukan multipart) supaya bisa langsung dialirkan ke disk tanpa memenuhi RAM.
// Alur: simpan -> ambil audio + ukur durasi -> potong koin sesuai durasi -> transkrip -> koin kembali kalau gagal.
export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return Response.json({ error: "Silakan masuk dulu." }, { status: 401 });
  if (!deepinfraAktif()) return Response.json({ error: "Transkrip belum diaktifkan oleh admin." }, { status: 503 });
  if (!batasCepat(`stt:${user.id}`, 6, 60)) return Response.json({ error: "Terlalu cepat, coba lagi sebentar." }, { status: 429 });
  if (!req.body) return Response.json({ error: "Pilih file audio atau video dulu." }, { status: 400 });

  const q = new URL(req.url).searchParams.get("bahasa") ?? "id";
  const bahasa = BAHASA.includes(q) ? q : "id";
  const maks = TRANSKRIP_MAKS_MB * 1024 * 1024;
  const terlaluBesar = () => Response.json({ error: `File terlalu besar (maks ${TRANSKRIP_MAKS_MB} MB). Potong videonya dulu.` }, { status: 413 });
  if (Number(req.headers.get("content-length") ?? 0) > maks) return terlaluBesar();

  const perMenit = koinTranskripMenit();
  if ((await saldo(user.id)) < perMenit) return Response.json({ error: `Koin kurang. Transkrip ${perMenit} koin per menit audio. Isi koin di menu Koin.` }, { status: 402 });

  const lepas = kunciPengguna(user.id);
  if (!lepas) return Response.json({ error: "Transkrip sebelumnya masih diproses. Tunggu sampai selesai." }, { status: 429 });
  let dir = "";
  try {
    dir = await folderSementara();
    // 1) simpan unggahan ke disk (dibatasi ukuran)
    const masuk = path.join(dir, "masuk");
    const tulis = createWriteStream(masuk);
    let total = 0;
    const reader = req.body.getReader();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maks) {
        tulis.destroy();
        await reader.cancel().catch(() => {});
        return terlaluBesar();
      }
      if (!tulis.write(value)) await new Promise((r) => tulis.once("drain", r));
    }
    await new Promise<void>((r, j) => tulis.end((e?: Error | null) => (e ? j(e) : r())));
    if (total < 1000) return Response.json({ error: "File kosong atau rusak." }, { status: 400 });

    // 2) ambil audio + ukur durasi
    let audio: { file: string; detik: number };
    try {
      audio = await siapkanAudio(dir, masuk, TRANSKRIP_MAKS_MENIT);
    } catch (e) {
      if (e instanceof TerlaluPanjang)
        return Response.json({ error: `Durasi maksimal ${TRANSKRIP_MAKS_MENIT} menit (file ini ${e.menit} menit). Potong dulu jadi beberapa bagian.` }, { status: 413 });
      console.error("transkrip audio", (e as Error).message);
      return Response.json({ error: "Suara di file ini tidak bisa dibaca. Pastikan file audio/video tidak rusak dan ada suaranya." }, { status: 422 });
    }
    const menit = Math.max(1, Math.ceil(audio.detik / 60));

    // 3) potong koin sesuai durasi nyata, lalu transkrip; koin kembali penuh kalau gagal
    const biaya = menit * perMenit;
    const sisa = await pakai(user.id, biaya, `Transkrip ${menit} menit`);
    if (sisa == null) return Response.json({ error: `Koin kurang. File ini ${menit} menit = ${biaya} koin. Isi koin di menu Koin.` }, { status: 402 });

    const r = await transkrip(new Blob([new Uint8Array(await readFile(audio.file))], { type: "audio/mpeg" }), bahasa === "auto" ? undefined : bahasa);
    if ("error" in r) {
      await tambah(user.id, biaya, `Kembali: transkrip gagal`);
      return Response.json({ error: `${r.error} Koin sudah dikembalikan.` }, { status: r.status ?? 502 });
    }
    return Response.json({ teks: r.teks, srt: keSrt(r.segmen), menit, koin: biaya, saldo: sisa });
  } finally {
    lepas();
    if (dir) await hapusFolder(dir);
  }
}
