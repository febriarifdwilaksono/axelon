# Riwayat skill Tim Konten TikTok

## 1.1.0 · 2026-12-13
- Resep YT-Motion owner diterapkan: Bagas menulis 5 kandidat JUDUL (20-70 huruf, tanpa umpan klik) sebelum naskah; naskah lisan (≤ 18 kata/kalimat, hook tanpa sapaan, alur satu benang, penutup ajakan komentar bergilir, larangan like/subscribe/share, tanda baca = intonasi).
- Putri: baris JUDUL, larangan umpan klik & "suara AI" di caption, hashtag 3-30 huruf. Reza: teks cover 2-4 kata (maks 5).
- Rendra + alat baru buat_suara: voice over AI bahasa Indonesia dengan kamus lafal (angka, Rp, %, singkatan, kata serapan), jeda per nada, rantai vokal -16 LUFS; pilihan suara premium (ElevenLabs v4) & standar (Gemini TTS, lebih murah) lewat API agregator, rekam sendiri, atau tanpa VO (pelanggan yang memilih). rakit_video(suara=true) menyesuaikan durasi adegan dengan suara + caption per kata (maks 5 kata).
- cek_tiktok: cek judul, panjang kalimat VO, sapaan di hook, penutup terlarang, tanda seru, umpan klik di caption.
- Lampiran baru: skills/_lib/ytmotion/ (judul-naskah, suara, caption-video).
- *Alasan: owner minta data YT-Motion diterapkan ke tiap agen supaya judul, naskah, dan suara sesuai, karena video sebelumnya tanpa suara.*

## 1.0.0 · 2026-12-12
- Platform Konten TikTok: direktur Satya + 7 agen (Arya, Sinta, Intan, Bagas, Putri, Reza, Rendra), 9 tahap dari riset sampai paket unggah.
- Direktur: formulir identitas, 4 pertanyaan + rekomendasi, brief, daftar klaim BOLEH/DILARANG/BELUM ADA (nomor izin tidak dikarang), asumsi tertulis, rencana kerja berbentuk bagan alur, gerbang G0–G6.
- Alat konektor: cek_tiktok, buat_visual (teks di zona aman), rakit_video 9:16/4:5/1:1, status_video, buat_klip, paket_unggah (ZIP), video_berikutnya.
- Lampiran metode: vyralcontent/content-skills (MIT) dan kostja94/marketing-skills (MIT) + lampiran lama (agency, video, drama, bahasa, ecommerce, ads).
- *Alasan: owner minta platform TikTok lengkap dengan 1 direktur + agen, skill sendiri per agen dari repo gratis, dan fitur sampai video siap upload.*
