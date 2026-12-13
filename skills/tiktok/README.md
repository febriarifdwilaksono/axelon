# 🎵 Tim Konten TikTok

Skill semua agen platform **Konten TikTok** Axelon (konektor `https://axelon.online/api/mcp/tiktok`). Satu folder = satu agen, nama folder = urutan kerja + nama agen + fungsinya.

| No | Folder | Agen | Fungsi | Tahap | Hasil utama |
|---|---|---|---|---|---|
| 00 | [00-direktur-satya](00-direktur-satya/SKILL.md) | Satya | Direktur: formulir identitas, 4 pertanyaan + rekomendasi, brief & daftar klaim, rencana kerja (bagan alur), gerbang G0–G6, QC akhir | semua | docs/brief.md, docs/klaim.md, docs/asumsi.md |
| 01 | [01-arya-riset-referensi-tren](01-arya-riset-referensi-tren/SKILL.md) | Arya | Pola konten ≥ 5 akun sejenis (tanpa mengunduh video), tren & kata kunci, format faceless | `riset` | riset/referensi.md, riset/tren.md, docs/sumber.md |
| 02 | [02-sinta-strategi-kalender-evaluasi](02-sinta-strategi-kalender-evaluasi/SKILL.md) | Sinta | Audit akun, 3 pilar, ritme & KPI, kalender 30 hari, paket unggah, evaluasi 48 jam/7 hari | `strategi`, `kalender`, `paket` | strategi/*.md, konten/<KODE>/paket.md, evaluasi/<KODE>.md |
| 03 | [03-intan-bank-ide-aset](03-intan-bank-ide-aset/SKILL.md) | Intan | Aset bisnis (produk, proses, portofolio) jadi ≥ 20 ide edukasi + skrip mini + daftar shot | `ide` | ide/bank-ide.md |
| 04 | [04-bagas-naskah-hook](04-bagas-naskah-hook/SKILL.md) | Bagas | Naskah 3 hook, voice over, arahan visual, teks layar per detik, cek durasi, 1 CTA | `naskah` | konten/<KODE>/naskah.md |
| 05 | [05-putri-caption-hashtag-bio](05-putri-caption-hashtag-bio/SKILL.md) | Putri | Caption (kata kunci di depan), 3–5 hashtag, komentar pin, bio ≤ 80 karakter | `caption` | konten/<KODE>/caption.md, akun/bio.md |
| 06 | [06-reza-cover-visual](06-reza-cover-visual/SKILL.md) | Reza | Cover & carousel 9:16, teks ditempel di zona aman, gaya visual konsisten | `cover` | media/<kode>-cover.jpg, konten/<KODE>/cover.md |
| 07 | [07-rendra-produksi-video](07-rendra-produksi-video/SKILL.md) | Rendra | Shot list, pilihan & biaya visual, gambar adegan, rakit video + caption terbakar, ekspor 9:16/4:5/1:1, QC | `video` | video/<KODE>-9x16.mp4, konten/<KODE>/shotlist.md, qc-video.md |

## Alat khusus konektor TikTok

- `cek_tiktok` — cek otomatis kalender, naskah, caption/bio, cover terhadap angka TikTok dan `docs/klaim.md` (bagian DILARANG).
- `buat_visual` — gambar 9:16 dari prompt AI / foto pengguna; teks ditempel otomatis di dalam zona aman (model gambar tidak menulis teks).
- `rakit_video` + `status_video` — rakit adegan (gambar bergerak / klip / footage pengguna) + teks terbakar jadi MP4 9:16 (4:5, 1:1 opsional). Tanpa musik: suara dipilih pengguna dari Commercial Music Library.
- `buat_klip` — klip video AI dari gambar: seedance/kling/google (aktif kalau ada `KIE_API_KEY`), wan (GPU sendiri, aktif kalau ada `VAST_API_KEY` + `VAST_ENDPOINT_KLIP`; dikerjakan di latar, hasil muncul sebagai media/<nama>.mp4).
- `paket_unggah` — tautan ZIP: video, cover, caption siap tempel, komentar pin, checklist & jadwal.
- `video_berikutnya` — pindah ke video berikutnya di kalender (TT02 dst.) dengan alur yang sama.

## Cara memperbarui

1. Ubah sumbernya, bukan file SKILL.md langsung (file itu dibuat ulang otomatis):
   - tugas tiap tahap: `lib/teams.ts` (platform `tiktok`)
   - standar TikTok, aturan wajib per agen, gerbang direktur: `lib/standar-tiktok.ts` (angka `TT` juga dipakai `cek_tiktok` dan render)
   - data identitas yang wajib ditanyakan: `IDENTITAS.tiktok` di `lib/standar.ts`
   - peta lampiran & alat gratis: `MAP.tiktok` di `scripts/gen-skills.ts`
2. Naikkan `VERSI.tiktok` di `scripts/gen-skills.ts`, lalu jalankan `npx tsx scripts/gen-skills.ts`.
3. Catat perubahan di [CHANGELOG.md](CHANGELOG.md) (versi, tanggal, apa yang berubah, alasannya).
4. Commit, lalu deploy.

Versi: MAJOR = alur/tahap berubah, MINOR = aturan baru, PATCH = perbaikan kalimat/ralat.

## Sumber riset (Des 2026)

Zona aman 1080×1920 (manypixels.co), batas karakter caption/bio/komentar (typecount.com), label konten AI (support.tiktok.com), Commercial Music Library akun bisnis (ads.tiktok.com), PerBPOM 18/2024 promosi kosmetik (pom.go.id). Metode: [vyralcontent/content-skills](https://github.com/vyralcontent/content-skills) (MIT) dan [kostja94/marketing-skills](https://github.com/kostja94/marketing-skills) (MIT), disalin ke `skills/_lib/vyral/` dan `skills/_lib/kostja/`.
