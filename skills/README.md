# Skill Platform AI Axelon

Tiap folder = satu platform, dan tiap platform punya konektor MCP sendiri: `https://axelon.online/api/mcp/<platform>`.

- `direktur.md`: skill direktur (satu per platform). Isinya dipakai sebagai instruksi konektor platform itu.
- `<agen>.md`: skill tiap agen spesialis. Bagian `## Tahap: <judul> (`kode`)` dipakai saat tahap itu jalan, dan `## Aturan umum` selalu ikut.

Cara update jobdesk: edit file di GitHub → deploy → langsung dipakai semua pengguna (cache 1 menit). Kode tahap (`kode`) jangan diubah, karena dipakai untuk mencocokkan tahap proyek.

## Lampiran (metode dari repo open source)

Tiap skill agen punya frontmatter `lampiran: [...]` dan bagian `## Metode pendukung` + `## Alat gratis pendukung`. Agen membaca lampiran lewat `ambil_skill(agen, lampiran="<sumber>/<nama>")`; server hanya melayani lampiran yang tercantum di frontmatter agen itu.

File lampiran ada di `_lib/`, disalin apa adanya dengan header sumber dan lisensi:

| Folder | Sumber | Lisensi |
|---|---|---|
| `_lib/marketingskills/` | https://github.com/coreyhaines31/marketingskills | MIT (LICENSE di folder) |
| `_lib/humanizer/` | https://github.com/blader/humanizer | MIT (LICENSE di folder) |
| `_lib/anthropic/` | https://github.com/anthropics/skills (canvas-design, frontend-design) | Apache-2.0 (LICENSE.txt di folder) |
| `_lib/bahasa/` | https://github.com/alvinindra/bahasa-skills (aturan menulis bahasa Indonesia anti "AI slop") | MIT |
| `_lib/ecommerce/` | https://github.com/nexscope-ai/eCommerce-Skills | MIT |
| `_lib/ads/` | https://github.com/AgriciDaniel/claude-ads (berkas references Meta/TikTok/budget) | MIT |
| `_lib/brand/` | https://github.com/arnabbagxd/Brand-building-skills | MIT |
| `_lib/anthropic-kwp/` | https://github.com/anthropics/knowledge-work-plugins (finance, small-business, sales, marketing) | Apache-2.0 |
| `_lib/youtube/` | https://github.com/sergebulaev/youtube-skills | MIT |
| `_lib/video/` | rediumvex/viral-hooks-skill, iart-ai/tiktok-video-skills, Yusuke710/manim-skill, CK42BB/vox-explainer-skill (style guide), Leonxlnx/earshot (SFX dari kode) | MIT (LICENSE-<repo>) |
| `_lib/cerita/` | https://github.com/jtydhr88/screenwriting-skills (premis, adegan, dialog, bio karakter), https://github.com/bangtutorial/bang-film (film pendek vertikal, bahasa Indonesia) | MIT (LICENSE-<repo>) |
| `_lib/drama/` | https://github.com/zenstory-ai/drama-skills (storyboard shot & prompt video AI; sebagian berbahasa Mandarin) | MIT (LICENSE-drama-skills) |
| `_lib/vyral/` | https://github.com/vyralcontent/content-skills (hook, naskah TikTok, ide & pilar, caption/CTA/komentar pin; file `-ref` = references/) | MIT |
| `_lib/ytmotion/` | Aplikasi YT-Motion milik owner (resep judul, naskah lisan, suara narator & lafal, caption per kata) | milik owner |
| `_lib/kostja/` | https://github.com/kostja94/marketing-skills (tiktok-captions, video, visual-content) | MIT |
| `_lib/agency/` | https://github.com/msitarzewski/agency-agents (video, TikTok, YouTube, prompt gambar, visual storytelling) | MIT |

Untuk memperbarui lampiran: salin ulang file dari repo sumbernya (jaga header sumber), jangan ubah isinya; penyesuaian ke bahasa Indonesia/UMKM ditulis di skill agen, bukan di lampiran. Repo alat (ComfyUI, Kdenlive, Whisper, Beancount, dst.) hanya dirujuk dengan tautan, tidak disalin, karena sebagian berlisensi GPL/AGPL.

## Generator

File skills/<platform>/<agen>.md (Ebook: skills/ebook/<NN>-<agen>-<fungsi>/SKILL.md) dibuat dari lib/teams.ts lewat `npx tsx scripts/gen-skills.ts`. Ubah tugas agen di lib/teams.ts (dan peta lampiran di skrip), lalu jalankan ulang.

## Standar profesional per platform

Setiap tugas agen (kecuali Ebook yang punya STANDAR_EBOOK) ditempeli STANDAR HASIL PROFESIONAL + standar platform dari `lib/standar.ts`. Sumber riset (Des 2026): pedoman pesan pemasaran WhatsApp Business (whatsappbusiness.com), panduan ukuran Instagram (buffer.com), analisis Andromeda Meta (adexchanger.com), praktik video TikTok Shop (ads.tiktok.com/business/id, evolveamz.com), integrasi Tokopedia & TikTok Shop Seller Center (newsroom.tiktok.com), studi YouTube 2026 (metricool.com), ketentuan foto Shopee (novamedialab.id), praktik landing page (landerlab.io), PPh final UMKM PP 20/2026 (online-pajak.com), dokumen ekspor UMKM (ukmindonesia.id). Angka platform cepat berubah; perbarui file itu lalu jalankan ulang generator.
