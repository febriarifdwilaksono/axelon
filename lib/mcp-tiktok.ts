// Alat MCP khusus platform Konten TikTok: cek_tiktok, buat_visual, buat_suara, rakit_video, status_video, buat_klip, paket_unggah, video_berikutnya.
import crypto from "node:crypto";
import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { BASE_URL } from "./auth";
import { getUserById } from "./account";
import { batasCepat } from "./batas";
import { pool } from "./db";
import { getDoc, listDocs, saveDoc } from "./docs";
import { generateImage, imageProvider, type Ratio } from "./image";
import { HARGA, ambilGambar, kembalikanGambar, pakai, tambah } from "./koin";
import { getProject, keTahap, type Project } from "./projects";
import { cekCaption, cekCover, cekKalender, cekNaskah, dilarangDari, ringkas } from "./tiktok-cek";
import { SUARA, buatVoiceOver, hargaPer100, koinSuara, mesinAktif, mesinTts, suaraTersedia, voDariNaskah, type HasilSuara, type NamaSuara } from "./tiktok-suara";
import { klipWan, vastAktif } from "./vast";
import { KALI_MIN, KALI_MIN_GPU, catatBiaya, hargaAman } from "./untung";
import { UKURAN, ambilUrl, antrianRender, jenisFile, renderVideo, renderVisual, type AdeganRender, type Jenis, type Rasio } from "./tiktok-media";

const text = (t: string) => ({ content: [{ type: "text" as const, text: t }] });
const KODE = /^TT\d{2,3}$/;
const NAMA = /^[a-z0-9][a-z0-9-]{0,48}$/;

export async function kodeAktif(projectId: number) {
  const d = await getDoc(projectId, "konten/aktif.md");
  const k = d?.match(/KODE:\s*(TT\d{2,3})/i)?.[1]?.toUpperCase();
  return k ?? "TT01";
}

/** Tautan sementara (1 jam) untuk gambar proyek, dipakai penyedia klip AI. */
export function tautanMedia(projectId: number, path: string, detik = 3600) {
  const exp = Math.floor(Date.now() / 1000) + detik;
  const data = `${projectId}:${path}:${exp}`;
  const sig = crypto.createHmac("sha256", process.env.BETTER_AUTH_SECRET ?? "axelon").update(data).digest("base64url");
  return `${BASE_URL}/api/media/${Buffer.from(data).toString("base64url")}.${sig}`;
}
export function cekTautanMedia(token: string): { projectId: number; path: string } | null {
  const [b, sig] = token.split(".");
  if (!b || !sig) return null;
  const data = Buffer.from(b, "base64url").toString();
  const good = crypto.createHmac("sha256", process.env.BETTER_AUTH_SECRET ?? "axelon").update(data).digest("base64url");
  if (sig.length !== good.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(good))) return null;
  const [id, path, exp] = data.split(":");
  if (!id || !path || Number(exp) < Date.now() / 1000) return null;
  return { projectId: Number(id), path };
}

// Klip GPU yang sedang dibuat di latar (satu server; hilang kalau server dimulai ulang).
const klipJalan = new Map<string, { status: "proses" | "selesai" | "gagal"; mulai: number; mesin: string; pesan: string }>();

// Status render disimpan di tabel render_job; proses di memori (satu server).
const proses = new Map<string, Promise<void>>();
async function statusJob(projectId: number, kode: string) {
  const r = await pool.query<{ id: number; status: string; pesan: string | null; updated_at: Date }>(
    `select id, status, pesan, updated_at from render_job where project_id=$1 and kode=$2 order by created_at desc limit 1`, [projectId, kode],
  );
  const j = r.rows[0];
  if (j && (j.status === "antri" || j.status === "proses") && !proses.has(`${projectId}:${kode}`) && Date.now() - new Date(j.updated_at).getTime() > 60_000) {
    await pool.query(`update render_job set status='gagal', pesan='server dimulai ulang saat render', updated_at=now() where id=$1`, [j.id]);
    return { ...j, status: "gagal", pesan: "server dimulai ulang saat render; panggil rakit_video lagi" };
  }
  return j ?? null;
}

async function daftarVideo(projectId: number, kode: string) {
  const docs = await listDocs(projectId);
  return docs.filter((d) => d.path.startsWith(`video/${kode}-`) && d.path.endsWith(".mp4")).map((d) => ({ path: d.path, mb: (d.size * 0.75) / 1048576 }));
}
const unduh = (projectId: number, path: string) => `${BASE_URL}/api/proyek/${projectId}/dok?path=${encodeURIComponent(path)}`;

export function daftarkanToolTiktok(
  server: McpServer,
  ctx: { userId: string; terkunci: (team: string) => Promise<boolean>; LOCK_MSG: string },
) {
  const { userId } = ctx;
  const proyek = async (id: number): Promise<Project | { error: string }> => {
    const p = await getProject(userId, id);
    if (!p) return { error: "Proyek tidak ditemukan." };
    if (await ctx.terkunci(p.team)) return { error: ctx.LOCK_MSG };
    if (p.team !== "tiktok") return { error: "Alat ini khusus proyek platform Konten TikTok." };
    return p;
  };

  server.registerTool(
    "cek_tiktok",
    {
      title: "Cek konten TikTok",
      description: "Cek otomatis hasil agen TikTok terhadap standar & docs/klaim.md: kalender (strategi/kalender.md), naskah (konten/<KODE>/naskah.md: 3 hook, durasi vs voice over, teks layar, 1 CTA), caption (caption.md + akun/bio.md: batas karakter, 3-5 hashtag, komentar pin), cover (teks & gambar). Jalankan sampai 0 MASALAH.",
      inputSchema: z.object({
        proyek_id: z.number().int(),
        jenis: z.enum(["kalender", "naskah", "caption", "cover", "semua"]),
        kode: z.string().optional().describe("Kode video, mis. TT01 (default: video aktif di konten/aktif.md)"),
      }),
      annotations: { readOnlyHint: true },
    },
    async ({ proyek_id, jenis, kode }) => {
      const p = await proyek(proyek_id);
      if ("error" in p) return text(p.error);
      const k = (kode ?? (await kodeAktif(p.id))).toUpperCase();
      if (!KODE.test(k)) return text("Kode video harus seperti TT01.");
      const dilarang = dilarangDari(await getDoc(p.id, "docs/klaim.md"));
      const hasil = [];
      if (jenis === "kalender" || jenis === "semua") hasil.push(cekKalender(await getDoc(p.id, "strategi/kalender.md"), await getDoc(p.id, "strategi/pilar.md"), dilarang));
      if (jenis === "naskah" || jenis === "semua") hasil.push(cekNaskah(await getDoc(p.id, `konten/${k}/naskah.md`), dilarang, k));
      if (jenis === "caption" || jenis === "semua") hasil.push(cekCaption(await getDoc(p.id, `konten/${k}/caption.md`), await getDoc(p.id, "akun/bio.md"), dilarang, k));
      if (jenis === "cover" || jenis === "semua") hasil.push(cekCover(await getDoc(p.id, `konten/${k}/cover.md`), !!(await getDoc(p.id, `media/${k.toLowerCase()}-cover.jpg`)), await getDoc(p.id, `media/${k.toLowerCase()}-cover.meta`), dilarang, k));
      const pre = dilarang.length ? "" : "CATATAN: docs/klaim.md belum punya bagian 'DILARANG:' (daftar kata/klaim terlarang). Direktur wajib menuliskannya.\n\n";
      return text(pre + ringkas(hasil));
    },
  );

  server.registerTool(
    "buat_visual",
    {
      title: "Buat visual TikTok (cover, slide, adegan)",
      description: `Buat gambar 9:16 (1080×1920) dan simpan di proyek sebagai media/<nama>.jpg. Sumber: prompt gambar AI (memakai 1 kuota gambar harian, atau ${HARGA.gambar} koin bila kuota habis; minta persetujuan dulu), atau sumber_url (foto pengguna, gratis), atau sumber_media (gambar proyek yang sudah ada). Isi 'teks' untuk menempel teks (cover/slide) otomatis DI DALAM zona aman TikTok; model gambar tidak perlu menulis teks. Untuk adegan video, kosongkan teks (teks dibakar saat rakit_video).`,
      inputSchema: z.object({
        proyek_id: z.number().int(),
        nama: z.string().describe("Nama file tanpa ekstensi, huruf kecil, mis. tt01-cover, tt01-s1, tt01-slide2"),
        prompt: z.string().min(3).max(1500).optional().describe("Prompt gambar bahasa Inggris, tanpa teks/huruf, ruang kosong di area teks"),
        sumber_url: z.string().url().optional().describe("Tautan https foto milik pengguna (jpg/png/webp, maks 10 MB)"),
        sumber_media: z.string().optional().describe("Gambar proyek yang sudah ada, mis. media/tt01-s1.jpg"),
        teks: z.string().max(140).optional().describe("Teks yang ditempel (cover ≤ 8 kata)"),
        posisi: z.enum(["atas", "tengah", "bawah"]).optional().describe("Posisi teks di zona aman (default atas)"),
        warna: z.string().optional().describe("Warna kotak teks HEX brand, mis. #7C5CFF (default hitam transparan)"),
      }),
    },
    async ({ proyek_id, nama, prompt, sumber_url, sumber_media, teks, posisi, warna }) => {
      const p = await proyek(proyek_id);
      if ("error" in p) return text(p.error);
      const n = nama.toLowerCase().replace(/\.jpg$/, "");
      if (!NAMA.test(n)) return text("Nama hanya huruf kecil, angka, dan '-', mis. tt01-cover.");
      if ([prompt, sumber_url, sumber_media].filter(Boolean).length !== 1) return text("Isi tepat satu sumber: prompt, sumber_url, atau sumber_media.");
      if (!batasCepat(`visual:${userId}`, 30, 600)) return text("Terlalu banyak gambar dalam 10 menit. Tunggu sebentar.");
      let base: Buffer | null = null;
      let charge: Awaited<ReturnType<typeof ambilGambar>> = null;
      if (prompt) {
        const u = await getUserById(userId);
        if (!u) return text("Akun tidak ditemukan.");
        if (!imageProvider()) return text("Gambar AI belum aktif. Pakai sumber_url (foto pengguna).");
        charge = await ambilGambar(userId, u.planInfo);
        if (!charge) return text(`Kuota gambar hari ini habis dan koin kurang (${HARGA.gambar} koin per gambar). Isi koin di ${BASE_URL}/app/koin, atau pakai foto pengguna (sumber_url).`);
        const r = await generateImage(prompt, "9:16" as Ratio).catch(() => ({ error: "Gagal membuat gambar." }));
        if ("error" in r || !r.url.startsWith("data:")) { await kembalikanGambar(userId, charge); return { ...text("error" in r ? r.error : "Format gambar tidak didukung."), isError: true }; }
        base = Buffer.from(r.url.split(",")[1], "base64");
      } else if (sumber_url) {
        const r = await ambilUrl(sumber_url, 10 * 1048576, "gambar");
        if ("error" in r) return text(`Foto tidak bisa dipakai: ${r.error}`);
        base = r.buf;
      } else {
        const m = sumber_media!.replace(/^\/+/, "");
        if (!/^media\/[a-z0-9-]+\.jpg$/.test(m)) return text("sumber_media harus seperti media/tt01-s1.jpg.");
        const d = await getDoc(p.id, m);
        if (!d) return text(`${m} belum ada.`);
        base = Buffer.from(d, "base64");
      }
      try {
        const out = await renderVisual(base, { teks, posisi, warna });
        await saveDoc(p.id, `media/${n}.jpg`, out.buf.toString("base64"));
        const meta = out.kotak ? `Teks "${teks}" ditempel di zona aman (kotak x ${out.kotak.x0}-${out.kotak.x1}, y ${out.kotak.y0}-${out.kotak.y1}; zona aman x ${out.zona.x0}-${out.zona.x1}, y ${out.zona.y0}-${out.zona.y1}): LOLOS.` : "Tanpa teks.";
        await saveDoc(p.id, `media/${n}.meta`, meta);
        const note = charge?.via === "koin" ? ` Memakai ${HARGA.gambar} koin (sisa ${charge.sisa.toLocaleString("id-ID")}).` : charge ? " Memakai 1 kuota gambar hari ini." : "";
        return {
          content: [
            { type: "image" as const, data: out.buf.toString("base64"), mimeType: "image/jpeg" },
            { type: "text" as const, text: `Tersimpan: media/${n}.jpg (1080×1920). ${meta}${note}\nLihat: ${unduh(p.id, `media/${n}.jpg`)}` },
          ],
        };
      } catch (e) {
        if (charge) await kembalikanGambar(userId, charge);
        return { ...text(`Gagal membuat visual: ${(e as Error).message}`), isError: true };
      }
    },
  );

  const adeganSchema = z.object({
    gambar: z.string().describe("media/<nama>.jpg dari proyek, media/<nama>.mp4 (klip AI), atau tautan https gambar/klip MP4 milik pengguna"),
    durasi: z.number().min(1).max(15).describe("Detik"),
    teks: z.string().max(90).optional().describe("Teks terbakar (≤ 7 kata), ditaruh otomatis di zona aman"),
    posisi: z.enum(["atas", "tengah", "bawah"]).optional(),
  });

  server.registerTool(
    "buat_suara",
    {
      title: "Buat voice over (suara AI)",
      description: `Ubah voice over naskah (kolom 'Voice over' di konten/<KODE>/naskah.md, atau 'kalimat' yang diberikan) jadi suara narator bahasa Indonesia, disimpan sebagai audio/<KODE>-vo.mp3 + waktu caption per kata. Otomatis: kamus lafal (angka, Rp, %, singkatan, kata serapan), jeda per nada (hook, tanya, penutup), dan suara dirapikan (kompresor + loudness -16 LUFS). PENGGUNA YANG MEMILIH: tawarkan semua opsi suara (kelas premium = paling natural, standar = lebih murah, VoxCPM 2 = mesin suara sendiri; panggil konfirmasi=false untuk daftar suara yang aktif + biaya), atau rekam sendiri (rakit_video audio_url), atau tanpa VO. Biaya per 100 huruf: premium ${hargaPer100("premium")} koin, standar ${hargaPer100("standar")} koin, VoxCPM 2 ${hargaPer100("gpu")} koin; minta persetujuan dulu. Setelah jadi, rakit_video(suara=true) memakai suara ini + caption per kata.`,
      inputSchema: z.object({
        proyek_id: z.number().int(),
        kode: z.string().optional().describe("Kode video, mis. TT01 (default: video aktif)"),
        suara: z.enum(Object.keys(SUARA) as [NamaSuara, ...NamaSuara[]]).optional().describe("Nama suara pilihan pengguna"),
        kalimat: z.array(z.string().min(1).max(300)).max(40).optional().describe("Kalimat VO berurutan; kosongkan untuk mengambil dari naskah"),
        kamus: z.record(z.string(), z.string()).optional().describe("Koreksi ucapan khusus, mis. {\"Axelon\": \"akselon\"}; tersimpan di akun/kamus-lafal.md"),
        konfirmasi: z.boolean().describe("false = hanya hitung biaya; true = buat (pengguna sudah setuju)"),
      }),
    },
    async ({ proyek_id, kode, suara, kalimat, kamus, konfirmasi }) => {
      const p = await proyek(proyek_id);
      if ("error" in p) return text(p.error);
      const aktif = suaraTersedia();
      if (!aktif.length) return text("Suara AI belum diaktifkan admin. Pengguna bisa merekam VO sendiri lalu kirim tautannya ke rakit_video(audio_url=...), atau pakai teks-ke-suara TikTok saat upload.");
      const k = (kode ?? (await kodeAktif(p.id))).toUpperCase();
      if (!KODE.test(k)) return text("Kode video harus seperti TT01.");
      const daftar = kalimat?.length ? kalimat.map((x) => x.trim()).filter(Boolean) : voDariNaskah((await getDoc(p.id, `konten/${k}/naskah.md`)) ?? "");
      if (!daftar.length) return text(`Tidak ada kalimat VO. Isi kolom 'Voice over' di konten/${k}/naskah.md atau kirim 'kalimat'.`);
      const panjang = daftar.join(" ").length;
      if (panjang > 2500) return text(`Naskah VO ${panjang} huruf; maks 2.500 huruf (± 90 detik).`);
      // Kamus lafal pengguna: baris 'tulisan = ucapan' di akun/kamus-lafal.md.
      const kamusDoc = (await getDoc(p.id, "akun/kamus-lafal.md")) ?? "";
      const kms: Record<string, string> = {};
      for (const l of kamusDoc.split("\n")) { const m = l.match(/^\s*[-*]?\s*(.+?)\s*=\s*(.+?)\s*$/); if (m) kms[m[1]] = m[2]; }
      if (kamus) {
        Object.assign(kms, kamus);
        await saveDoc(p.id, "akun/kamus-lafal.md", `# Kamus lafal (tulisan = ucapan)\n\n${Object.entries(kms).map(([a, b]) => `- ${a} = ${b}`).join("\n")}\n`);
      }
      if (suara && !mesinAktif(SUARA[suara].mesin)) return text(`Suara ${suara} belum aktif. Pilih salah satu: ${aktif.join(", ")}.`);
      const nama = suara ?? aktif[0];
      const mesin = SUARA[nama].mesin;
      const biaya = koinSuara(panjang, mesin);
      const opsi = aktif.map((x) => `- ${x}: ${SUARA[x].label}, ${koinSuara(panjang, SUARA[x].mesin).toLocaleString("id-ID")} koin`).join("\n");
      if (!konfirmasi || !suara) return text(`Voice over ${k}: ${daftar.length} kalimat, ${panjang} huruf.\n\nPILIHAN SUARA (biarkan pengguna memilih):\n${opsi}\n- rekam sendiri: gratis, kirim tautan audio ke rakit_video(audio_url=...)\n- tanpa voice over: gratis, teks layar saja\n\nSetelah pengguna memilih & setuju biayanya, panggil lagi dengan suara=<nama> dan konfirmasi=true.\n\nKalimat:\n${daftar.map((x, i) => `${i + 1}. ${x}`).join("\n")}`);
      if (!batasCepat(`suara:${userId}`, 10, 3600)) return text("Batas 10 voice over per jam tercapai.");
      const sisa = await pakai(userId, biaya, `Voice over ${k}`);
      if (sisa == null) return text(`Koin kurang (butuh ${biaya.toLocaleString("id-ID")} koin). Isi di ${BASE_URL}/app/koin.`);
      let h: HasilSuara;
      try { h = await buatVoiceOver(daftar, SUARA[nama].id, kms, mesinTts(mesin)); }
      catch (e) { await tambah(userId, biaya, "Pengembalian: voice over gagal"); return { ...text(`Voice over gagal: ${(e as Error).message}. Koin dikembalikan.`), isError: true }; }
      await saveDoc(p.id, `audio/${k}-vo.mp3`, h.mp3.toString("base64"));
      await saveDoc(p.id, `audio/${k}-vo.json`, JSON.stringify({ suara: nama, durasi: h.durasi, kalimat: h.kalimat, caption: h.caption }));
      await saveDoc(p.id, `konten/${k}/suara.md`, `# Voice over ${k}\n\n- Suara: ${SUARA[nama].label}\n- Durasi: ${h.durasi.toFixed(1)} detik, ${h.kalimat.length} kalimat\n\n| No | Nada | Detik | Kalimat | Diucapkan sebagai |\n|---|---|---|---|---|\n${h.kalimat.map((x, i) => `| ${i + 1} | ${x.nada} | ${x.mulai.toFixed(1)}-${x.selesai.toFixed(1)} | ${x.teks} | ${x.ucapan} |`).join("\n")}\n`);
      return text(`Voice over tersimpan: audio/${k}-vo.mp3 (${h.durasi.toFixed(1)} detik). Dengar: ${unduh(p.id, `audio/${k}-vo.mp3`)}\nSisa koin ${sisa.toLocaleString("id-ID")}.\nWaktu tiap kalimat ada di konten/${k}/suara.md: samakan jumlah/durasi adegan dengan kalimat, lalu rakit_video(kode="${k}", suara=true, ...). Kalau ada kata yang salah ucap, panggil lagi dengan kamus {"tulisan": "ucapan"}.`);
    },
  );

  server.registerTool(
    "rakit_video",
    {
      title: "Rakit video TikTok",
      description: "Rakit adegan (gambar bergerak / klip) + teks terbakar di zona aman menjadi MP4 30 fps, dengan voice over (suara=true dari buat_suara, atau audio_url rekaman pengguna) + caption per kata; tanpa musik (musik dipilih pengguna saat upload dari Commercial Music Library). Ekspor 9:16 (wajib), 4:5 dan 1:1 opsional. Hasil disimpan sebagai video/<KODE>-9x16.mp4 dst. Render berjalan di antrean; kalau belum selesai, cek dengan status_video.",
      inputSchema: z.object({
        proyek_id: z.number().int(),
        kode: z.string().describe("Kode video, mis. TT01"),
        adegan: z.array(adeganSchema).min(1).max(20),
        rasio: z.array(z.enum(["9:16", "4:5", "1:1"])).optional().describe("Default ['9:16']"),
        audio_url: z.string().url().optional().describe("Tautan https rekaman voice over pengguna (mp3/m4a/wav, maks 20 MB)"),
        suara: z.boolean().optional().describe("true = pakai voice over dari buat_suara (audio/<KODE>-vo.mp3) + caption per kata otomatis; durasi adegan disesuaikan dengan panjang suara"),
        caption_kata: z.boolean().optional().describe("Caption per kata mengikuti suara (default true bila suara=true)"),
        warna: z.string().optional().describe("Warna kotak teks HEX brand"),
      }),
    },
    async ({ proyek_id, kode, adegan, rasio, audio_url, warna, suara, caption_kata }) => {
      const p = await proyek(proyek_id);
      if ("error" in p) return text(p.error);
      const k = kode.toUpperCase();
      if (!KODE.test(k)) return text("Kode video harus seperti TT01.");
      let total = adegan.reduce((a, x) => a + x.durasi, 0);
      if (total > 90) return text(`Total durasi ${total} detik; maks 90 detik per video.`);
      const key = `${p.id}:${k}`;
      if (proses.has(key)) return text(`Video ${k} masih dirender. Cek dengan status_video(proyek_id=${p.id}, kode="${k}").`);
      if (!batasCepat(`render:${userId}`, 6, 3600)) return text("Batas render 6 video per jam tercapai. Coba lagi nanti.");
      // Kumpulkan file adegan dulu supaya kesalahan tautan langsung terlihat.
      const files: AdeganRender[] = [];
      for (const [i, a] of adegan.entries()) {
        const g = a.gambar.trim().replace(/^\/+/, "");
        let buf: Buffer | null = null, jenis: Jenis | null = null;
        if (/^media\/[a-z0-9-]+\.(jpg|mp4)$/.test(g)) {
          const d = await getDoc(p.id, g);
          if (!d) return text(`Adegan ${i + 1}: ${g} belum ada di proyek.`);
          buf = Buffer.from(d, "base64"); jenis = jenisFile(buf);
        } else if (/^https:\/\//.test(g)) {
          const r = await ambilUrl(g, 60 * 1048576, "media");
          if ("error" in r) return text(`Adegan ${i + 1}: ${r.error}`);
          buf = r.buf; jenis = r.jenis;
        } else return text(`Adegan ${i + 1}: 'gambar' harus media/<nama>.jpg atau tautan https.`);
        if (!jenis) return text(`Adegan ${i + 1}: jenis file tidak dikenali.`);
        files.push({ buf, jenis, durasi: a.durasi, teks: a.teks, posisi: a.posisi });
      }
      let audio: { buf: Buffer; jenis: Jenis } | undefined;
      let caption: HasilSuara["caption"] | undefined;
      if (suara) {
        const vo = await getDoc(p.id, `audio/${k}-vo.mp3`);
        const js = await getDoc(p.id, `audio/${k}-vo.json`);
        if (!vo || !js) return text(`Belum ada voice over ${k}. Panggil buat_suara dulu.`);
        audio = { buf: Buffer.from(vo, "base64"), jenis: "mp3" };
        const info = JSON.parse(js) as { durasi: number; caption: HasilSuara["caption"] };
        if (caption_kata !== false) caption = info.caption;
        // Durasi adegan diskalakan supaya video pas dengan suara (+0,5 detik penutup).
        const target = Math.min(90, info.durasi + 0.5);
        const skala = target / total;
        files.forEach((f) => { f.durasi = Math.max(0.8, f.durasi * skala); });
        total = files.reduce((a, x) => a + x.durasi, 0);
      } else if (audio_url) {
        const r = await ambilUrl(audio_url, 20 * 1048576, "audio");
        if ("error" in r) return text(`Audio: ${r.error}`);
        audio = r;
      }
      const rs = (rasio?.length ? Array.from(new Set(rasio)) : ["9:16"]) as Rasio[];
      if (!rs.includes("9:16")) rs.unshift("9:16");
      const j = await pool.query<{ id: number }>(`insert into render_job (project_id, kode, status) values ($1,$2,'antri') returning id`, [p.id, k]);
      const jobId = j.rows[0].id;
      const antre = antrianRender();
      const job = (async () => {
        try {
          await pool.query(`update render_job set status='proses', updated_at=now() where id=$1`, [jobId]);
          const out = await renderVideo(files, rs, audio, warna, caption);
          for (const [r, buf] of out) await saveDoc(p.id, `video/${k}-${UKURAN[r].slug}.mp4`, buf.toString("base64"));
          await saveDoc(p.id, `konten/${k}/render.md`, `# Render ${k}\n\n- Tanggal: ${new Date().toISOString()}\n- Durasi: ${total.toFixed(1)} detik, ${files.length} adegan\n- Rasio: ${rs.join(", ")}\n- Voice over: ${suara ? "suara AI (buat_suara)" : audio ? "ada (dari pengguna)" : "tidak ada"}${caption ? ", caption per kata" : ""}; musik: dipilih saat upload\n- Teks terbakar di zona aman TikTok\n\n| No | Detik | Sumber | Teks |\n|---|---|---|---|\n${adegan.map((a, i) => `| ${i + 1} | ${files[i].durasi.toFixed(1)} | ${a.gambar.startsWith("http") ? "tautan pengguna" : a.gambar} | ${a.teks ?? ""} |`).join("\n")}\n`);
          await pool.query(`update render_job set status='selesai', pesan=$2, updated_at=now() where id=$1`, [jobId, rs.join(",")]);
        } catch (e) {
          await pool.query(`update render_job set status='gagal', pesan=$2, updated_at=now() where id=$1`, [jobId, (e as Error).message.slice(0, 500)]);
        } finally { proses.delete(key); }
      })();
      proses.set(key, job);
      // Tunggu sebentar; video pendek biasanya selesai dalam waktu ini.
      const selesai = await Promise.race([job.then(() => true), new Promise<boolean>((r) => setTimeout(() => r(false), 95_000))]);
      if (!selesai) return text(`Video ${k} sedang dirender${antre.jalan ? ` (antrean ${antre.antri + 1})` : ""}. Cek 1-2 menit lagi dengan status_video(proyek_id=${p.id}, kode="${k}").`);
      return statusTeks(p.id, k);
    },
  );

  async function statusTeks(projectId: number, k: string) {
    const st = await statusJob(projectId, k);
    const vids = await daftarVideo(projectId, k);
    if (st?.status === "gagal") return text(`Render ${k} gagal: ${st.pesan}. Periksa adegan/tautan lalu panggil rakit_video lagi.`);
    if (st && st.status !== "selesai") return text(`Render ${k}: ${st.status === "antri" ? "menunggu antrean" : "sedang diproses"}. Cek lagi sebentar.`);
    if (!vids.length) return text(`Belum ada video ${k}. Panggil rakit_video.`);
    return text(`Video ${k} siap:\n${vids.map((v) => `- ${v.path} (${v.mb.toFixed(1)} MB): ${unduh(projectId, v.path)}`).join("\n")}\n(Pengguna harus login di Axelon untuk mengunduh.)\nLanjutkan QC video (durasi, teks terbaca, zona aman) dan tulis konten/${k}/qc-video.md.`);
  }

  server.registerTool(
    "status_video",
    {
      title: "Status render video",
      description: "Cek status render video TikTok dan tautan unduhnya.",
      inputSchema: z.object({ proyek_id: z.number().int(), kode: z.string() }),
      annotations: { readOnlyHint: true },
    },
    async ({ proyek_id, kode }) => {
      const p = await proyek(proyek_id);
      if ("error" in p) return text(p.error);
      const k = kode.toUpperCase();
      if (!KODE.test(k)) return text("Kode video harus seperti TT01.");
      return statusTeks(p.id, k);
    },
  );

  // Klip video AI dari gambar (image-to-video). PELANGGAN YANG MEMILIH mesinnya.
  // seedance/kling/google lewat API agregator (KIE_API_KEY); wan lewat GPU serverless sendiri (VAST_API_KEY + VAST_ENDPOINT_KLIP).
  // Harga = max(env, HPP x 2) untuk agregator, max(env, HPP x 2,5) untuk GPU sendiri (aturan owner). 0 di env = matikan mesin itu.
  // HPP publik per Des 2026 (kie.ai, 1 kredit = $0,005): Seedance 1.0 Pro Fast 720p 5 dtk 16 kr ($0,08); Kling 2.5 Turbo 5 dtk 63 kr ($0,315);
  // Veo 3.1 Lite 720p 30 kr ($0,15). Wan di GPU: perkiraan terburuk 1 klip sendirian = muat model + buat + jeda mati ±450 dtk GPU.
  const usdJamGpu = Number(process.env.VAST_USD_JAM ?? 0.48);
  const KLIP = {
    wan: { label: "Wan 2.2, 5 detik, paling murah (butuh 2-6 menit)", detik: 5, koinEnv: Number(process.env.KOIN_KLIP_WAN ?? 2600), gpu: true,
      hpp: (450 * usdJamGpu) / 3600, kali: KALI_MIN_GPU, model: "", input: (_p: string, _u: string) => ({}) },
    seedance: { label: "Seedance (ByteDance), 5 detik, hemat & cepat", detik: 5, koinEnv: Number(process.env.KOIN_KLIP_SEEDANCE ?? process.env.KOIN_KLIP ?? 2900), gpu: false,
      hpp: 0.08, kali: KALI_MIN, model: process.env.KLIP_MODEL_SEEDANCE || "bytedance/v1-pro-fast-image-to-video",
      input: (prompt: string, url: string) => ({ prompt, image_url: url, resolution: "720p", duration: "5", nsfw_checker: true }) },
    kling: { label: "Kling 2.5 Turbo, 5 detik, gerak paling halus", detik: 5, koinEnv: Number(process.env.KOIN_KLIP_KLING ?? 11000), gpu: false,
      hpp: 0.315, kali: KALI_MIN, model: process.env.KLIP_MODEL_KLING || "kling/v2-5-turbo-image-to-video-pro",
      input: (prompt: string, url: string) => ({ prompt, image_url: url, duration: "5", cfg_scale: 0.5 }) },
    google: { label: "Google Veo 3.1, 8 detik, paling sinematik", detik: 8, koinEnv: Number(process.env.KOIN_KLIP_GOOGLE ?? 9000), gpu: false,
      hpp: 0.15, kali: KALI_MIN, model: process.env.KLIP_MODEL_GOOGLE || "veo-3-1",
      input: (prompt: string, url: string) => ({ prompt, image_urls: [url], aspect_ratio: "9:16", generation_type: "FIRST_AND_LAST_FRAMES_2_VIDEO", enable_translation: true }) },
  } as const;
  type MesinKlip = keyof typeof KLIP;
  const koinKlipDari = (k: MesinKlip) => hargaAman(`klip:${k}`, KLIP[k].koinEnv, KLIP[k].hpp, KLIP[k].kali);
  const klipAktif = () => (Object.keys(KLIP) as MesinKlip[]).filter((k) => koinKlipDari(k) > 0 && (KLIP[k].gpu ? vastAktif() : !!process.env.KIE_API_KEY));
  const daftarKlip = () => klipAktif().map((k) => `- ${k}: ${KLIP[k].label}, ${koinKlipDari(k).toLocaleString("id-ID")} koin per klip`).join("\n");
  server.registerTool(
    "buat_klip",
    {
      title: "Buat klip video AI dari gambar",
      description: `Ubah satu gambar proyek (media/<nama>.jpg) jadi klip video AI, disimpan sebagai media/<nama>.mp4 untuk dipakai di rakit_video. PENGGUNA YANG MEMILIH mesinnya: tampilkan semua pilihan + harga (panggil dulu tanpa 'mesin' untuk daftar terbaru), sebutkan jumlah klip & total koin, tunggu persetujuan. Pilihan: ${klipAktif().map((k) => `${k} = ${KLIP[k].label}, ${koinKlipDari(k).toLocaleString("id-ID")} koin`).join("; ")}.`,
      inputSchema: z.object({
        proyek_id: z.number().int(),
        gambar: z.string().describe("media/<nama>.jpg"),
        prompt: z.string().min(3).max(800).describe("Gerakan kamera/objek dalam bahasa Inggris, mis. slow push-in on serum texture, soft light"),
        mesin: z.enum(["wan", "seedance", "kling", "google"]).optional().describe("Pilihan pengguna; kosongkan untuk menampilkan pilihan & harga"),
      }),
    },
    async ({ proyek_id, gambar, prompt, mesin }) => {
      const p = await proyek(proyek_id);
      if ("error" in p) return text(p.error);
      const aktif = klipAktif();
      if (!aktif.length) return text("Klip video AI belum diaktifkan admin. Pakai gambar AI bergerak (buat_visual + rakit_video) atau footage pengguna.");
      if (!mesin || !aktif.includes(mesin)) return text(`PILIHAN KLIP VIDEO AI (biarkan pengguna memilih):\n${daftarKlip()}\n- gambar AI bergerak: pakai buat_visual + rakit_video (lebih murah)\n- footage sendiri: gratis\n\nSetelah pengguna memilih & setuju total koinnya, panggil lagi dengan mesin=<pilihan>.`);
      const pilih = KLIP[mesin];
      const koinKlip = koinKlipDari(mesin);
      const g = gambar.replace(/^\/+/, "");
      if (!/^media\/[a-z0-9-]+\.jpg$/.test(g) || !(await getDoc(p.id, g))) return text("gambar harus media/<nama>.jpg yang sudah ada.");
      const out = g.replace(/\.jpg$/, ".mp4");
      const kunciJob = `${p.id}:${out}`;
      const jalan = klipJalan.get(kunciJob);
      if (jalan?.status === "proses") return text(`Klip ${out} masih dibuat (sudah ${Math.round((Date.now() - jalan.mulai) / 60000)} menit). Cek lagi nanti dengan baca_dokumen atau panggil buat_klip yang sama untuk status; JANGAN buat ulang.`);
      if (jalan) klipJalan.delete(kunciJob);
      if (jalan?.status === "gagal" && Date.now() - jalan.mulai < 3600_000) {
        return text(`Percobaan sebelumnya untuk ${out} gagal (${jalan.pesan}); koinnya sudah dikembalikan. Boleh coba lagi dengan prompt lain atau mesin lain.`);
      }
      if (!batasCepat(`klip:${userId}`, 10, 3600)) return text("Batas 10 klip per jam tercapai.");
      const sisa = await pakai(userId, koinKlip, `Klip video AI (${mesin})`);
      if (sisa == null) return text(`Koin kurang (butuh ${koinKlip.toLocaleString("id-ID")} koin). Isi di ${BASE_URL}/app/koin.`);
      const refund = async (msg: string) => { await tambah(userId, koinKlip, "Pengembalian: klip gagal"); return { ...text(msg), isError: true }; };
      if (pilih.gpu) {
        // GPU serverless bisa perlu bangun dulu (cold start) -> dikerjakan di latar, hasil disimpan otomatis ke proyek.
        const job = { status: "proses" as "proses" | "selesai" | "gagal", mulai: Date.now(), mesin, pesan: "" };
        klipJalan.set(kunciJob, job);
        const projectId = p.id;
        void (async () => {
          const h = await klipWan(prompt, tautanMedia(projectId, g, 3 * 3600)).catch((e: Error) => ({ error: e.message }));
          if ("mp4" in h && jenisFile(h.mp4) === "mp4") {
            await saveDoc(projectId, out, h.mp4.toString("base64"));
            job.status = "selesai";
            if (h.detikGpu) catatBiaya("klip:wan", ((h.detikGpu + 300) * usdJamGpu) / 3600);
            console.log(`klip gpu ok proyek=${projectId} ${out} gpu=${h.detikGpu ?? "?"}s total=${Math.round(h.detikTotal)}s`);
          } else {
            console.error("klip gpu gagal", projectId, out, "error" in h ? h.error : "bukan mp4");
            await tambah(userId, koinKlip, "Pengembalian: klip gagal");
            job.status = "gagal";
            job.pesan = "mesin tidak berhasil membuat klip";
          }
        })();
        return text(`Klip ${out} sedang dibuat (${pilih.detik} detik, ${mesin}); biasanya 2-6 menit, bisa lebih lama kalau mesin baru dinyalakan. Sisa koin ${sisa.toLocaleString("id-ID")}. Lanjutkan pekerjaan lain dulu, lalu cek dengan baca_dokumen (file ${out} muncul bila selesai) atau panggil buat_klip yang sama untuk status. Bila gagal, koin otomatis kembali.`);
      }
      const headers = { authorization: `Bearer ${process.env.KIE_API_KEY}`, "content-type": "application/json" };
      const c = await fetch("https://api.kie.ai/api/v1/jobs/createTask", {
        method: "POST", headers, signal: AbortSignal.timeout(30_000),
        body: JSON.stringify({ model: pilih.model, input: pilih.input(prompt, tautanMedia(p.id, g)) }),
      }).catch(() => null);
      const cj = (await c?.json().catch(() => null)) as { data?: { taskId?: string } } | null;
      const taskId = cj?.data?.taskId;
      if (!taskId) return refund("Klip gagal dibuat (penyedia menolak). Koin dikembalikan.");
      const deadline = Date.now() + (mesin === "seedance" ? 100_000 : 240_000);
      while (Date.now() < deadline) {
        await new Promise((r) => setTimeout(r, 4000));
        const r = await fetch(`https://api.kie.ai/api/v1/jobs/recordInfo?taskId=${encodeURIComponent(taskId)}`, { headers, signal: AbortSignal.timeout(15_000) }).catch(() => null);
        const d = ((await r?.json().catch(() => null)) as { data?: { state?: string; resultJson?: string; creditsConsumed?: number } } | null)?.data;
        if (typeof d?.creditsConsumed === "number") catatBiaya(`klip:${mesin}`, d.creditsConsumed * 0.005);
        if (d?.state === "fail") return refund("Klip tidak bisa dibuat untuk gambar/prompt ini. Koin dikembalikan.");
        if (d?.state === "success") {
          const url = (JSON.parse(d.resultJson ?? "{}") as { resultUrls?: string[] }).resultUrls?.[0] ?? (d.resultJson ?? "").match(/https:\/\/[^"\\\s]+\.mp4[^"\\\s]*/)?.[0];
          const v = url ? await fetch(url, { signal: AbortSignal.timeout(60_000) }).catch(() => null) : null;
          const buf = v?.ok ? Buffer.from(await v.arrayBuffer()) : null;
          if (!buf || jenisFile(buf) !== "mp4") return refund("Hasil klip tidak bisa dibaca. Koin dikembalikan.");
          await saveDoc(p.id, out, buf.toString("base64"));
          return text(`Klip tersimpan: ${out} (${pilih.detik} detik, ${mesin}). Sisa koin ${sisa.toLocaleString("id-ID")}. Pakai di rakit_video dengan gambar="${out}".`);
        }
      }
      // Belum selesai: koin tetap terpakai karena penyedia masih memproses; beri tahu pengguna.
      return text(`Klip masih diproses penyedia (lebih lama dari biasanya). Coba buat_klip lagi nanti hanya kalau ${out} belum muncul di baca_dokumen; hubungi admin untuk pengembalian koin bila gagal.`);
    },
  );

  server.registerTool(
    "paket_unggah",
    {
      title: "Paket unggah TikTok (ZIP)",
      description: "Periksa kelengkapan paket unggah satu video (video 9:16, cover, caption + komentar pin, paket.md berisi checklist & jadwal) dan berikan tautan ZIP untuk diunduh pengguna. Agen tidak memposting; pengguna yang upload.",
      inputSchema: z.object({ proyek_id: z.number().int(), kode: z.string().optional() }),
      annotations: { readOnlyHint: true },
    },
    async ({ proyek_id, kode }) => {
      const p = await proyek(proyek_id);
      if ("error" in p) return text(p.error);
      const k = (kode ?? (await kodeAktif(p.id))).toUpperCase();
      if (!KODE.test(k)) return text("Kode video harus seperti TT01.");
      const kurang: string[] = [];
      if (!(await getDoc(p.id, `video/${k}-9x16.mp4`))) kurang.push(`video/${k}-9x16.mp4 (rakit_video)`);
      if (!(await getDoc(p.id, `media/${k.toLowerCase()}-cover.jpg`))) kurang.push(`media/${k.toLowerCase()}-cover.jpg (buat_visual)`);
      for (const f of [`konten/${k}/caption.md`, `konten/${k}/naskah.md`, `konten/${k}/paket.md`]) if (!(await getDoc(p.id, f))) kurang.push(f);
      const paket = (await getDoc(p.id, `konten/${k}/paket.md`)) ?? "";
      const sisaIsi = (paket.match(/\[ISI:[^\]]*\]/g) ?? []).length;
      const link = `${BASE_URL}/api/proyek/${p.id}/paket?kode=${k}`;
      return text(`${kurang.length ? `BELUM LENGKAP:\n${kurang.map((x) => `- ${x}`).join("\n")}\n\n` : "Paket lengkap.\n\n"}Unduh ZIP: ${link}\n(Pengguna harus login di Axelon.)${sisaIsi ? `\n\nMasih ada ${sisaIsi} isian [ISI: ...] di paket.md yang harus diisi pengguna sebelum posting.` : ""}\n\nIngatkan: yang memposting adalah pengguna sendiri; pilih suara dari Commercial Music Library, pasang produk agar keranjang kuning muncul (bila jualan), beri label konten AI bila memakai gambar/klip AI, lalu kirim angka 48 jam & 7 hari untuk evaluasi.`);
    },
  );

  server.registerTool(
    "video_berikutnya",
    {
      title: "Mulai video berikutnya",
      description: "Setelah satu video selesai, pindahkan proyek TikTok ke video berikutnya dari kalender (mis. TT02): proyek kembali ke tahap Naskah dengan alur yang sama (naskah → pilih hook → caption → cover → video → paket). Riset, pilar, bank ide, dan kalender tetap dipakai. Panggil setelah pengguna setuju.",
      inputSchema: z.object({ proyek_id: z.number().int(), kode: z.string().describe("Kode video berikutnya dari strategi/kalender.md, mis. TT02") }),
    },
    async ({ proyek_id, kode }) => {
      const p = await proyek(proyek_id);
      if ("error" in p) return text(p.error);
      const k = kode.toUpperCase();
      if (!KODE.test(k)) return text("Kode video harus seperti TT02.");
      const kal = (await getDoc(p.id, "strategi/kalender.md")) ?? "";
      if (!kal.toUpperCase().includes(k)) return text(`${k} tidak ada di strategi/kalender.md.`);
      const baris = kal.split("\n").find((l) => l.toUpperCase().includes(`| ${k}`) || l.toUpperCase().includes(`|${k}`)) ?? "";
      await saveDoc(p.id, "konten/aktif.md", `KODE: ${k}\n\nBaris kalender:\n${baris}\n`);
      await keTahap(p, "naskah");
      return text(`Video aktif sekarang ${k}. Proyek #${p.id} kembali ke tahap Naskah. Panggil lihat_proyek(proyek_id=${p.id}) untuk instruksi Bagas, lalu jalankan alur yang sama.`);
    },
  );
}
