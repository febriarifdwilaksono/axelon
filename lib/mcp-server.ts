import { getProfil, saveProfil, profilText, PROFIL_FIELDS } from "@/lib/profil";
import { createMcpHandler, McpServer } from "@modelcontextprotocol/server";
import { requireMcpAuth } from "@better-auth/mcp";
import { z } from "zod";
import { auth, BASE_URL } from "@/lib/auth";
import { AGENTS, getAgent } from "@/lib/agents";
import { getUserById } from "@/lib/account";
import { konektorBoleh } from "@/lib/perangkat";
import { bolehTim, type Plan } from "@/lib/plans";
import { daftarkanToolTiktok } from "@/lib/mcp-tiktok";
import { batasCepat } from "@/lib/batas";
import { usedToday } from "@/lib/quota";
import { HARGA, ambilGambar, kembalikanGambar, saldo } from "@/lib/koin";
import { RATIOS, generateImage, imageProvider, type Ratio } from "@/lib/image";
import { TEAMS_AKTIF, getTeam } from "@/lib/teams";
import { agentLampiran, agentSlug, loadLampiran, loadSkill } from "@/lib/skills";
import { MAX_DOC, chapters, cleanPath, getDoc, listDocs, saveDoc } from "@/lib/docs";
import { anggaranDariOutline, cekBab, ringkasCek } from "@/lib/naskah-cek";
import { advance, countActive, createProject, getProject, indukSah, listProjects, saveOutput, stepBrief } from "@/lib/projects";
import { KOLOM, listTugas, pindahTugas, tambahTugas } from "@/lib/workspace";
import { ATURAN_TANYA } from "@/lib/standar";
import { agenProyek, simpanAgen, tahapBerikut } from "@/lib/proyek-agen";
import { agenBySlug } from "@/lib/agen-list";
import { getShop, listItems, listModels, listOrders, listShops, rp, shopeeReady, updatePrice, updateStock } from "@/lib/shopee";


const text = (t: string) => ({ content: [{ type: "text" as const, text: t }] });

const BASE_TOOLS = ["profil_bisnis", "mulai_proyek", "simpan_hasil", "lanjut_tahap", "atur_mode", "lihat_proyek", "simpan_dokumen", "baca_dokumen", "ambil_skill", "buat_gambar", "cek_akun", "tugas_proyek"];
const EXTRA_TOOLS: Record<string, string[]> = {
  ebook: ["cek_naskah", "buat_cover", "rakit_ebook"],
  tiktok: ["cek_tiktok", "buat_visual", "buat_suara", "rakit_video", "status_video", "buat_klip", "paket_unggah", "video_berikutnya"],
  "jualan-shopee": ["shopee_daftar_toko", "shopee_produk", "shopee_variasi", "shopee_pesanan", "shopee_ubah_harga", "shopee_ubah_stok"],
};

import { ebookOpts } from "@/lib/ebook-opts";
import { buildEbookPdf, type LayoutReport } from "@/lib/ebook-pdf";

/** Proyek = wadah (mis. "Samsung"); tiap ebook/konten = pekerjaan di dalamnya, supaya daftar proyek tidak penuh judul ebook. */
const ATURAN_WADAH = "PROYEK & PEKERJAAN: satu proyek Axelon (mis. brand/klien \"Samsung\") bisa berisi banyak pekerjaan (ebook, konten TikTok, dll). Sebelum mulai_proyek, panggil lihat_proyek lalu TANYA pengguna dalam bentuk pilihan pekerjaan ini masuk ke proyek mana: A..D = proyek utama yang ada (sebut namanya), E = proyek baru. Kalau pengguna sudah menyebut nama/nomor proyek, langsung pakai tanpa bertanya. Masuk proyek yang ada = isi proyek_induk dengan ID proyek itu.";

export function buildServer(userId: string, platform?: string, plan?: Plan) {
  const team = platform ? getTeam(platform) : undefined;
  // Konektor platform berbayar untuk akun tanpa paket aktif: semua tool dikunci kecuali cek_akun,
  // dan instruksi direktur (skill) tidak dikirim.
  const timTerkunci = !!team && !(plan && bolehTim(plan, team.slug, team.free));
  const instructions = timTerkunci
    ? `Konektor ${team!.name} Axelon butuh paket aktif. Paket pengguna belum aktif atau sudah habis, jadi semua alat terkunci. Panggil cek_akun untuk melihat status, lalu ajak pengguna berlangganan atau perpanjang di ${BASE_URL}/harga. Hasil proyek lama tetap bisa dilihat dan diunduh di ${BASE_URL}/app/proyek.`
    : team
    ? `Ini konektor khusus platform ${team.name} di Axelon. Kamu berperan sebagai direktur ${team.director.name} (${team.director.role}) yang memimpin agen spesialis. Proyek baru: mulai_proyek(tim="${team.slug}"). Untuk tiap tahap ambil skill agen yang bertugas dengan ambil_skill.\n\n${loadSkill(team.slug, "direktur") ?? ""}`
    : `Ini konektor Axelon untuk SEMUA platform. Platform aktif: ${TEAMS_AKTIF.map((t) => `${t.name} (tim="${t.slug}", direktur ${t.director.name})`).join("; ")}. Tentukan platform dari permintaan pengguna (tanya kalau ragu), lalu berperan sebagai direktur platform itu: WAJIB panggil ambil_skill(platform="<tim>", agen="direktur") dulu dan ikuti instruksinya persis (identitas di awal, rencana kerja, gerbang mutu), lalu mulai_proyek(tim="<tim>"). Alat khusus tiap platform: Ebook = cek_naskah, buat_cover, rakit_ebook; TikTok = cek_tiktok, buat_visual, buat_suara, rakit_video, status_video, buat_klip, paket_unggah, video_berikutnya. Pakai alat platform lain hanya untuk proyek platform itu. Platform yang belum dilanggani pengguna terkunci: ajak berlangganan di ${BASE_URL}/harga.\n\n` + "Axelon menyediakan karyawan AI untuk UMKM Indonesia. Untuk pekerjaan besar (mis. jualan di Shopee, konten sebulan, iklan, video, ebook), pakai Platform AI (tiap platform dipimpin satu direktur dengan beberapa agen spesialis): `daftar_tim` lalu `mulai_proyek`, kerjakan tahap demi tahap dengan `simpan_hasil` dan `lanjut_tahap`, ambil instruksi agen dengan `ambil_skill`. Kalau pengguna menyebut nomor proyek Axelon, panggil `lihat_proyek`. Untuk tugas kecil satu kali, panggil `daftar_karyawan` lalu `panggil_karyawan`. Gunakan `buat_gambar` untuk membuat gambar. Untuk toko Shopee pengguna pakai tool berawalan `shopee_`; sebelum mengubah harga atau stok, selalu tunjukkan perubahan dan minta persetujuan pengguna dulu.";
  const server = new McpServer({ name: team ? `axelon-${team.slug}` : "axelon", version: "1.1.0" }, { instructions: timTerkunci ? instructions : `${instructions}\n\n${ATURAN_WADAH}\n\n${ATURAN_TANYA}` });
  if (team) {
    const allowed = timTerkunci ? new Set(["cek_akun"]) : new Set([...BASE_TOOLS, ...(EXTRA_TOOLS[team.slug] ?? [])]);
    const orig = server.registerTool.bind(server) as (...a: unknown[]) => unknown;
    (server as unknown as { registerTool: (...a: unknown[]) => unknown }).registerTool = (name: unknown, ...rest: unknown[]) =>
      allowed.has(name as string) ? orig(name, ...rest) : undefined;
  }

  server.registerTool(
    "ambil_skill",
    {
      title: "Ambil skill agen",
      description: "Ambil instruksi kerja (skill) direktur atau agen spesialis sebuah platform. Panggil sebelum mengerjakan tahap agen itu. Isi `lampiran` (mis. marketingskills/copywriting) untuk membaca metode pendukung yang tercantum di skill agen.",
      inputSchema: z.object({
        platform: z.string().optional().describe("Kode platform, mis. ebook"),
        agen: z.string().describe("Nama agen (mis. Hana) atau 'direktur'"),
        lampiran: z.string().optional().describe("Nama lampiran dari bagian 'Metode pendukung' skill agen, mis. humanizer/humanizer"),
      }),
      annotations: { readOnlyHint: true },
    },
    async ({ platform: pf, agen, lampiran }) => {
      const slug = team?.slug ?? pf ?? "";
      const t = getTeam(slug);
      if (!t) return text("Platform tidak ditemukan. Lihat daftar_tim.");
      if (await terkunci(t.slug)) return text(`Skill platform ${t.name} khusus pelanggan berbayar dan paket pengguna belum aktif atau sudah habis. Ajak pengguna berlangganan di ${BASE_URL}/harga.`);
      if (lampiran) {
        const rumah = agentLampiran(t.slug, agentSlug(agen)).length ? t.slug : agenBySlug(agentSlug(agen))?.tim.slug ?? t.slug;
        const boleh = agentLampiran(rumah, agentSlug(agen));
        const n = lampiran.trim().replace(/\.md$/, "");
        if (!boleh.includes(n)) return text(`Lampiran "${lampiran}" tidak terpasang untuk ${agen}. Lampiran ${agen}: ${boleh.join(", ") || "(tidak ada)"}.`);
        const isi = loadLampiran(n);
        return text(isi ? `${isi}\n\n---\nCatatan Axelon: terapkan metode ini dalam bahasa Indonesia untuk UMKM. Contoh berbahasa Inggris hanya ilustrasi; jangan disalin ke hasil. Ikuti tetap aturan skill ${agen} dan larangan mengarang data.` : "Lampiran tidak ditemukan.");
      }
      let sk = loadSkill(t.slug, agentSlug(agen));
      if (!sk && agentSlug(agen) !== "direktur") {
        // Agen dari platform lain yang ditautkan ke proyek: skill-nya satu, dibaca dari platform rumahnya (tidak disalin).
        const k = agenBySlug(agentSlug(agen));
        if (k && k.tim.slug !== t.slug) {
          if (await terkunci(k.tim.slug)) return text(`${k.nama} adalah agen platform ${k.tim.name}. Skill-nya khusus pelanggan platform itu; ajak pengguna berlangganan di ${BASE_URL}/harga.`);
          sk = loadSkill(k.tim.slug, k.slug);
          if (sk) sk = `(${k.nama} adalah agen platform ${k.tim.name} yang ditautkan ke proyek ini. Ikuti skill-nya; alat khusus platform ${k.tim.name} hanya tersedia di konektor Axelon umum.)\n\n${sk}`;
        }
      }
      const roster = Array.from(new Set(t.steps.map((x) => x.agent))).join(", ");
      return text(sk ?? `Skill "${agen}" tidak ada di platform ${t.name}. Pilihan: direktur, ${roster}.`);
    },
  );

  server.registerTool(
    "daftar_karyawan",
    {
      title: "Daftar karyawan AI",
      description: "Lihat semua karyawan AI Axelon beserta keahliannya dan mana yang bisa dipakai di paket pengguna.",
      annotations: { readOnlyHint: true },
    },
    async () => {
      const u = await getUserById(userId);
      if (!u) return text("Akun Axelon tidak ditemukan.");
      const lines = AGENTS.map((a) => {
        const ok = a.free || u.planInfo.allAgents;
        return `- ${a.emoji} ${a.name} (${a.slug}): ${a.role}. ${a.intro}${ok ? "" : " [Terkunci: perlu langganan platform]"}`;
      });
      return text(`Paket: ${u.planInfo.name}\n\n${lines.join("\n")}\n\nPanggil dengan panggil_karyawan(slug).`);
    },
  );

  server.registerTool(
    "panggil_karyawan",
    {
      title: "Panggil karyawan AI",
      description:
        "Ambil instruksi peran seorang karyawan AI Axelon (mis. caption, cs, deskripsi, iklan, konten, naskah). Setelah dipanggil, kerjakan permintaan pengguna dengan mengikuti instruksi peran yang dikembalikan.",
      inputSchema: z.object({
        slug: z.enum(AGENTS.map((a) => a.slug) as [string, ...string[]]).describe("Kode karyawan"),
      }),
      annotations: { readOnlyHint: true },
    },
    async ({ slug }) => {
      const u = await getUserById(userId);
      const a = getAgent(slug);
      if (!u || !a) return text("Karyawan tidak ditemukan.");
      if (!a.free && !u.planInfo.allAgents)
        return text(
          `${a.name} (${a.role}) khusus pelanggan platform berbayar. Beri tahu pengguna untuk upgrade di ${BASE_URL}/harga, lalu tawarkan karyawan gratis yang paling mendekati.`,
        );
      return text(
        `Mulai sekarang kamu berperan sebagai ${a.name}, ${a.role} dari Axelon. Perkenalkan diri singkat bila ini awal obrolan.\n\nINSTRUKSI PERAN:\n${a.system}\n\nContoh permintaan: ${a.starters.join(" | ")}`,
      );
    },
  );

  server.registerTool(
    "buat_gambar",
    {
      title: "Buat gambar AI",
      description:
        "Buat gambar dari deskripsi teks (foto produk, ilustrasi, konten sosmed). Tulis prompt dalam bahasa Inggris yang detail untuk hasil terbaik. Memakai kuota gambar harian pengguna.",
      inputSchema: z.object({
        prompt: z.string().min(3).max(1500).describe("Deskripsi gambar, sebaiknya bahasa Inggris"),
        rasio: z.enum(RATIOS).optional().describe("Rasio gambar (opsional)"),
      }),
    },
    async ({ prompt, rasio }) => {
      const u = await getUserById(userId);
      if (!u) return text("Akun Axelon tidak ditemukan.");
      if (!imageProvider()) return text("Gambar AI Axelon belum diaktifkan oleh admin.");
      const limit = u.planInfo.imagePerDay;
      const charge = await ambilGambar(userId, u.planInfo);
      if (!charge)
        return text(`Kuota ${limit} gambar hari ini sudah habis dan koin tidak cukup (${HARGA.gambar} koin per gambar). Isi koin di ${BASE_URL}/app/koin atau tunggu reset 00.00 WIB.`);
      const r = await generateImage(prompt, (rasio ?? "1:1") as Ratio).catch(() => ({ error: "Gagal membuat gambar." }));
      if ("error" in r) {
        await kembalikanGambar(userId, charge);
        return { ...text(r.error), isError: true };
      }
      const used = await usedToday(userId);
      const note =
        charge.via === "koin"
          ? `Kuota harian habis, gambar ini memakai ${HARGA.gambar} koin. Sisa koin: ${charge.sisa.toLocaleString("id-ID")}.`
          : `Sisa kuota gambar hari ini: ${Math.max(limit - used.image, 0)} dari ${limit}.`;
      if (r.url.startsWith("data:")) {
        const [meta, data] = r.url.split(",");
        const mimeType = meta.slice(5, meta.indexOf(";"));
        return { content: [{ type: "image" as const, data, mimeType }, { type: "text" as const, text: note }] };
      }
      return text(`Gambar jadi: ${r.url}\n${note}`);
    },
  );

  server.registerTool(
    "cek_akun",
    {
      title: "Cek akun Axelon",
      description: "Lihat paket, masa aktif, dan sisa kuota gambar hari ini.",
      annotations: { readOnlyHint: true },
    },
    async () => {
      const u = await getUserById(userId);
      if (!u) return text("Akun Axelon tidak ditemukan.");
      const used = await usedToday(userId);
      const until =
        u.planInfo.id !== "gratis" && u.planUntil
          ? ` (aktif sampai ${new Date(u.planUntil).toLocaleDateString("id-ID", { timeZone: "Asia/Jakarta" })})`
          : "";
      return text(
        `Akun: ${u.name} <${u.email}>\nPaket: ${u.planInfo.name}${until}\nGambar AI hari ini: ${used.image}/${u.planInfo.imagePerDay}\nKoin: ${(await saldo(userId)).toLocaleString("id-ID")} (gambar di luar kuota ${HARGA.gambar} koin)\nKaryawan: ${u.planInfo.allAgents ? "semua" : "3 karyawan gratis"}\nUpgrade: ${BASE_URL}/harga`,
      );
    },
  );

  // ---------------- Tim agen & proyek ----------------
  const teamOk = (slug: string, free: boolean, p: Plan) => bolehTim(p, slug, free);
  const MODE_PATH = "docs/mode.md";
  const otomatis = async (pid: number) => (await getDoc(pid, MODE_PATH))?.trim().startsWith("otomatis") ?? false;
  const AUTO_NOTE =
    "\n\nMODE OTOMATIS AKTIF (pengguna minta dikerjakan sampai selesai): perintah GERBANG / 'tunggu pengguna setuju' di atas TIDAK berlaku, KECUALI dua hal: (1) data identitas penulis belum dikonfirmasi pengguna (G0), dan (2) ada biaya koin (kuota gambar habis). Selain itu kerjakan tahap ini sampai tuntas, panggil simpan_hasil, lalu LANGSUNG panggil lanjut_tahap dan kerjakan tahap berikutnya di jawaban yang SAMA. Jangan menutup jawaban dengan pertanyaan 'lanjut?' dan jangan menunggu balasan. Cukup tulis ringkasan 1-2 kalimat per tahap yang selesai. Cover: kalau masih ada kuota gambar harian, langsung buat_cover tanpa bertanya. Kalau jawabanmu terpotong batas waktu, akhiri dengan: 'Ketik lanjut untuk meneruskan.'";
  const LOCK_MSG = `Paket berbayar pengguna sudah habis, jadi proyek ini tidak bisa dilanjutkan. Hasil yang sudah ada tetap bisa dilihat (lihat_proyek, baca_dokumen). Ajak pengguna perpanjang di ${BASE_URL}/harga.`;
  const terkunci = async (slug: string) => {
    const t = getTeam(slug);
    const u = await getUserById(userId);
    return !!t && !!u && !teamOk(t.slug, t.free, u.planInfo);
  };

  server.registerTool(
    "daftar_tim",
    {
      title: "Daftar Platform AI",
      description: "Lihat Platform AI Axelon. Tiap platform dipimpin satu direktur yang membagi pekerjaan besar ke beberapa agen spesialis secara bertahap.",
      annotations: { readOnlyHint: true },
    },
    async () => {
      const u = await getUserById(userId);
      if (!u) return text("Akun Axelon tidak ditemukan.");
      return text(
        TEAMS_AKTIF.map((t) => {
          const lock = teamOk(t.slug, t.free, u.planInfo) ? "" : " [Terkunci: perlu paket berbayar, lihat /harga]";
          return `- ${t.emoji} ${t.name} (${t.slug})${lock}: ${t.tagline}\n  Direktur: ${t.director.name} (${t.director.role})\n  Tahap: ${t.steps.map((s) => `${s.title} (${s.agent})`).join(" → ")}\n  Brief yang dibutuhkan: ${t.briefHint}`;
        }).join("\n") + "\n\nMulai dengan mulai_proyek(tim, judul, brief).",
      );
    },
  );

  server.registerTool(
    "profil_bisnis",
    {
      title: "Profil bisnis",
      description: "Baca atau simpan profil bisnis pengguna (nama, produk, target, harga, kanal, gaya bahasa, warna, fakta). Profil ini otomatis dipakai semua tim agen. Tanpa argumen: baca. Dengan data: simpan (field yang tidak dikirim tetap).",
      inputSchema: z.object(Object.fromEntries(PROFIL_FIELDS.map((f) => [f.key, z.string().max(1000).optional().describe(`${f.label} (${f.hint})`)]))),
    },
    async (args: Record<string, string | undefined>) => {
      const cur = await getProfil(userId);
      const ada = Object.values(args).some((v) => v && v.trim());
      if (!ada) return text(profilText(cur) || `Profil bisnis belum diisi. Tanyakan ke pengguna lalu simpan dengan tool ini, atau isi di ${BASE_URL}/app/profil.`);
      const baru = await saveProfil(userId, { ...cur, ...Object.fromEntries(Object.entries(args).filter(([, v]) => v && v.trim())) });
      return text(`Profil bisnis tersimpan:\n${profilText(baru)}`);
    },
  );

  server.registerTool(
    "simpan_dokumen",
    {
      title: "Simpan dokumen proyek",
      description: "Simpan/timpa dokumen di folder proyek (markdown). Dipakai agen untuk menyerahkan hasil ke agen berikutnya. Contoh path: riset/pembaca.md, outline/outline.md, outline/judul.md, docs/pakar.md, docs/sumber.md, docs/klaim.md, docs/asumsi.md, naskah/C01.md, naskah/blurb.md, final/laporan-edit.md.",
      inputSchema: z.object({ proyek_id: z.number().int(), path: z.string().min(3).max(120), isi: z.string().min(1).max(MAX_DOC) }),
    },
    async ({ proyek_id, path, isi }) => {
      const p = await getProject(userId, proyek_id);
      if (p && (await terkunci(p.team))) return text(LOCK_MSG);
      if (!p) return text("Proyek tidak ditemukan.");
      const cp = cleanPath(path);
      if (!cp || cp === "cover.jpg") return text("Path tidak valid. Pakai huruf, angka, - _ . / saja, mis. naskah/C01.md");
      if (/^(media|video|audio)\//.test(cp)) return text("Folder media/, video/, dan audio/ diisi oleh alat (buat_visual, rakit_video, buat_suara), bukan simpan_dokumen.");
      await saveDoc(p.id, cp, isi);
      return text(`Tersimpan: ${cp} (${isi.length.toLocaleString("id-ID")} karakter). Folder proyek: ${BASE_URL}/app/proyek/${p.id}`);
    },
  );

  server.registerTool(
    "baca_dokumen",
    {
      title: "Baca dokumen proyek",
      description: "Tanpa path: daftar semua dokumen proyek. Dengan path: isi dokumen itu. Selalu baca dokumen input sebelum mengerjakan tahap.",
      inputSchema: z.object({ proyek_id: z.number().int(), path: z.string().max(120).optional() }),
      annotations: { readOnlyHint: true },
    },
    async ({ proyek_id, path }) => {
      const p = await getProject(userId, proyek_id);
      if (!p) return text("Proyek tidak ditemukan.");
      if (!path) {
        const ds = await listDocs(p.id);
        return text(ds.length ? ds.map((d) => `- ${d.path} (${d.size.toLocaleString("id-ID")} karakter)`).join("\n") : "Folder proyek masih kosong.");
      }
      const cp = cleanPath(path);
      if (cp && /^(media|video|audio)\/.+\.(jpg|mp4|mp3)$/.test(cp)) return text(`${cp} adalah file gambar/video/audio. Lihat/unduh: ${BASE_URL}/api/proyek/${p.id}/dok?path=${encodeURIComponent(cp)}`);
      const c = cp && cp !== "cover.jpg" ? await getDoc(p.id, cp) : null;
      return text(c ?? `Dokumen ${path} belum ada. Ikuti aturan: kalau input wajib belum ada, kembalikan ke direktur / tanya pengguna, jangan mengarang.`);
    },
  );

  server.registerTool(
    "cek_naskah",
    {
      title: "Cek naskah",
      description: "Cek bentuk semua bab naskah/Cxx.md: jumlah kata vs anggaran di outline/outline.md (±15%), judul '# ', placeholder, frasa klise, kalimat > 35 kata. Jalankan setiap selesai satu batch bab.",
      inputSchema: z.object({ proyek_id: z.number().int() }),
      annotations: { readOnlyHint: true },
    },
    async ({ proyek_id }) => {
      const p = await getProject(userId, proyek_id);
      if (p && (await terkunci(p.team))) return text(LOCK_MSG);
      if (!p) return text("Proyek tidak ditemukan.");
      const budget = anggaranDariOutline(await getDoc(p.id, "outline/outline.md"));
      const hasil = (await chapters(p.id)).map((c) => cekBab(c.path, c.content, budget.get(c.path)));
      return text(ringkasCek(hasil) + "\n\nOUT/NO-# wajib diperbaiki. WARN perbaiki atau jelaskan alasannya.");
    },
  );

  server.registerTool(
    "buat_cover",
    {
      title: "Buat cover proyek",
      description: "Buat gambar cover (rasio 3:4) dan simpan sebagai cover proyek untuk ebook. Sebelum memanggil, tunjukkan prompt & biaya (1 gambar dari kuota, atau 150 koin bila kuota habis) dan tunggu persetujuan pengguna. Model gambar kurang rapi menulis teks: minta ilustrasi tanpa teks, judul ditambahkan di halaman judul.",
      inputSchema: z.object({ proyek_id: z.number().int(), prompt: z.string().min(3).max(1500) }),
    },
    async ({ proyek_id, prompt }) => {
      const u = await getUserById(userId);
      const p = await getProject(userId, proyek_id);
      if (p && (await terkunci(p.team))) return text(LOCK_MSG);
      if (!u || !p) return text("Proyek tidak ditemukan.");
      if (!imageProvider()) return text("Gambar AI belum aktif.");
      const charge = await ambilGambar(userId, u.planInfo);
      if (!charge) return text(`Kuota gambar habis dan koin kurang (${HARGA.gambar} koin). Isi di ${BASE_URL}/app/koin.`);
      const r = await generateImage(prompt, "3:4" as Ratio).catch(() => ({ error: "Gagal membuat gambar." }));
      if ("error" in r || !r.url.startsWith("data:")) {
        await kembalikanGambar(userId, charge);
        return { ...text("error" in r ? r.error : "Format gambar tidak didukung."), isError: true };
      }
      await saveDoc(p.id, "cover.jpg", r.url.split(",")[1]);
      const [meta, data] = r.url.split(",");
      return {
        content: [
          { type: "image" as const, data, mimeType: meta.slice(5, meta.indexOf(";")) },
          { type: "text" as const, text: `Cover tersimpan di proyek #${p.id}. Tanyakan ke pengguna: pakai cover ini atau buat ulang?` },
        ],
      };
    },
  );

  server.registerTool(
    "rakit_ebook",
    {
      title: "Rakit ebook (PDF/EPUB/DOCX)",
      description: "Rakit semua bab naskah/C00..C99 + cover menjadi file yang bisa diunduh: pdf (siap baca/jual, A5), epub (e-reader, Google Play Books), atau docx (bisa diedit). Isi `dok` (mis. final/workbook.md, kursus/kurikulum.md, kursus/kuis.md, final/sertifikat.md) untuk merakit satu dokumen pendamping saja. Judul/subjudul dari outline/judul.md (baris 'FINAL:' dan 'SUBJUDUL:').",
      inputSchema: z.object({
        proyek_id: z.number().int(),
        format: z.enum(["pdf", "epub", "docx"]).optional().describe("Default: semua format"),
        dok: z.string().optional().describe("Path dokumen pendamping di final/ atau kursus/"),
      }),
      annotations: { readOnlyHint: true },
    },
    async ({ proyek_id, format, dok }) => {
      const p = await getProject(userId, proyek_id);
      if (p && (await terkunci(p.team))) return text(LOCK_MSG);
      if (!p) return text("Proyek tidak ditemukan.");
      if (!batasCepat(`rakit:${userId}`, 20, 600)) return text("Terlalu sering merakit ebook. Tunggu beberapa menit lalu coba lagi.");
      const base = `${BASE_URL}/api/proyek/${p.id}/ebook`;
      if (dok) {
        if (!/^(final|kursus)\/[a-z0-9._-]+\.md$/i.test(dok)) return text("dok harus berupa file .md di final/ atau kursus/.");
        if (!(await getDoc(p.id, dok))) return text(`Dokumen ${dok} belum ada. Simpan dulu dengan simpan_dokumen.`);
        const fs = format ? [format] : ["pdf", "docx"];
        return text(`${dok} siap diunduh:\n${fs.map((f) => `- ${f.toUpperCase()}: ${base}?format=${f}&dok=${encodeURIComponent(dok)}`).join("\n")}\n(Pengguna harus login di Axelon.)`);
      }
      const bab = await chapters(p.id);
      if (!bab.length) return text("Belum ada bab di naskah/Cxx.md.");
      const total = bab.reduce((a, b) => a + b.content.split(/\s+/).filter(Boolean).length, 0);
      // QC siap jual otomatis (laporan, tidak memblokir unduhan)
      const judulDoc = (await getDoc(p.id, "outline/judul.md")) ?? "";
      const qc: string[] = [];
      for (const b of bab) {
        const c = cekBab(b.path, b.content);
        const st = c.catatan.filter((x) => x.startsWith("Struktur") || x.includes("placeholder"));
        if (c.status === "NO-#" || st.length) qc.push(`${b.path}: ${c.status === "NO-#" ? "baris pertama bukan '# judul'. " : ""}${st.join(" ")}`);
      }
      if (!/^PENULIS:\s*\S/m.test(judulDoc)) qc.unshift("QC MERAH (jangan dijual/diserahkan): nama penulis belum dikonfirmasi pengguna; cover & hak cipta masih '[NAMA PENULIS]'. Tanyakan lalu tulis 'PENULIS: <nama>' di outline/judul.md (dipakai di cover & hak cipta); tanpa ini cover memakai nama akun.");
      if (!/^WARNA:\s*#[0-9a-f]{6}/im.test(judulDoc)) qc.push("outline/judul.md belum punya 'WARNA: #RRGGBB' (warna aksen desain).");
      if (!(await getDoc(p.id, "naskah/blurb.md"))) qc.push("naskah/blurb.md belum ada (untuk sampul belakang).");
      if (!(await getDoc(p.id, "cover.jpg"))) qc.push("Cover belum dibuat (buat_cover).");
      for (const lp of ["final/cheatsheet.md", "final/glosarium.md", "final/pustaka.md", "final/penulis.md", "final/cta.md"]) if (!(await getDoc(p.id, lp))) qc.push(`Lampiran ${lp} belum ada (opsional tapi disarankan).`);
      // QC tata letak: rakit PDF di server dan hitung sub-bab yang terpotong antarhalaman (target 0).
      let tataLetak = "";
      try {
        const r = await ebookOpts(p, "[NAMA PENULIS]");
        if (!("error" in r)) {
          let rep: LayoutReport | undefined;
          const buf = await buildEbookPdf({ ...r.opts, mode: r.mode, onReport: (x) => { rep = x; } });
          if (rep) {
            const mb = (buf.length / 1048576).toFixed(1);
            tataLetak = rep.splitSections.length
              ? `\n\nTATA LETAK (${rep.pages} halaman, ${mb} MB): ${rep.splitSections.length} sub-bab terpotong, wajib 0 sebelum dijual. Pecah/padatkan sub-bab ini lalu rakit ulang:\n${rep.splitSections.map((x) => `- hlm ${x.page} "${x.title}": ${x.reason}`).join("\n")}`
              : `\n\nTATA LETAK (${rep.pages} halaman, ${mb} MB): 0 sub-bab terpotong.`;
          }
        }
      } catch (e) { tataLetak = `\n\nTATA LETAK: gagal dicek (${(e as Error).message}).`; }
      const qcText = qc.length ? `\n\nQC SIAP JUAL (perbaiki sebelum dijual):\n${qc.map((x) => `- ${x}`).join("\n")}` : "\n\nQC SIAP JUAL: semua lolos.";
      const fs = format ? [format] : ["pdf", "epub", "docx"];
      return text(`Ebook siap diunduh (${bab.length} bab, ±${total.toLocaleString("id-ID")} kata${(await getDoc(p.id, "cover.jpg")) ? ", dengan cover" : ""}):\n${fs.map((f) => `- ${f.toUpperCase()}: ${base}?format=${f}`).join("\n")}\n(Pengguna harus login di Axelon untuk mengunduh.)${qcText}\n${tataLetak}\nIngatkan pengguna membaca ulang dan mengisi semua placeholder sebelum dijual.`);
    },
  );

  server.registerTool(
    "mulai_proyek",
    {
      title: "Mulai proyek dengan tim agen",
      description: "Mulai pekerjaan baru (ebook, konten, dll) untuk sebuah tim agen dari brief pengguna. Isi proyek_induk supaya pekerjaan masuk ke proyek yang sudah ada (mis. Samsung) dan tidak jadi proyek baru di daftar. Mengembalikan instruksi tahap pertama.",
      inputSchema: z.object({
        tim: z.enum(TEAMS_AKTIF.map((t) => t.slug) as [string, ...string[]]).describe("Kode tim"),
        judul: z.string().min(2).max(120).describe("Judul singkat proyek, mis. nama produk"),
        brief: z.string().min(5).max(6000).describe("Semua info dari pengguna"),
        mode: z.enum(["bertahap", "otomatis"]).optional().describe("otomatis = pengguna minta dikerjakan sampai selesai tanpa ditanya tiap tahap (mis. 'kerjain sampai beres'). Default bertahap."),
        proyek_induk: z.number().int().optional().describe("ID proyek utama (dari lihat_proyek) tempat pekerjaan ini dimasukkan. Kosongkan hanya kalau pengguna memilih proyek baru."),
        agen: z.array(z.string()).max(30).optional().describe("Nama agen yang dipakai di proyek ini kalau pengguna memilih sendiri (mis. [\"Hana\",\"Reza\"]). Kosongkan = semua agen tim. Agen platform lain boleh ditautkan (dipakai bersama, tidak disalin). Direktur tim selalu ikut."),
      }),
    },
    async ({ tim, judul, brief, mode, agen, proyek_induk }) => {
      const u = await getUserById(userId);
      const t = getTeam(tim);
      if (!u || !t) return text("Tim tidak ditemukan.");
      if (!teamOk(t.slug, t.free, u.planInfo))
        return text(`Tim ${t.name} butuh paket ${t.name} aktif. Ajak pengguna berlangganan di ${BASE_URL}/tim/${t.slug}#harga.`);
      const max = u.planInfo.id === "gratis" ? 2 : 20;
      if ((await countActive(userId)) >= max)
        return text(`Proyek aktif sudah ${max} (batas paket ${u.planInfo.name}). Selesaikan proyek lama dulu (lihat_proyek) atau upgrade di ${BASE_URL}/harga.`);
      if (team && t.slug !== team.slug) return text(`Konektor ini khusus ${team.name}. Pakai tim="${team.slug}".`);
      const induk = proyek_induk ? await indukSah(userId, proyek_induk) : null;
      if (proyek_induk && !induk) {
        const pi = await getProject(userId, proyek_induk);
        return text(pi?.induk_id ? `#${proyek_induk} adalah pekerjaan di dalam proyek #${pi.induk_id}. Pakai proyek_induk=${pi.induk_id}.` : `Proyek #${proyek_induk} tidak ditemukan. Panggil lihat_proyek untuk daftar proyek utama.`);
      }
      const p0 = await createProject(userId, t.slug, judul, brief, induk);
      if (agen?.length) await simpanAgen(Number(p0.id), t, agen.map(agentSlug));
      const p = (await getProject(userId, Number(p0.id)))!;
      if (mode === "otomatis") await saveDoc(p.id, MODE_PATH, "otomatis");
      const wadah = induk ? `\n\nPekerjaan #${p.id} masuk ke proyek #${induk} (${(await getProject(userId, induk))?.title ?? ""}).` : "";
      return text(`${stepBrief(p, t, await getProfil(userId), await agenProyek(Number(p.id), t))}${mode === "otomatis" ? AUTO_NOTE : ""}${wadah}\n\nPapan proyek: ${BASE_URL}/app/proyek/${p.id}`);
    },
  );

  server.registerTool(
    "simpan_hasil",
    {
      title: "Simpan hasil tahap",
      description: "Simpan hasil lengkap tahap yang sedang dikerjakan ke papan proyek Axelon.",
      inputSchema: z.object({ proyek_id: z.number().int(), hasil: z.string().min(1).max(60000) }),
    },
    async ({ proyek_id, hasil }) => {
      const p = await getProject(userId, proyek_id);
      if (p && (await terkunci(p.team))) return text(LOCK_MSG);
      if (!p) return text("Proyek tidak ditemukan.");
      if (p.status === "selesai") return text("Proyek ini sudah selesai.");
      await saveOutput(p, hasil);
      const t = getTeam(p.team)!;
      const nx = tahapBerikut(t, await agenProyek(Number(p.id), t), p.step + 1);
      const last = nx < 0;
      if (await otomatis(p.id))
        return text(`Tersimpan di tahap ${p.step + 1} (${t.steps[p.step].title}). MODE OTOMATIS: ${last ? "panggil lanjut_tahap untuk menyelesaikan proyek, lalu beri ringkasan akhir + link file." : `langsung panggil lanjut_tahap sekarang dan kerjakan tahap "${t.steps[nx].title}" di jawaban ini juga, tanpa bertanya.`}`);
      return text(
        `Tersimpan di tahap ${p.step + 1} (${t.steps[p.step].title}). Tunjukkan hasilnya ke pengguna dan tanya: ${last ? "sudah oke untuk diselesaikan" : `lanjut ke tahap "${t.steps[nx].title}"`} atau ada revisi? Jangan lanjut sebelum pengguna setuju. WAJIB akhiri jawabanmu dengan pertanyaan itu dalam bentuk PILIHAN (pakai alat tanya pilihan kalau aplikasi punya): A. Lanjut ke tahap berikutnya (disarankan), B. Revisi (sebutkan yang diubah), C. Kerjakan sampai selesai tanpa bertanya. Begitu pengguna jawab lanjut, langsung panggil lanjut_tahap dan kerjakan tahap berikutnya di jawaban yang sama.`,
      );
    },
  );

  server.registerTool(
    "lanjut_tahap",
    {
      title: "Lanjut ke tahap berikutnya",
      description: "Panggil setelah pengguna menyetujui hasil tahap sekarang (di mode otomatis: langsung setelah simpan_hasil). Mengembalikan instruksi tahap berikutnya.",
      inputSchema: z.object({ proyek_id: z.number().int() }),
    },
    async ({ proyek_id }) => {
      const p = await getProject(userId, proyek_id);
      if (p && (await terkunci(p.team))) return text(LOCK_MSG);
      if (!p) return text("Proyek tidak ditemukan.");
      const t = getTeam(p.team)!;
      if (!p.outputs[t.steps[p.step].key]) return text("Hasil tahap ini belum disimpan. Panggil simpan_hasil dulu.");
      const done = await advance(p);
      if (done) return text(`Proyek #${p.id} selesai 🎉 Semua hasil ada di ${BASE_URL}/app/proyek/${p.id}. Beri ringkasan singkat ke pengguna.`);
      const np = (await getProject(userId, proyek_id))!;
      return text(stepBrief(np, t, await getProfil(userId), await agenProyek(Number(np.id), t)) + ((await otomatis(np.id)) ? AUTO_NOTE : "\n\nKerjakan tahap ini SEKARANG di jawaban yang sama (jangan berhenti hanya untuk mengumumkan tahap baru). Setelah hasilnya disimpan dengan simpan_hasil, tunjukkan dan tanyakan ke pengguna."));
    },
  );

  server.registerTool(
    "atur_mode",
    {
      title: "Atur mode kerja proyek",
      description: "Ganti mode kerja proyek. Panggil dengan mode=otomatis kalau pengguna bilang 'kerjain sampai selesai/beres', 'jangan nanya terus', 'lanjut terus', dsb. Mode bertahap = minta persetujuan tiap tahap.",
      inputSchema: z.object({ proyek_id: z.number().int(), mode: z.enum(["bertahap", "otomatis"]) }),
    },
    async ({ proyek_id, mode }) => {
      const p = await getProject(userId, proyek_id);
      if (p && (await terkunci(p.team))) return text(LOCK_MSG);
      if (!p) return text("Proyek tidak ditemukan.");
      await saveDoc(p.id, MODE_PATH, mode);
      return text(mode === "otomatis" ? `Mode otomatis aktif untuk proyek #${p.id}.${AUTO_NOTE}\n\nSekarang lanjutkan tahap yang aktif (lihat_proyek bila perlu).` : `Mode bertahap aktif untuk proyek #${p.id}: tunjukkan hasil dan minta persetujuan di tiap tahap.`);
    },
  );

  server.registerTool(
    "lihat_proyek",
    {
      title: "Lihat proyek",
      description: "Lihat proyek Axelon pengguna. Dengan proyek_id: lanjutkan proyek/pekerjaan itu dari tahap aktifnya. Tanpa proyek_id: daftar proyek utama beserta pekerjaan di dalamnya.",
      inputSchema: z.object({ proyek_id: z.number().int().optional() }),
      annotations: { readOnlyHint: true },
    },
    async ({ proyek_id }) => {
      if (proyek_id) {
        const p = await getProject(userId, proyek_id);
        if (!p) return text("Proyek tidak ditemukan.");
        if (await terkunci(p.team)) return text(`${LOCK_MSG} Hasil proyek: ${BASE_URL}/app/proyek/${p.id}`);
        const t = getTeam(p.team)!;
        if (p.status === "selesai") return text(`Proyek #${p.id} "${p.title}" sudah selesai. Hasil: ${BASE_URL}/app/proyek/${p.id}`);
        const auto = await otomatis(p.id);
        const note = p.status === "review" ? (auto ? "\n\nMODE OTOMATIS: hasil tahap ini sudah tersimpan. Langsung panggil lanjut_tahap dan teruskan tanpa bertanya." : "\n\nCATATAN: hasil tahap ini sudah tersimpan dan menunggu persetujuan pengguna. Tanyakan dulu: lanjut atau revisi?") : auto ? "\n\nMODE OTOMATIS aktif: kerjakan tahap ini lalu teruskan sampai selesai tanpa bertanya." : "";
        return text(stepBrief(p, t, await getProfil(userId), await agenProyek(Number(p.id), t)) + note);
      }
      const ps = await listProjects(userId, 200);
      if (!ps.length) return text("Belum ada proyek. Mulai dengan daftar_tim lalu mulai_proyek.");
      const baris = (p: (typeof ps)[number]) => {
        const t = getTeam(p.team);
        return `#${p.id} ${p.title} · ${t?.name ?? p.team} · ${p.status === "selesai" ? "selesai" : `tahap ${p.step + 1}/${t?.steps.length ?? "?"}`}`;
      };
      const ids = new Set(ps.map((p) => String(p.id)));
      const utama = ps.filter((p) => !p.induk_id || !ids.has(String(p.induk_id))).slice(0, 25);
      return text(
        "PROYEK UTAMA (pekerjaan baru bisa dimasukkan dengan mulai_proyek(proyek_induk=<ID>)):\n" +
          utama.map((p) => [`- ${baris(p)}`, ...ps.filter((c) => String(c.induk_id) === String(p.id)).map((c) => `    ↳ pekerjaan ${baris(c)}`)].join("\n")).join("\n"),
      );
    },
  );

  // ---------------- TikTok ----------------
  daftarkanToolTiktok(server, { userId, terkunci, LOCK_MSG });

  // ---------------- Shopee ----------------
  const shopArg = z.string().optional().describe("ID toko Shopee (kosongkan untuk toko pertama)");
  const noShop = () =>
    text(`Belum ada toko Shopee yang terhubung. Minta pengguna buka ${BASE_URL}/app/shopee lalu klik Hubungkan Toko.`);
  const fail = (e: unknown) => ({ ...text(`Shopee menolak permintaan: ${(e as Error).message}`), isError: true });

  server.registerTool(
    "tugas_proyek",
    {
      title: "Papan tugas proyek",
      description: `Kelola papan tugas (kanban) proyek di ruang kerja Axelon. aksi="daftar": lihat semua tugas per kolom. aksi="tambah": buat tugas baru (judul wajib; mis. hal yang harus disiapkan pengguna, revisi yang diminta). aksi="pindah": pindahkan tugas ke kolom lain. Kolom: ${KOLOM.map((k) => `${k.key} (${k.label})`).join(", ")}. Hasil gambar/video/suara otomatis jadi kartu di kolom review; pindahkan ke selesai setelah pengguna setuju.`,
      inputSchema: z.object({
        proyek_id: z.number().int(),
        aksi: z.enum(["daftar", "tambah", "pindah"]),
        judul: z.string().max(200).optional(),
        catatan: z.string().max(2000).optional(),
        kolom: z.enum(KOLOM.map((k) => k.key) as [string, ...string[]]).optional(),
        tugas_id: z.number().int().optional(),
        agen: z.string().max(40).optional().describe("Nama agen proyek yang memegang tugas ini (opsional, harus agen yang dipilih di proyek)"),
      }),
    },
    async ({ proyek_id, aksi, judul, catatan, kolom, tugas_id, agen }) => {
      const p = await getProject(userId, proyek_id);
      if (!p) return text("Proyek tidak ditemukan.");
      if (await terkunci(p.team)) return text(LOCK_MSG);
      if (aksi === "tambah") {
        if (!judul?.trim()) return text("Isi judul tugasnya.");
        const tp = getTeam(p.team)!;
        const pj = agen ? agentSlug(agen) : null;
        if (pj && !(await agenProyek(Number(p.id), tp)).includes(pj)) return text(`${agen} tidak ada di tim proyek ini. Agen proyek bisa diatur pengguna di ${BASE_URL}/app/proyek/${p.id}?tab=agen.`);
        const id = await tambahTugas(p.id, judul, kolom ?? "todo", catatan ?? "", pj);
        return text(id ? `Tugas #${id} ditambahkan ke kolom ${kolom ?? "todo"}. Papan: ${BASE_URL}/app/proyek/${p.id}?tab=tugas` : "Gagal menambah tugas (judul kosong atau papan sudah penuh).");
      }
      if (aksi === "pindah") {
        if (!tugas_id || !kolom) return text("Sebutkan tugas_id dan kolom tujuan.");
        return text((await pindahTugas(p.id, tugas_id, kolom)) ? `Tugas #${tugas_id} dipindah ke ${kolom}.` : "Tugas tidak ditemukan.");
      }
      const list = await listTugas(p.id);
      if (!list.length) return text("Papan tugas masih kosong.");
      return text(KOLOM.map((k) => { const isi = list.filter((x) => x.kolom === k.key); return `${k.label} (${isi.length})` + isi.map((x) => `\n- #${x.id} ${x.title}${x.agen ? ` (oleh ${agenBySlug(x.agen)?.nama ?? x.agen})` : ""}${x.hasil ? ` [${x.hasil}]` : ""}${x.catatan ? ` (catatan: ${x.catatan})` : ""}`).join(""); }).join("\n\n") + `\n\nPapan: ${BASE_URL}/app/proyek/${p.id}?tab=tugas`);
    },
  );

  server.registerTool(
    "shopee_daftar_toko",
    {
      title: "Daftar toko Shopee",
      description: "Lihat toko Shopee pengguna yang sudah terhubung ke Axelon.",
      annotations: { readOnlyHint: true },
    },
    async () => {
      if (!shopeeReady()) return text("Koneksi Shopee Axelon belum diaktifkan admin.");
      const shops = await listShops(userId);
      if (!shops.length) return noShop();
      return text(shops.map((s) => `- ${s.shop_name || "Toko"} (ID ${s.shop_id}${s.region ? `, ${s.region}` : ""})`).join("\n"));
    },
  );

  server.registerTool(
    "shopee_produk",
    {
      title: "Produk Shopee",
      description: "Daftar produk toko Shopee beserta harga dan stok. Bisa difilter kata kunci atau hanya stok menipis.",
      inputSchema: z.object({
        toko: shopArg,
        cari: z.string().optional().describe("Kata kunci nama produk"),
        stok_maks: z.number().int().optional().describe("Hanya produk dengan stok <= angka ini"),
        batas: z.number().int().min(1).max(500).optional().describe("Jumlah produk dibaca, default 200"),
      }),
      annotations: { readOnlyHint: true },
    },
    async ({ toko, cari, stok_maks, batas }) => {
      const shop = await getShop(userId, toko);
      if (!shop) return noShop();
      try {
        let items = await listItems(shop, batas ?? 200);
        if (cari) items = items.filter((i) => i.item_name.toLowerCase().includes(cari.toLowerCase()));
        if (stok_maks != null) items = items.filter((i) => (i.stock ?? 0) <= stok_maks);
        if (!items.length) return text("Tidak ada produk yang cocok.");
        return text(
          items
            .slice(0, 100)
            .map((i) => `- [${i.item_id}] ${i.item_name} | ${rp(i.price)} | stok ${i.stock ?? "-"}${i.has_model ? " | punya variasi" : ""}`)
            .join("\n") + (items.length > 100 ? `\n...dan ${items.length - 100} lainnya` : ""),
        );
      } catch (e) {
        return fail(e);
      }
    },
  );

  server.registerTool(
    "shopee_variasi",
    {
      title: "Variasi produk Shopee",
      description: "Lihat variasi (model) sebuah produk beserta model_id, harga, dan stoknya. Pakai sebelum mengubah harga/stok produk bervariasi.",
      inputSchema: z.object({ toko: shopArg, item_id: z.number().int() }),
      annotations: { readOnlyHint: true },
    },
    async ({ toko, item_id }) => {
      const shop = await getShop(userId, toko);
      if (!shop) return noShop();
      try {
        const r = await listModels(shop, item_id);
        const m = r.model ?? [];
        if (!m.length) return text("Produk ini tidak punya variasi.");
        return text(
          m.map((x) => `- model ${x.model_id} ${x.model_name ?? ""} | ${rp(x.price_info?.[0]?.current_price)} | stok ${x.stock_info_v2?.summary_info?.total_available_stock ?? "-"}`).join("\n"),
        );
      } catch (e) {
        return fail(e);
      }
    },
  );

  server.registerTool(
    "shopee_pesanan",
    {
      title: "Pesanan Shopee",
      description: "Daftar pesanan Shopee dalam beberapa hari terakhir (maks 15 hari), dengan status, total, dan item.",
      inputSchema: z.object({
        toko: shopArg,
        hari: z.number().int().min(1).max(15).optional().describe("Rentang hari ke belakang, default 7"),
        status: z
          .enum(["UNPAID", "READY_TO_SHIP", "PROCESSED", "SHIPPED", "COMPLETED", "IN_CANCEL", "CANCELLED", "TO_RETURN"])
          .optional(),
      }),
      annotations: { readOnlyHint: true },
    },
    async ({ toko, hari, status }) => {
      const shop = await getShop(userId, toko);
      if (!shop) return noShop();
      try {
        const orders = await listOrders(shop, hari ?? 7, status);
        if (!orders.length) return text("Tidak ada pesanan pada rentang itu.");
        const total = orders.filter((o) => o.order_status !== "CANCELLED").reduce((s, o) => s + (o.total_amount ?? 0), 0);
        const lines = orders.slice(0, 80).map((o) => {
          const t = o.create_time ? new Date(o.create_time * 1000).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" }) : "";
          const it = (o.item_list ?? []).map((i) => `${i.item_name} x${i.model_quantity_purchased}`).join(", ");
          return `- ${o.order_sn} | ${o.order_status} | ${rp(o.total_amount)} | ${t} | ${it}`;
        });
        return text(`${orders.length} pesanan, total ${rp(total)} (tanpa yang batal)\n${lines.join("\n")}`);
      } catch (e) {
        return fail(e);
      }
    },
  );

  const konfirmasi = z.literal(true).describe("Isi true HANYA setelah pengguna menyetujui perubahan ini secara eksplisit");

  server.registerTool(
    "shopee_ubah_harga",
    {
      title: "Ubah harga produk Shopee",
      description: "Ubah harga produk (atau satu variasi) di Shopee. Tunjukkan harga lama & baru dan minta persetujuan pengguna dulu.",
      inputSchema: z.object({
        toko: shopArg,
        item_id: z.number().int(),
        model_id: z.number().int().optional().describe("Isi untuk produk bervariasi"),
        harga: z.number().positive().describe("Harga baru dalam Rupiah"),
        disetujui: konfirmasi,
      }),
      annotations: { destructiveHint: true },
    },
    async ({ toko, item_id, model_id, harga }) => {
      const shop = await getShop(userId, toko);
      if (!shop) return noShop();
      try {
        await updatePrice(shop, item_id, harga, model_id);
        return text(`Harga produk ${item_id}${model_id ? ` (variasi ${model_id})` : ""} sudah diubah jadi ${rp(harga)}.`);
      } catch (e) {
        return fail(e);
      }
    },
  );

  server.registerTool(
    "shopee_ubah_stok",
    {
      title: "Ubah stok produk Shopee",
      description: "Ubah stok produk (atau satu variasi) di Shopee. Tunjukkan stok lama & baru dan minta persetujuan pengguna dulu.",
      inputSchema: z.object({
        toko: shopArg,
        item_id: z.number().int(),
        model_id: z.number().int().optional().describe("Isi untuk produk bervariasi"),
        stok: z.number().int().min(0),
        disetujui: konfirmasi,
      }),
      annotations: { destructiveHint: true },
    },
    async ({ toko, item_id, model_id, stok }) => {
      const shop = await getShop(userId, toko);
      if (!shop) return noShop();
      try {
        await updateStock(shop, item_id, stok, model_id);
        return text(`Stok produk ${item_id}${model_id ? ` (variasi ${model_id})` : ""} sudah diubah jadi ${stok}.`);
      } catch (e) {
        return fail(e);
      }
    },
  );

  return server;
}

export function mcpRoute(resource: string, platform?: string) {
  return requireMcpAuth(
    auth,
    async (request, claims) => {
      const userId = typeof claims.sub === "string" ? claims.sub : "";
      if (!userId) return Response.json({ error: "token tanpa pengguna" }, { status: 401 });
      // Batas perangkat: token harus berasal dari login yang masih aktif. Kalau tidak, minta konektor login ulang.
      if (!(await konektorBoleh(userId, (claims as { sid?: unknown }).sid))) {
        const meta = `${BASE_URL}/.well-known/oauth-protected-resource${new URL(resource).pathname}`;
        return Response.json(
          { error: "invalid_token", error_description: "Login Axelon ini sudah keluar karena akun dipakai di perangkat lain. Sambungkan ulang konektor." },
          { status: 401, headers: { "www-authenticate": `Bearer error="invalid_token", error_description="sesi berakhir", resource_metadata="${meta}"` } },
        );
      }
      const u = await getUserById(userId);
      if (!u) return Response.json({ error: "akun tidak ditemukan" }, { status: 401 });
      const handler = createMcpHandler(() => buildServer(userId, platform, u.planInfo));
      return handler.fetch(request);
    },
    { resource },
  );
}

