# 📚 Tim Ebook & Modul

Skill semua agen platform **Ebook & Modul** Axelon. Satu folder = satu agen, nama folder = urutan kerja + nama agen + fungsinya.

| No | Folder | Agen | Fungsi | Tahap | Hasil utama |
|---|---|---|---|---|---|
| 00 | [00-direktur-citra](00-direktur-citra/SKILL.md) | Citra | Direktur: formulir identitas, rencana kerja, gerbang mutu G0–G7, rubrik | semua | rencana kerja, final/rubrik.md |
| 01 | [01-nara-riset-pembaca](01-nara-riset-pembaca/SKILL.md) | Nara | Riset pembaca, ulasan, pesaing, kata kunci, harga | `riset` | riset/pembaca.md, riset/suara-pembaca.md, docs/sumber.md |
| 02 | [02-galih-outline-wawancara](02-galih-outline-wawancara/SKILL.md) | Galih | Judul, outline/kurikulum, wawancara penulis | `outline`, `wawancara` | outline/judul.md, outline/outline.md, docs/pakar.md, docs/klaim.md |
| 03 | [03-hana-penulis-naskah](03-hana-penulis-naskah/SKILL.md) | Hana | Bab sampel & naskah lengkap, blurb, lampiran | `sampel`, `naskah` | naskah/C00–C99.md, naskah/blurb.md, final/*.md |
| 04 | [04-rizal-editor-cek-fakta](04-rizal-editor-cek-fakta/SKILL.md) | Rizal | Edit 4 putaran, EYD, cek fakta, orisinalitas | `edit` | naskah bersih, final/gaya.md, final/laporan-edit.md, final/orisinalitas.md |
| 05 | [05-kanaya-cover-listing](05-kanaya-cover-listing/SKILL.md) | Kanaya | Cover, listing jual, visual launch | `cover` | cover, final/listing.md |
| 06 | [06-dewa-produksi-qc](06-dewa-produksi-qc/SKILL.md) | Dewa | QC tata letak & file PDF/EPUB/DOCX, workbook, sertifikat | `produksi` | file jual + laporan QC |

## Cara memperbarui

1. Ubah sumbernya, bukan file SKILL.md langsung (file itu dibuat ulang otomatis):
   - tugas tiap tahap: `lib/teams.ts` (platform `ebook`)
   - standar ebook bersama: `STANDAR_EBOOK` di `lib/teams.ts`
   - aturan wajib per agen + rubrik direktur: `lib/standar-ebook.ts`
   - data identitas yang wajib ditanyakan: `IDENTITAS.ebook` di `lib/standar.ts`
2. Naikkan `VERSI.ebook` di `scripts/gen-skills.ts`, lalu jalankan `npx tsx scripts/gen-skills.ts`.
3. Catat perubahan di [CHANGELOG.md](CHANGELOG.md) (versi, tanggal, apa yang berubah, alasannya).
4. Commit, lalu deploy. Riwayat lengkap tiap file bisa dilihat di tab *History* GitHub.

Versi: MAJOR = alur/tahap berubah, MINOR = aturan baru, PATCH = perbaikan kalimat/ralat.
