# Skill Platform AI Axelon

Tiap folder = satu platform, dan tiap platform punya konektor MCP sendiri: `https://axelon.online/api/mcp/<platform>`.

- `direktur.md`: skill direktur (satu per platform). Isinya dipakai sebagai instruksi konektor platform itu.
- `<agen>.md`: skill tiap agen spesialis. Bagian `## Tahap: <judul> (`kode`)` dipakai saat tahap itu jalan, dan `## Aturan umum` selalu ikut.

Cara update jobdesk: edit file di GitHub → deploy → langsung dipakai semua pengguna (cache 1 menit). Kode tahap (`kode`) jangan diubah, karena dipakai untuk mencocokkan tahap proyek.
