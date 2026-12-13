import { createWriteStream } from "node:fs";
import path from "node:path";
import { getUser } from "@/lib/session";
import { pakai, tambah } from "@/lib/koin";
import { HARGA_AI, aiBerbayarAktif, folderSementara, hapusFolder, keSrt, koinTranskrip, siapkanAudio, transkrip } from "@/lib/ai-berbayar";

export const dynamic = "force-dynamic";
export const maxDuration = 900;

const BAHASA = ["id", "en", "ms", "jv", "su", "auto"];

// Badan permintaan = isi file mentah (bukan multipart) supaya bisa langsung dialirkan ke disk tanpa memenuhi RAM.
export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return Response.json({ error: "Silakan masuk dulu." }, { status: 401 });
  if (!aiBerbayarAktif()) return Response.json({ error: "Transkrip belum diaktifkan oleh admin." }, { status: 503 });
  if (!req.body) return Response.json({ error: "Pilih file video atau audio dulu." }, { status: 400 });

  const url = new URL(req.url);
  const bahasa = BAHASA.includes(url.searchParams.get("bahasa") ?? "") ? url.searchParams.get("bahasa")! : "id";
  const maks = HARGA_AI.transkripMaksMb * 1024 * 1024;
  const panjang = Number(req.headers.get("content-length") ?? 0);
  if (panjang > maks) return Response.json({ error: `File maksimal ${HARGA_AI.transkripMaksMb} MB.` }, { status: 413 });

  const dir = await folderSementara();
  try {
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
        return Response.json({ error: `File maksimal ${HARGA_AI.transkripMaksMb} MB.` }, { status: 413 });
      }
      if (!tulis.write(value)) await new Promise((r) => tulis.once("drain", r));
    }
    await new Promise<void>((r, j) => tulis.end((e?: Error | null) => (e ? j(e) : r())));
    if (total < 1000) return Response.json({ error: "File kosong atau rusak." }, { status: 400 });

    // 2) ambil audio + ukur durasi
    let audio: { file: string; detik: number };
    try {
      audio = await siapkanAudio(dir, masuk);
    } catch (e) {
      console.error("transkrip audio", (e as Error).message);
      return Response.json({ error: "Suara di file ini tidak bisa dibaca. Pastikan file video/audio tidak rusak dan ada suaranya." }, { status: 422 });
    }
    const menit = Math.ceil(audio.detik / 60);
    if (menit > HARGA_AI.transkripMaksMenit)
      return Response.json({ error: `Durasi maksimal ${HARGA_AI.transkripMaksMenit} menit (file ini ${menit} menit). Potong dulu jadi beberapa bagian.` }, { status: 413 });

    // 3) potong koin, transkrip, kembalikan koin kalau gagal
    const biaya = koinTranskrip(audio.detik);
    const sisa = await pakai(user.id, biaya, `Transkrip ${menit} menit`);
    if (sisa == null)
      return Response.json({ error: `Koin kurang. Transkrip ${menit} menit butuh ${biaya.toLocaleString("id-ID")} koin. Isi koin di menu Koin.` }, { status: 402 });
    const h = await transkrip(audio.file, bahasa).catch((e) => ({ error: (e as Error).message }));
    if ("error" in h) {
      const s = await tambah(user.id, biaya, "Pengembalian: transkrip gagal");
      return Response.json({ error: "Transkrip gagal, koin sudah dikembalikan. Coba lagi sebentar lagi.", sisa: s }, { status: 502 });
    }
    return Response.json({ teks: h.teks, srt: keSrt(h.segmen), detik: Math.round(audio.detik), biaya, sisa });
  } catch (e) {
    console.error("transkrip error", e);
    return Response.json({ error: "Gagal memproses file, coba lagi." }, { status: 500 });
  } finally {
    await hapusFolder(dir);
  }
}
