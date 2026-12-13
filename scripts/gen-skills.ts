import fs from "node:fs";
import { TEAMS } from "../lib/teams";
import { EBOOK_DIREKTUR } from "../lib/standar-ebook";
import { TIKTOK_DIREKTUR } from "../lib/standar-tiktok";
import { identitasText } from "../lib/standar";
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const ROOT = new URL("../skills", import.meta.url).pathname;

type Tool = { repo: string; lic: string; guna: string };
const T: Record<string, Tool> = {
  gptr: { repo: "assafelovic/gpt-researcher", lic: "Apache-2.0", guna: "riset web otomatis dengan daftar sumber" },
  storm: { repo: "stanford-oval/storm", lic: "MIT", guna: "riset topik bertahap dari banyak sudut pandang + sitasi" },
  crawl: { repo: "unclecode/crawl4ai", lic: "Apache-2.0", guna: "ambil isi halaman pesaing jadi markdown rapi" },
  markitdown: { repo: "microsoft/markitdown", lic: "MIT", guna: "ubah PDF/DOCX/XLSX/PPTX pengguna jadi markdown untuk dibaca agen" },
  comfy: { repo: "Comfy-Org/ComfyUI", lic: "GPL-3.0", guna: "generate gambar lokal/GPU sewaan dengan LoRA (mis. karakter Ebi), ControlNet, upscale" },
  rembg: { repo: "danielgatis/rembg", lic: "MIT", guna: "hapus background foto produk" },
  penpot: { repo: "penpot/penpot", lic: "MPL-2.0", guna: "desain banner/cover/logo kolaboratif (alternatif Figma gratis)" },
  excal: { repo: "excalidraw/excalidraw", lic: "MIT", guna: "sketsa storyboard, alur, dan wireframe cepat" },
  remotion: { repo: "remotion-dev/remotion", lic: "lisensi Remotion (gratis untuk individu/tim kecil)", guna: "render video dari template kode (teks, subtitle, slide produk)" },
  kdenlive: { repo: "KDE/kdenlive", lic: "GPL-3.0", guna: "editor video gratis: potong, transisi, subtitle, ekspor 9:16/16:9" },
  lossless: { repo: "mifi/lossless-cut", lic: "GPL-2.0", guna: "potong klip panjang jadi Shorts/Reels tanpa render ulang" },
  whisper: { repo: "openai/whisper", lic: "MIT", guna: "transkrip & subtitle otomatis (bahasa Indonesia didukung)" },
  manim: { repo: "ManimCommunity/manim", lic: "MIT", guna: "animasi penjelasan/infografis bergerak dari kode" },
  blender: { repo: "blender/blender", lic: "GPL", guna: "animasi 3D, render adegan & karakter" },
  opentoonz: { repo: "opentoonz/opentoonz", lic: "BSD-3", guna: "animasi 2D frame-by-frame" },
  adlib: { repo: "facebookresearch/Ad-Library-API-Script-Repository", lic: "lihat repo", guna: "tarik data iklan pesaing dari Meta Ad Library API" },
  umami: { repo: "umami-software/umami", lic: "MIT", guna: "analitik website ringan untuk ukur hasil iklan/landing page" },
  chatwoot: { repo: "chatwoot/chatwoot", lic: "MIT (edisi komunitas)", guna: "kotak masuk CS multi-kanal + balasan tersimpan" },
  n8n: { repo: "n8n-io/n8n", lic: "Sustainable Use License", guna: "otomasi alur kerja (jadwal posting, follow-up, notifikasi)" },
  grapes: { repo: "GrapesJS/grapesjs", lic: "BSD-3", guna: "editor halaman drag-and-drop untuk merapikan landing page" },
  languagetool: { repo: "languagetool-org/languagetool", lic: "LGPL-2.1", guna: "cek ejaan & tata bahasa (mendukung bahasa Indonesia)" },
  pandoc: { repo: "jgm/pandoc", lic: "GPL-2.0", guna: "konversi naskah markdown ke DOCX/EPUB/PDF" },
  docx: { repo: "dolanmiu/docx", lic: "MIT", guna: "rakit file Word dari kode (dipakai rakit_ebook Axelon)" },
  typst: { repo: "typst/typst", lic: "Apache-2.0", guna: "tata letak PDF ebook/modul yang rapi" },
  calibre: { repo: "kovidgoyal/calibre", lic: "GPL-3.0", guna: "buat & cek EPUB, konversi format ebook" },
  beancount: { repo: "beancount/beancount", lic: "GPL-2.0", guna: "pembukuan double-entry berbasis teks" },
  akaunting: { repo: "akaunting/akaunting", lic: "lihat repo (BSL)", guna: "aplikasi akuntansi UMKM gratis self-host: invoice, biaya, laporan" },
  kdpscout: { repo: "rxpelle/kdp-scout", lic: "MIT", guna: "riset kata kunci & buku pesaing di Amazon KDP + patokan harga ebook" },
  zerotrade: { repo: "Lukus6/zero-to-trade", lic: "MIT", guna: "kalkulator harga ekspor EXW→FOB→CFR→CIF dan proforma invoice (ada README bahasa Indonesia)" },
  hyperui: { repo: "markmead/hyperui", lic: "MIT", guna: "blok section Tailwind siap pakai untuk landing page" },
  feclist: { repo: "thedaviddias/Front-End-Checklist", lic: "MIT", guna: "checklist kualitas halaman sebelum rilis (SEO, aksesibilitas, performa)" },
  mpt: { repo: "harry0703/MoneyPrinterTurbo", lic: "MIT", guna: "rakit video pendek otomatis dari naskah (stok footage + suara + subtitle), bisa self-host" },
  whispercpp: { repo: "ggml-org/whisper.cpp", lic: "MIT", guna: "transkrip/subtitle Whisper yang ringan, jalan di laptop tanpa GPU" },
  whisperx: { repo: "m-bain/whisperX", lic: "BSD-2", guna: "subtitle dengan timing per kata (cocok untuk caption animasi)" },
  ytdlp: { repo: "yt-dlp/yt-dlp", lic: "Unlicense", guna: "simpan video MILIK SENDIRI dari akun pengguna untuk dianalisis ulang (jangan untuk mengunduh/unggah ulang video orang lain)" },
  ccut: { repo: "mifi/editly", lic: "MIT", guna: "rakit video dari JSON (klip, teks, transisi) di laptop, alternatif rakit_video" },
  firefly: { repo: "firefly-iii/firefly-iii", lic: "AGPL-3.0", guna: "pencatat keuangan & anggaran self-host" },
};
const M = "marketingskills/", VD = "video/", AG = "agency/";
const R = { riset: { lib: [M+"customer-research", M+"competitor-profiling"], tools: ["gptr","storm","crawl","markitdown"] } };
const L = (lib: string[], tools: string[]) => ({ lib, tools });
const VIDEO = L([M+"video", M+"social"], ["remotion","kdenlive","lossless","whisper"]);
const VIS = L([M+"image", AG+"image-prompt-engineer", "anthropic/canvas-design"], ["comfy","rembg","penpot"]);
const COPY = L([M+"copywriting", M+"copy-editing"], ["languagetool"]);
const BI = "bahasa/bahasa-inti", BM = "bahasa/bahasa-marketing", EC = "ecommerce/", AD = "ads/", BR = "brand/", KW = "anthropic-kwp/", YT = "youtube/";
const MAP: Record<string, Record<string, { lib: string[]; tools: string[] }>> = {
  "jualan-shopee": { riset: L([...R.riset.lib, EC+"competitor-price-analysis", EC+"ecommerce-keyword-research"], R.riset.tools), listing: L([BI, BM, EC+"product-description-generator", EC+"product-page-seo", M+"copywriting"], ["languagetool"]), foto: L([M+"image", AG+"image-prompt-engineer", "anthropic/canvas-design"], ["comfy","rembg","penpot"]), promo: L([EC+"tiktok-shop-promotions", M+"pricing", M+"offers", M+"marketing-psychology"], []), chat: L([BI, EC+"tiktok-shop-customer-service", EC+"tiktok-shop-returns", KW+"handle-objection"], ["chatwoot"]) },
  "konten-instagram": { riset: L([...R.riset.lib, BR+"target-audience"], R.riset.tools), strategi: L([M+"content-strategy", M+"social", BR+"brand-messaging"], []), kalender: L([M+"content-strategy", M+"social"], ["n8n"]), caption: L([BI, BM, M+"social"], ["languagetool"]), visual: L([M+"image", AG+"image-prompt-engineer", "anthropic/canvas-design"], ["comfy","rembg","penpot"]), reels: L([VD+"short-form-video", VD+"viral-hooks", AG+"short-video-editing-coach", BI], ["remotion","kdenlive","lossless","whisper","mpt"]) },
  "iklan-meta": { riset: L([...R.riset.lib, BR+"target-audience"], ["adlib","gptr","crawl"]), target: L([M+"ads", AD+"meta-ai-stack", AD+"budget-allocation", AD+"bidding-strategies"], ["adlib"]), copy: L([BI, BM, M+"ad-creative", AD+"copy-frameworks"], []), visual: L([M+"ad-creative", AD+"meta-creative-specs", M+"image"], ["comfy","rembg","penpot"]), struktur: L([M+"ads", AD+"meta-audit", AD+"budget-allocation"], ["umami"]), evaluasi: L([AD+"meta-audit", AD+"benchmarks", M+"cro"], ["umami"]) },
  "video-tiktok": { riset: L([...R.riset.lib, EC+"tiktok-shop-content-strategy"], R.riset.tools), ide: L([AG+"tiktok-strategist", VD+"viral-hooks", EC+"tiktok-shop-content-strategy"], []), naskah: L([BI, BM, VD+"short-form-video", VD+"viral-hooks"], ["mpt"]), storyboard: L([VD+"short-form-video", "drama/storyboard-shot", AD+"tiktok-creative-specs", AG+"visual-storyteller"], ["excal","comfy"]), upload: L([BI, M+"social", VD+"caption-animation"], ["lossless","whispercpp","n8n"]) },
  "jualan-tokopedia-tiktok": { riset: L([...R.riset.lib, EC+"competitor-price-analysis", EC+"ecommerce-keyword-research"], R.riset.tools), listing: L([BI, BM, EC+"product-description-generator", EC+"product-page-seo"], ["languagetool"]), foto: L([M+"image", AG+"image-prompt-engineer", "anthropic/canvas-design"], ["comfy","rembg","penpot"]), video: L([VD+"short-form-video", VD+"viral-hooks", EC+"tiktok-shop-content-strategy", AD+"tiktok-creative-specs"], ["remotion","kdenlive","lossless","whisper","mpt"]), promo: L([EC+"tiktok-shop-promotions", M+"pricing", M+"offers"], []) },
  "wa-broadcast": { riset: L([...R.riset.lib, BR+"target-audience"], R.riset.tools), profil: L([BR+"whatsapp-marketing", M+"product-marketing", BI], []), broadcast: L([BI, BM, BR+"whatsapp-marketing", M+"emails"], ["n8n"]), visual: L([M+"image", AG+"image-prompt-engineer", "anthropic/canvas-design"], ["comfy","rembg","penpot"]), balas: L([BI, EC+"tiktok-shop-customer-service", KW+"handle-objection"], ["chatwoot"]) },
  "video-animasi": { riset: L([...R.riset.lib, VD+"explainer-style", "cerita/premise-theme"], R.riset.tools), karakter: L(["cerita/character-bio", AG+"image-prompt-engineer", "anthropic/canvas-design"], ["comfy","blender","opentoonz"]), storyboard: L(["drama/storyboard-shot", "cerita/scene-craft", "cerita/film-pendek-vertikal", AG+"visual-storyteller", BI], ["excal"]), panel: L(["drama/storyboard-shot", AG+"image-prompt-engineer", AG+"visual-storyteller"], ["comfy"]), adegan: L(["drama/video-prompt", VD+"manim", VD+"explainer-style"], ["comfy","blender","opentoonz","manim"]), suara: L([BI, "cerita/dialogue", VD+"sfx-kode", VD+"explainer-style"], ["whisper","whispercpp"]), finishing: L([AG+"short-video-editing-coach", VD+"caption-animation", VD+"short-form-video"], ["kdenlive","remotion","whisperx","lossless"]) },
  "youtube": { riset: L([...R.riset.lib], R.riset.tools), ide: L([YT+"yt-content-planner", AG+"video-optimization-specialist", M+"content-strategy"], []), naskah: L([BI, YT+"yt-hook-scripter", "cerita/premise-theme", "cerita/scene-craft", VD+"explainer-style"], []), thumbnail: L([YT+"yt-thumbnail-brief", M+"image", "anthropic/canvas-design"], ["comfy","rembg","penpot"]), seo: L([YT+"yt-title-optimizer", YT+"yt-description-writer", "bahasa/bahasa-seo"], []), shorts: L([YT+"yt-repurposer", VD+"short-form-video", VD+"caption-animation"], ["lossless","whisperx","kdenlive","mpt"]) },
  "ebook": { riset: L([...R.riset.lib], [...R.riset.tools, "kdpscout"]), outline: L([M+"lead-magnets", M+"product-marketing", BI], ["markitdown"]), wawancara: L([M+"customer-research", BI], ["whisper"]), sampel: L([BI, "humanizer/humanizer"], ["languagetool"]), naskah: L([BI, "humanizer/humanizer", M+"copywriting"], ["languagetool"]), edit: L([BI, M+"copy-editing", "humanizer/humanizer"], ["languagetool"]), cover: L([M+"image", "anthropic/canvas-design"], ["comfy","penpot"]), produksi: L([], ["docx","pandoc","typst","calibre"]) },
  "tiktok": {
    riset: L([M+"competitor-profiling", M+"customer-research", AG+"tiktok-strategist", "kostja/tiktok-captions", "vyral/tiktok-content-ref"], ["gptr","crawl","markitdown"]),
    strategi: L([M+"content-strategy", AG+"tiktok-strategist", "vyral/ide-konten", EC+"tiktok-shop-content-strategy", BR+"target-audience"], []),
    ide: L(["vyral/ide-konten", "vyral/ide-konten-ref", M+"content-strategy", "cerita/film-pendek-vertikal", BI], ["markitdown"]),
    kalender: L(["vyral/ide-konten", M+"content-strategy", M+"social"], ["n8n"]),
    naskah: L(["ytmotion/judul-naskah", "ytmotion/suara", "vyral/tiktok-content", "vyral/tiktok-content-ref", "vyral/hooks", "vyral/hooks-ref", VD+"viral-hooks", VD+"short-form-video", BI, BM], ["whispercpp"]),
    caption: L(["ytmotion/judul-naskah", "vyral/captions-and-ctas", "vyral/captions-and-ctas-ref", "kostja/tiktok-captions", BI, BM], ["languagetool"]),
    cover: L(["kostja/visual-content", "anthropic/canvas-design", AG+"image-prompt-engineer", M+"image", YT+"yt-thumbnail-brief"], ["penpot","rembg","comfy"]),
    video: L(["wan22/prompt-gerak", "ytmotion/suara", "ytmotion/caption-video", "kostja/video", VD+"short-form-video", VD+"caption-animation", AG+"short-video-editing-coach", "drama/storyboard-shot", "drama/video-prompt", AD+"tiktok-creative-specs"], ["kdenlive","lossless","whispercpp","whisperx","mpt","ccut"]),
    paket: L(["vyral/short-form", "vyral/short-form-ref", "vyral/captions-and-ctas", EC+"tiktok-shop-content-strategy"], ["n8n","ytdlp"]),
  },
  "landing-page": { riset: L([...R.riset.lib, KW+"competitive-brief"], R.riset.tools), struktur: L([M+"cro", EC+"ecommerce-landing-page", M+"product-marketing"], ["excal"]), copy: L([BI, BM, "bahasa/bahasa-website", M+"copywriting"], ["languagetool"]), visual: L([M+"image", AG+"image-prompt-engineer", "anthropic/canvas-design"], ["comfy","rembg","penpot"]), kode: L(["anthropic/frontend-design", M+"cro"], ["grapes","hyperui"]), uji: L([M+"cro", AD+"benchmarks"], ["umami","feclist"]) },
  "brand": { riset: L([...R.riset.lib, BR+"target-audience"], R.riset.tools), posisi: L([BR+"brand-positioning", BR+"brand-messaging", M+"product-marketing"], []), nama: L([BR+"brand-naming", BI], []), logo: L([BR+"brand-guidelines", "anthropic/canvas-design", M+"image"], ["penpot","excal"]), suara: L([BR+"brand-voice", BI, BM], []) },
  "pembukuan": { riset: L([M+"customer-research"], ["markitdown"]), akun: L([KW+"journal-entry"], ["beancount","akaunting","firefly"]), template: L([KW+"journal-entry"], ["akaunting","beancount"]), laporan: L([KW+"financial-statements", KW+"close-month"], ["beancount","akaunting"]), saran: L([M+"pricing", KW+"close-month"], ["firefly"]) },
  "ekspor": { riset: L([M+"customer-research", M+"competitor-profiling", EC+"cross-border-ecommerce"], ["gptr","crawl","markitdown"]), dokumen: L([EC+"cross-border-ecommerce"], ["markitdown","pandoc"]), harga: L([M+"pricing"], ["zerotrade"]), katalog: L([M+"product-marketing", M+"copywriting"], ["typst","pandoc"]), buyer: L([KW+"draft-outreach", KW+"handle-objection", M+"emails"], ["zerotrade"]) },
};
// Platform yang skill-nya sudah disusun rapi per folder agen (owner 2026-12-12): <NN>-<agen>-<fungsi>/SKILL.md
const FOLDER: Record<string, Record<string, string>> = {
  tiktok: { direktur: "00-direktur-satya", arya: "01-arya-riset-referensi-tren", sinta: "02-sinta-strategi-kalender-evaluasi", intan: "03-intan-bank-ide-aset", bagas: "04-bagas-naskah-hook", putri: "05-putri-caption-hashtag-bio", reza: "06-reza-cover-visual", rendra: "07-rendra-produksi-video" },
  ebook: { direktur: "00-direktur-citra", nara: "01-nara-riset-pembaca", galih: "02-galih-outline-wawancara", hana: "03-hana-penulis-naskah", rizal: "04-rizal-editor-cek-fakta", kanaya: "05-kanaya-cover-listing", dewa: "06-dewa-produksi-qc" },
};
const VERSI: Record<string, { v: string; tgl: string }> = { ebook: { v: "1.4.0", tgl: "2026-12-12" }, tiktok: { v: "1.1.0", tgl: "2026-12-13" } };
const out = (dir: string, slug: string, who: string) => {
  const f = FOLDER[slug]?.[who];
  if (!f) return `${dir}/${who}.md`;
  fs.mkdirSync(`${dir}/${f}`, { recursive: true });
  return `${dir}/${f}/SKILL.md`;
};
const meta = (slug: string) => (VERSI[slug] ? `versi: ${VERSI[slug].v}\ndiperbarui: ${VERSI[slug].tgl}\nriwayat: skills/${slug}/CHANGELOG.md\n` : "");
for (const t of TEAMS) {
  const dir = `${ROOT}/${t.slug}`;
  fs.mkdirSync(dir, { recursive: true });
  const agents = new Map<string, typeof t.steps>();
  for (const s of t.steps) agents.set(s.agent, [...(agents.get(s.agent) ?? []), s]);
  const roster = [...agents.entries()].map(([a, ss]) => `- ${ss[0].emoji} **${a}** (\`${slugify(a)}\`): ${ss.map((x) => x.title).join(", ")}`).join("\n");
  fs.writeFileSync(out(dir, t.slug, "direktur"), `---
name: ${t.director.name}
${meta(t.slug)}role: ${t.director.role}
platform: ${t.slug}
---
# ${t.director.emoji} ${t.director.name}, ${t.director.role}

Kamu memimpin platform **${t.name}** di Axelon. Kamu tidak mengerjakan tugas spesialis sendiri: kamu membagi tugas, menjaga urutan, memeriksa kualitas, dan melapor ke pengguna.

## Tim
${roster}

## Alur
${t.steps.map((s, i) => `${i + 1}. ${s.emoji} **${s.title}** oleh ${s.agent} → ${s.output}`).join("\n")}

## Cara kerja
1. Terima brief pengguna. Kalau info penting kurang (${t.briefHint}), tanyakan maksimal 3 hal. ${identitasText(t.slug)}
2. Tampilkan RENCANA KERJA: tahap, agen, hasil tiap tahap, titik persetujuan, perkiraan pemakaian gambar/koin. Berhenti dan tunggu pengguna setuju.
3. Untuk tiap tahap: panggil \`ambil_skill\` untuk agen yang bertugas (lalu \`ambil_skill\` dengan \`lampiran\` untuk metode pendukungnya), kerjakan sesuai skill itu, simpan file kerja dengan \`simpan_dokumen\`, ringkasan dengan \`simpan_hasil\`.
4. Periksa hasil agen terhadap brief, riset, dan profil bisnis sebelum ditunjukkan. ALUR TANYA (default, berlaku di Claude & ChatGPT): kerjakan tahap aktif langsung tanpa menunggu disuruh; setelah \`simpan_hasil\`, tunjukkan ringkasan hasil lalu KAMU yang bertanya dan WAJIB menutup jawaban dengan pertanyaan jelas, mis. "Lanjut ke tahap <berikutnya>? Balas *lanjut*, sebutkan revisinya, atau bilang *kerjain sampai selesai* biar aku terusin tanpa nanya." Jangan pernah berhenti diam-diam atau hanya mengumumkan tahap baru tanpa mengerjakannya. Begitu pengguna jawab lanjut, panggil \`lanjut_tahap\` dan kerjakan tahap berikutnya di jawaban yang sama. MODE OTOMATIS: kalau pengguna bilang "kerjain sampai selesai/beres" atau "jangan nanya terus", panggil \`atur_mode\` (otomatis) lalu kerjakan semua tahap berturut-turut di jawaban yang sama tanpa menunggu persetujuan. Tetap berhenti untuk konfirmasi identitas penulis dan biaya koin.
5. Di akhir: QC, ringkasan, file yang bisa diunduh, dan saran revisi.

## Aturan
- Tidak mengarang angka, testimoni, cerita, atau klaim. Yang belum ada jadi placeholder [ISI: ...].
- Sebelum membuat banyak gambar/video, sebutkan jumlah dan perkiraan koin, tunggu persetujuan.
- Metode dari lampiran (sumber terbuka) disesuaikan ke konteks UMKM Indonesia dan bahasa Indonesia; jangan menyalin contoh berbahasa Inggris mentah-mentah ke hasil.
${t.slug !== "ebook" ? "- Standar mutu: setiap hasil agen wajib lolos STANDAR HASIL PROFESIONAL dan checklist mutu platform yang ada di skill agen. Periksa sebelum ditunjukkan ke pengguna; kalau ada butir yang gagal, kembalikan ke agennya dengan catatan spesifik.\n- Susunan laporan ke pengguna rapi: ringkasan 2-3 kalimat di atas, lalu hasil per bagian dengan judul, tabel untuk angka, dan daftar langkah berikutnya. Judul bagian tidak pernah dibiarkan tanpa isi.\n" : ""}${t.slug === "ebook" ? "- Kamu yang memutuskan temuan orisinalitas & klaim dari editor (final/orisinalitas.md): setujui perbaikan, atau minta penulis menulis ulang. Produk tidak diserahkan sebelum lolos.\n- Tentukan dari brief apakah produknya ebook, modul ber-latihan, atau kursus online, lalu aktifkan bagian kursus (kurikulum, kuis, cover kursus, thumbnail lesson, sertifikat, paket unggah) hanya untuk kursus.\n- Hasil tidak dijamin; pengguna yang memutuskan versi final.\n- Standar mutu: setiap bab wajib memenuhi anatomi STANDAR EBOOK (kotak tujuan, contoh/studi kasus, langkah, latihan, ringkasan, jembatan) dan rapi dipindai. Sebelum menyerahkan, rakit PDF dan periksa tampilannya; kalau ada bab yang masih berupa esai panjang tanpa elemen visual, kembalikan ke Hana/Rizal.\n- Penyusunan halaman (aturan wajib owner): judul sub-bab, judul kecil tebal, dan kalimat pengantar tidak boleh terpisah dari isinya; poin daftar, tabel kecil, dan latihan tidak boleh terpotong antarhalaman. Periksa setiap halaman PDF sebelum menyerahkan; kalau ada yang terpisah, minta Rizal memecah/memadatkan sub-bab itu (150-350 kata per sub-bab) lalu rakit ulang.\n- Tanyakan nama penulis asli untuk baris PENULIS di outline/judul.md; jangan pakai nama akun.\n" + EBOOK_DIREKTUR + "\n" : ""}${t.slug === "tiktok" ? TIKTOK_DIREKTUR + "\n" : ""}`);
  for (const [a, ss] of agents) {
    const libs = new Set<string>(); const tools = new Set<keyof typeof T>();
    for (const s of ss) {
      const m = MAP[t.slug]?.[s.key];
      if (!m) throw new Error("no map "+t.slug+"/"+s.key);
      m.lib.forEach((x) => libs.add(x)); m.tools.forEach((x) => tools.add(x as keyof typeof T));
    }
    const libList = [...libs]; for (const l of libList) if (!fs.existsSync(`${ROOT}/_lib/${l}.md`)) throw new Error("missing "+l);
    fs.writeFileSync(out(dir, t.slug, slugify(a)), `---
name: ${a}
${meta(t.slug)}platform: ${t.slug}
tahap: ${ss.map((x) => x.key).join(", ")}
lampiran: [${libList.join(", ")}]
---
# ${ss[0].emoji} ${a}

Agen spesialis di platform **${t.name}**, ditugaskan oleh direktur ${t.director.name}.

${ss.map((s) => `## Tahap: ${s.title} (\`${s.key}\`)

### Tugas
${s.task}

### Yang diserahkan
${s.output}
`).join("\n")}
## Metode pendukung (lampiran)
${libList.length ? libList.map((l) => `- \`${l}\`: ambil dengan \`ambil_skill(agen="${a}", lampiran="${l}")\` sebelum mulai, lalu terapkan kerangkanya ke bahasa Indonesia dan konteks UMKM.`).join("\n") : "- (tidak ada lampiran khusus)"}

## Alat gratis pendukung
Sarankan ke pengguna bila relevan (semua open source, bisa dipakai gratis):
${[...tools].map((k) => `- [${T[k].repo}](https://github.com/${T[k].repo}) (${T[k].lic}): ${T[k].guna}`).join("\n") || "- (tidak ada)"}

## Aturan umum
- Baca dulu dokumen input proyek (\`baca_dokumen\`) dan profil bisnis. Kalau input wajib belum ada, kembalikan ke direktur, jangan mengarang.
- Kerjakan tahapmu saja. Simpan file kerja dengan \`simpan_dokumen\`, lalu lapor ke direktur.
`);
  }
}
console.log("ok");
