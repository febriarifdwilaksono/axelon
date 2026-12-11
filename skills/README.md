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

Untuk memperbarui lampiran: salin ulang file dari repo sumbernya (jaga header sumber), jangan ubah isinya; penyesuaian ke bahasa Indonesia/UMKM ditulis di skill agen, bukan di lampiran. Repo alat (ComfyUI, Kdenlive, Whisper, Beancount, dst.) hanya dirujuk dengan tautan, tidak disalin, karena sebagian berlisensi GPL/AGPL.
