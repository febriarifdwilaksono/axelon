// Alat MCP khusus platform Konten TikTok: cek_tiktok, buat_visual, daftar_suara, buat_suara, rakit_video, status_video, buat_klip, paket_unggah, video_berikutnya.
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
import { kamusDari, susunKalimat, voDariNaskah } from "./tiktok-lafal";
import { UKURAN, ambilUrl, antrianRender, jenisFile, renderVideo, renderVisual, type AdeganRender, type CaptionWaktu, type Jenis, type Rasio } from "./tiktok-media";
import { CHIRP, ELEVEN_MODEL, NAMA_PENYEDIA, ambilKunci, buatSuara, cekPaketEleven, daftarSuaraEleven, daftarSuaraGoogle, statusKunci, type HasilSuara } from "./tiktok-suara";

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
    "rakit_video",
    {
      title: "Rakit video TikTok",
      description: "Rakit adegan (gambar bergerak / klip) + teks terbakar di zona aman menjadi MP4 30 fps, tanpa musik (musik dipilih pengguna saat upload dari Commercial Music Library). Voice over sesuai pilihan pengguna: suara=\"proyek\" (hasil buat_suara, otomatis dengan caption per kata), audio_url (rekaman pengguna), atau kosong (pengguna memakai teks-ke-suara TikTok / rekam di aplikasi). Ekspor 9:16 (wajib), 4:5 dan 1:1 opsional. Hasil disimpan sebagai video/<KODE>-9x16.mp4 dst. Render berjalan di antrean; kalau belum selesai, cek dengan status_video.",
      inputSchema: z.object({
        proyek_id: z.number().int(),
        kode: z.string().describe("Kode video, mis. TT01"),
        adegan: z.array(adeganSchema).min(1).max(20),
        rasio: z.array(z.enum(["9:16", "4:5", "1:1"])).optional().describe("Default ['9:16']"),
        audio_url: z.string().url().optional().describe("Tautan https rekaman voice over pengguna (mp3/m4a/wav, maks 20 MB)"),
        suara: z.enum(["proyek"]).optional().describe("\"proyek\" = pakai voice over AI suara/<KODE>.m4a dari buat_suara"),
        caption: z.boolean().optional().describe("Caption per kata (maks 5 kata) mengikuti voice over AI; default true bila suara=\"proyek\". Teks adegan sebaiknya posisi atas/tengah supaya tidak bertumpuk."),
        warna: z.string().optional().describe("Warna kotak teks HEX brand"),
      }),
    },
    async ({ proyek_id, kode, adegan, rasio, audio_url, suara, caption, warna }) => {
      const p = await proyek(proyek_id);
      if ("error" in p) return text(p.error);
      const k = kode.toUpperCase();
      if (!KODE.test(k)) return text("Kode video harus seperti TT01.");
      const total = adegan.reduce((a, x) => a + x.durasi, 0);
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
      let potongan: CaptionWaktu[] | undefined;
      let sumberVo = "tidak ada (pengguna memakai suara di aplikasi TikTok)";
      if (suara === "proyek" && audio_url) return text("Pilih salah satu: suara=\"proyek\" atau audio_url.");
      if (suara === "proyek") {
        const [a, w] = await Promise.all([getDoc(p.id, `suara/${k}.m4a`), getDoc(p.id, `suara/${k}.json`)]);
        if (!a || !w) return text(`suara/${k}.m4a belum ada. Panggil buat_suara dulu (setelah pengguna memilih suaranya).`);
        const info = JSON.parse(w) as HasilSuara & { penyedia: string; suara: string };
        if (total + 0.05 < info.durasi) return text(`Voice over ${info.durasi} detik, adegan baru ${total} detik. Tambah durasi adegan (total ≥ ${Math.ceil(info.durasi)} detik) supaya suara tidak terpotong.`);
        audio = { buf: Buffer.from(a, "base64"), jenis: "m4a" };
        if (caption !== false) potongan = info.potongan;
        sumberVo = `suara AI ${info.penyedia} (${info.suara}), ${info.durasi} detik${potongan ? ", caption per kata" : ""}`;
      }
      if (audio_url) {
        const r = await ambilUrl(audio_url, 20 * 1048576, "audio");
        if ("error" in r) return text(`Audio: ${r.error}`);
        audio = r;
        sumberVo = "rekaman pengguna";
      }
      const rs = (rasio?.length ? Array.from(new Set(rasio)) : ["9:16"]) as Rasio[];
      if (!rs.includes("9:16")) rs.unshift("9:16");
      const j = await pool.query<{ id: number }>(`insert into render_job (project_id, kode, status) values ($1,$2,'antri') returning id`, [p.id, k]);
      const jobId = j.rows[0].id;
      const antre = antrianRender();
      const job = (async () => {
        try {
          await pool.query(`update render_job set status='proses', updated_at=now() where id=$1`, [jobId]);
          const out = await renderVideo(files, rs, audio, warna, potongan);
          for (const [r, buf] of out) await saveDoc(p.id, `video/${k}-${UKURAN[r].slug}.mp4`, buf.toString("base64"));
          await saveDoc(p.id, `konten/${k}/render.md`, `# Render ${k}\n\n- Tanggal: ${new Date().toISOString()}\n- Durasi: ${total} detik, ${files.length} adegan\n- Rasio: ${rs.join(", ")}\n- Voice over: ${sumberVo}; musik: dipilih saat upload dari Commercial Music Library\n- Teks terbakar di zona aman TikTok\n\n| No | Detik | Sumber | Teks |\n|---|---|---|---|\n${adegan.map((a, i) => `| ${i + 1} | ${a.durasi} | ${a.gambar.startsWith("http") ? "tautan pengguna" : a.gambar} | ${a.teks ?? ""} |`).join("\n")}\n`);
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

  // ---------- Voice over AI: pelanggan memilih sumbernya ----------
  const koinSuara = Number(process.env.KOIN_SUARA ?? 0);
  server.registerTool(
    "daftar_suara",
    {
      title: "Pilihan voice over",
      description: "Tampilkan pilihan voice over untuk pengguna: rekam sendiri, teks-ke-suara TikTok (gratis di aplikasi), Google Chirp 3 HD, ElevenLabs (paket berbayar). Sebutkan kunci siapa yang dipakai & biayanya. Tanpa penyedia: ringkasan; dengan penyedia: daftar suaranya.",
      inputSchema: z.object({ penyedia: z.enum(["google", "elevenlabs"]).optional() }),
      annotations: { readOnlyHint: true },
    },
    async ({ penyedia }) => {
      const st = await statusKunci(userId);
      const biaya = (p: "google" | "elevenlabs") => st[p].milik ? "kunci pengguna sendiri, tanpa koin" : st[p].platform ? (koinSuara > 0 ? `kunci Axelon, ${koinSuara.toLocaleString("id-ID")} koin per voice over` : "kunci Axelon, belum diaktifkan admin") : `belum tersedia: pengguna bisa menyimpan kunci API sendiri di ${BASE_URL}/app/profil#suara`;
      if (!penyedia) {
        return text([
          "Pilihan voice over (pengguna yang memilih):",
          "a) Rekam suara sendiri: kirim tautan audio (mp3/m4a/wav) → rakit_video audio_url. Paling personal & dipercaya.",
          "b) Teks-ke-suara bawaan aplikasi TikTok saat upload: gratis; video dirakit tanpa VO, naskah VO diberikan di paket unggah.",
          `c) Google Chirp 3 HD (30 suara Indonesia, natural): ${biaya("google")}.`,
          `d) ElevenLabs (paling ekspresif, wajib paket berbayar): ${biaya("elevenlabs")}.`,
          "Suara AI wajib diakui sebagai konten AI: centang label 'AI-generated' saat upload di TikTok.",
          "Jangan pernah meminta kunci API lewat chat; arahkan ke halaman Profil.",
        ].join("\n"));
      }
      const kunci = await ambilKunci(userId, penyedia);
      if (penyedia === "google") {
        const xs = await daftarSuaraGoogle();
        return text(`Google Chirp 3 HD (${biaya("google")}). Suara id-ID:\n- Pria: ${xs.filter((x) => x.jenis === "pria").map((x) => x.nama).join(", ")}\n- Wanita: ${xs.filter((x) => x.jenis === "wanita").map((x) => x.nama).join(", ")}\nSaran: narasi edukasi pria Charon/Orus, wanita Kore/Aoede; jualan energik pria Puck/Fenrir, wanita Leda/Zephyr.`);
      }
      if (!kunci) return text(`ElevenLabs belum tersedia: ${biaya("elevenlabs")}.`);
      try {
        const paket = await cekPaketEleven(kunci.nilai);
        if (!paket.ok) return text("Akun ElevenLabs masih paket gratis (non-komersial). Pengguna perlu paket berbayar, atau pilih Google / TikTok TTS / rekam sendiri.");
        const xs = await daftarSuaraEleven(kunci.nilai);
        return text(`ElevenLabs (${biaya("elevenlabs")}, paket ${paket.tier}). Model: ${ELEVEN_MODEL.join(", ")} (default eleven_multilingual_v2). Suara:\n${xs.map((x) => `- ${x.nama} [id: ${x.id}]${x.jenis ? ` (${x.jenis})` : ""}`).join("\n")}\nPakai hanya suara yang pengguna berhak pakai (jangan meniru orang terkenal).`);
      } catch (e) { return text((e as Error).message); }
    },
  );

  server.registerTool(
    "buat_suara",
    {
      title: "Buat voice over AI",
      description: `Buat voice over AI dari kolom Voice over di konten/<KODE>/naskah.md (atau teks yang diberikan): angka, singkatan & kata serapan dibaca benar, intonasi per kalimat (hook, tanya, sedih, penutup, dll.), jeda napas, suara dirapikan (-16 LUFS). Disimpan sebagai suara/<KODE>.m4a + waktu caption, lalu pakai rakit_video suara="proyek". Hanya setelah pengguna memilih penyedia & suara. Kunci pengguna sendiri: tanpa koin. Kunci Axelon: ${koinSuara > 0 ? `${koinSuara.toLocaleString("id-ID")} koin per voice over` : "belum diaktifkan admin"}; tampilkan biaya dan tunggu persetujuan.`,
      inputSchema: z.object({
        proyek_id: z.number().int(),
        kode: z.string().describe("Kode video, mis. TT01"),
        penyedia: z.enum(["google", "elevenlabs"]),
        suara: z.string().min(2).max(64).describe("Google: nama Chirp (mis. Charon). ElevenLabs: voice id dari daftar_suara"),
        tempo: z.enum(["lambat", "sedang", "cepat"]).optional().describe("Default sedang"),
        model: z.enum(ELEVEN_MODEL).optional().describe("Khusus ElevenLabs"),
        teks: z.string().min(10).max(3000).optional().describe("Kosongkan untuk memakai kolom Voice over naskah.md"),
      }),
    },
    async ({ proyek_id, kode, penyedia, suara, tempo, model, teks }) => {
      const p = await proyek(proyek_id);
      if ("error" in p) return text(p.error);
      const k = kode.toUpperCase();
      if (!KODE.test(k)) return text("Kode video harus seperti TT01.");
      if (penyedia === "google" && !CHIRP[suara]) return text(`Suara Google tidak dikenal. Pilih salah satu: ${Object.keys(CHIRP).join(", ")}.`);
      if (penyedia === "elevenlabs" && !/^[A-Za-z0-9]{10,40}$/.test(suara)) return text("Untuk ElevenLabs isi voice id dari daftar_suara(penyedia=\"elevenlabs\").");
      let vo = teks?.trim();
      if (!vo) {
        const n = await getDoc(p.id, `konten/${k}/naskah.md`);
        if (!n) return text(`konten/${k}/naskah.md belum ada; tulis naskah dulu atau kirim teks.`);
        vo = voDariNaskah(n) ?? undefined;
        if (!vo) return text(`Kolom Voice over di tabel adegan konten/${k}/naskah.md tidak ditemukan.`);
      }
      const kamus = kamusDari(await getDoc(p.id, "suara/lafal.md"));
      const kalimat = susunKalimat(vo, kamus);
      if (!kalimat.length) return text("Teks voice over kosong.");
      if (kalimat.length > 40) return text("Voice over terlalu panjang (maks 40 kalimat).");
      // Batas yang sama untuk teks kiriman maupun dari naskah.md, supaya biaya per panggilan tetap terbatas.
      const totalUcap = kalimat.reduce((a, x) => a + x.ucap.length, 0);
      if (vo.length > 3000 || totalUcap > 4000) return text("Voice over terlalu panjang (maks ± 3.000 karakter, cukup untuk video 60-90 detik).");
      if (kalimat.some((x) => x.ucap.length > 400)) return text("Ada kalimat voice over yang terlalu panjang (maks ± 400 karakter per kalimat); pecah dengan titik.");
      const kunci = await ambilKunci(userId, penyedia);
      if (!kunci) return text(`${NAMA_PENYEDIA[penyedia]} belum tersedia. Pengguna bisa menyimpan kunci API sendiri di ${BASE_URL}/app/profil#suara, atau pilih rekam sendiri / teks-ke-suara TikTok.`);
      const platform = kunci.via === "platform";
      if (platform && koinSuara <= 0) return text(`${NAMA_PENYEDIA[penyedia]} dengan kunci Axelon belum diaktifkan admin. Pengguna bisa memakai kunci API sendiri di ${BASE_URL}/app/profil#suara.`);
      if (!batasCepat(`suara:${userId}`, 12, 3600)) return text("Batas 12 voice over per jam tercapai.");
      try {
        if (penyedia === "elevenlabs") {
          const paket = await cekPaketEleven(kunci.nilai);
          if (!paket.ok) return text("Akun ElevenLabs paket gratis tidak boleh untuk konten komersial. Pakai paket berbayar atau pilih penyedia lain.");
        }
      } catch (e) { return text((e as Error).message); }
      let sisa: number | null = null;
      if (platform) {
        sisa = await pakai(userId, koinSuara, `Voice over AI ${k}`);
        if (sisa == null) return text(`Koin kurang (butuh ${koinSuara.toLocaleString("id-ID")} koin). Isi di ${BASE_URL}/app/koin.`);
      }
      let hasil: HasilSuara;
      try {
        hasil = await buatSuara(kalimat, { penyedia, suara, tempo: { lambat: 0.9, sedang: 1, cepat: 1.08 }[tempo ?? "sedang"], kunci: kunci.nilai, model });
      } catch (e) {
        if (platform) await tambah(userId, koinSuara, `Pengembalian: voice over ${k} gagal`);
        return { ...text(`Voice over gagal: ${(e as Error).message}${platform ? " Koin dikembalikan." : ""}`), isError: true };
      }
      const namaSuara = penyedia === "google" ? `Chirp3-HD-${suara}` : suara;
      await saveDoc(p.id, `suara/${k}.m4a`, hasil.audio.toString("base64"));
      await saveDoc(p.id, `suara/${k}.json`, JSON.stringify({ penyedia: NAMA_PENYEDIA[penyedia], suara: namaSuara, durasi: hasil.durasi, kalimat: hasil.kalimat, potongan: hasil.potongan }));
      await saveDoc(p.id, `konten/${k}/suara.md`, [
        `# Voice over ${k}`, "",
        `- Penyedia: ${NAMA_PENYEDIA[penyedia]}${model ? ` (${model})` : ""}; suara ${namaSuara}; tempo ${tempo ?? "sedang"}`,
        `- Kunci: ${platform ? `Axelon (${koinSuara} koin)` : "milik pengguna"}`,
        `- Durasi: ${hasil.durasi} detik, ${hasil.kalimat.length} kalimat`,
        `- Lisensi: suara buatan AI. ${penyedia === "google" ? "Tunduk Ketentuan Google Cloud." : "ElevenLabs paket berbayar; pastikan berhak memakai suaranya."} Saat upload centang label konten AI di TikTok.`,
        "", "| No | Mulai | Selesai | Nada | Teks layar | Diucapkan |", "|---|---|---|---|---|---|",
        ...hasil.kalimat.map((x, i) => `| ${i + 1} | ${x.mulai} | ${x.akhir} | ${x.nada} | ${x.teks.replace(/\|/g, "/")} | ${kalimat[i].ucap.replace(/\|/g, "/")} |`),
        "", "Kata yang dibaca salah? Tambahkan baris `kata = ucapan` di suara/lafal.md lalu buat ulang.",
      ].join("\n"));
      const adeganDurasi = hasil.kalimat.map((x, i) => `${i + 1}) ${(x.akhir - (i ? hasil.kalimat[i - 1].akhir : 0)).toFixed(1)} dtk`).join(", ");
      return text(`Voice over ${k} siap: ${hasil.durasi} detik, ${hasil.kalimat.length} kalimat (${NAMA_PENYEDIA[penyedia]}, ${namaSuara}).${sisa != null ? ` Sisa koin ${sisa.toLocaleString("id-ID")}.` : ""}\nDengar: ${unduh(p.id, `suara/${k}.m4a`)}&lihat=1\nRincian & cara membetulkan lafal: konten/${k}/suara.md\nDurasi per kalimat (patokan durasi adegan): ${adeganDurasi}\nLanjut: rakit_video(..., suara="proyek") dengan total durasi adegan ≥ ${Math.ceil(hasil.durasi)} detik; teks adegan taruh di atas/tengah karena caption per kata ada di bawah.`);
    },
  );

  // Klip video AI dari gambar (image-to-video). Aktif hanya kalau admin mengisi KIE_API_KEY dan KOIN_KLIP (harga koin per klip).
  const koinKlip = Number(process.env.KOIN_KLIP ?? 0);
  server.registerTool(
    "buat_klip",
    {
      title: "Buat klip video AI dari gambar",
      description: `Ubah satu gambar proyek (media/<nama>.jpg) jadi klip video AI 5 detik, disimpan sebagai media/<nama>.mp4 untuk dipakai di rakit_video. Biaya ${koinKlip > 0 ? `${koinKlip.toLocaleString("id-ID")} koin per klip` : "(belum diaktifkan admin)"}; tampilkan jumlah klip & total koin lalu tunggu persetujuan pengguna.`,
      inputSchema: z.object({
        proyek_id: z.number().int(),
        gambar: z.string().describe("media/<nama>.jpg"),
        prompt: z.string().min(3).max(800).describe("Gerakan kamera/objek dalam bahasa Inggris, mis. slow push-in on serum texture, soft light"),
      }),
    },
    async ({ proyek_id, gambar, prompt }) => {
      const p = await proyek(proyek_id);
      if ("error" in p) return text(p.error);
      if (!process.env.KIE_API_KEY || koinKlip <= 0) return text("Klip video AI belum diaktifkan admin. Pakai gambar AI bergerak (buat_visual + rakit_video) atau footage pengguna.");
      const g = gambar.replace(/^\/+/, "");
      if (!/^media\/[a-z0-9-]+\.jpg$/.test(g) || !(await getDoc(p.id, g))) return text("gambar harus media/<nama>.jpg yang sudah ada.");
      if (!batasCepat(`klip:${userId}`, 10, 3600)) return text("Batas 10 klip per jam tercapai.");
      const sisa = await pakai(userId, koinKlip, "Klip video AI");
      if (sisa == null) return text(`Koin kurang (butuh ${koinKlip.toLocaleString("id-ID")} koin). Isi di ${BASE_URL}/app/koin.`);
      const refund = async (msg: string) => { await tambah(userId, koinKlip, "Pengembalian: klip gagal"); return { ...text(msg), isError: true }; };
      const headers = { authorization: `Bearer ${process.env.KIE_API_KEY}`, "content-type": "application/json" };
      const c = await fetch("https://api.kie.ai/api/v1/jobs/createTask", {
        method: "POST", headers, signal: AbortSignal.timeout(30_000),
        body: JSON.stringify({ model: process.env.KIE_VIDEO_MODEL || "bytedance/v1-pro-fast-image-to-video", input: { prompt, image_url: tautanMedia(p.id, g), resolution: "720p", duration: "5", nsfw_checker: true } }),
      }).catch(() => null);
      const cj = (await c?.json().catch(() => null)) as { data?: { taskId?: string } } | null;
      const taskId = cj?.data?.taskId;
      if (!taskId) return refund("Klip gagal dibuat (penyedia menolak). Koin dikembalikan.");
      const deadline = Date.now() + 100_000;
      while (Date.now() < deadline) {
        await new Promise((r) => setTimeout(r, 4000));
        const r = await fetch(`https://api.kie.ai/api/v1/jobs/recordInfo?taskId=${encodeURIComponent(taskId)}`, { headers, signal: AbortSignal.timeout(15_000) }).catch(() => null);
        const d = ((await r?.json().catch(() => null)) as { data?: { state?: string; resultJson?: string } } | null)?.data;
        if (d?.state === "fail") return refund("Klip tidak bisa dibuat untuk gambar/prompt ini. Koin dikembalikan.");
        if (d?.state === "success") {
          const url = (JSON.parse(d.resultJson ?? "{}") as { resultUrls?: string[] }).resultUrls?.[0];
          const v = url ? await fetch(url, { signal: AbortSignal.timeout(60_000) }).catch(() => null) : null;
          const buf = v?.ok ? Buffer.from(await v.arrayBuffer()) : null;
          if (!buf || jenisFile(buf) !== "mp4") return refund("Hasil klip tidak bisa dibaca. Koin dikembalikan.");
          const out = g.replace(/\.jpg$/, ".mp4");
          await saveDoc(p.id, out, buf.toString("base64"));
          return text(`Klip tersimpan: ${out} (5 detik). Sisa koin ${sisa.toLocaleString("id-ID")}. Pakai di rakit_video dengan gambar="${out}".`);
        }
      }
      // Belum selesai: koin tetap terpakai karena penyedia masih memproses; beri tahu pengguna.
      return text(`Klip masih diproses penyedia lebih dari 100 detik. Coba buat_klip lagi nanti hanya kalau ${g.replace(/\.jpg$/, ".mp4")} belum muncul di baca_dokumen; hubungi admin untuk pengembalian koin bila gagal.`);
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
