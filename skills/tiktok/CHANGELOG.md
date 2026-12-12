# Riwayat skill Tim Konten TikTok

## 1.1.0 · 2026-12-13
- Suara: pengguna memilih sendiri voice over: rekam sendiri, teks-ke-suara TikTok, Google Chirp 3 HD, atau ElevenLabs (hanya akun berbayar). Alat baru daftar_suara dan buat_suara; rakit_video(suara="proyek") memakai VO yang sudah dibuat dan membakar caption per potongan kata.
- Kunci API suara disimpan pengguna di Profil (terenkripsi), tidak pernah diminta lewat chat; tanpa kunci milik pengguna dipakai kunci platform dengan koin.
- Pengucapan bahasa Indonesia: angka, rupiah, tanggal, jam, satuan, singkatan, dan kata serapan dibaca wajar; kamus khusus di suara/lafal.md. Intonasi per kalimat (tanya, daftar, penutup, dst.) dengan jeda dan volume berbeda. Audio dirapikan (de-esser, kompresor, loudness -16 LUFS).
- Bagas: patokan jumlah kalimat per durasi, maks 18 kata per kalimat VO, intonasi lewat tanda baca, tanpa salam di hook dan tanpa penutup klise, CTA bervariasi.
- Putri: kalimat pertama tanpa kata pancingan (viral, terbongkar, dijamin, dst.), tanpa emoji dan tanpa huruf kapital semua. Reza: teks cover idealnya 2-4 kata.
- cek_tiktok menambah pemeriksaan: kata pancingan, salam di hook, penutup klise, kalimat VO terlalu panjang, tanda '!' berlebih, panjang teks cover.
- *Alasan: owner minta data dan metode YT-Motion (judul, naskah, suara) diterapkan ke tiap agen TikTok karena platform belum punya suara; pilihan suara diserahkan ke pelanggan.*

## 1.0.0 · 2026-12-12
- Platform Konten TikTok: direktur Satya + 7 agen (Arya, Sinta, Intan, Bagas, Putri, Reza, Rendra), 9 tahap dari riset sampai paket unggah.
- Direktur: formulir identitas, 4 pertanyaan + rekomendasi, brief, daftar klaim BOLEH/DILARANG/BELUM ADA (nomor izin tidak dikarang), asumsi tertulis, rencana kerja berbentuk bagan alur, gerbang G0–G6.
- Alat konektor: cek_tiktok, buat_visual (teks di zona aman), rakit_video 9:16/4:5/1:1, status_video, buat_klip, paket_unggah (ZIP), video_berikutnya.
- Lampiran metode: vyralcontent/content-skills (MIT) dan kostja94/marketing-skills (MIT) + lampiran lama (agency, video, drama, bahasa, ecommerce, ads).
- *Alasan: owner minta platform TikTok lengkap dengan 1 direktur + agen, skill sendiri per agen dari repo gratis, dan fitur sampai video siap upload.*
