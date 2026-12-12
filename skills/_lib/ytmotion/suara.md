<!-- Sumber: aplikasi YT-Motion milik owner Axelon (content-agent: prosodi.mjs, suarabible.mjs, suaracek.mjs, audio/sintesis.mjs, segmen.mjs), versi 12 Des 2026. Dibangun ulang untuk alat buat_suara Axelon. -->
# Resep suara narator (YT-Motion)

## Pilihan untuk pelanggan (pelanggan yang memilih)
- Suara AI kelas premium (paling natural) · suara AI kelas standar (lebih murah) · rekam sendiri · tanpa voice over.
- Tampilkan daftar suara + biaya koin dari buat_suara(konfirmasi=false). Jangan memilihkan.

## Kamus lafal (otomatis di buat_suara)
- Angka jadi kata ("1.500" → "seribu lima ratus"), "Rp N" → "N rupiah", "%" → "persen", "3-5" → "tiga sampai lima", jam, satuan (ml, kg, pcs).
- Singkatan dieja (CEO → ce e o, AI → e ai); pengecualian dibaca utuh: BRIN, STOP, TREN, COD, UMKM, OK.
- Kata serapan ditulis sesuai ucapan: mindset→mainset, deadline→dedlain, online→onlain, update→apdet, download→daunlod, review→riviu, skincare→skinker, smartphone→smartfon, influencer→influenser, content creator→konten kreator.
- Kamus akun (akun/kamus-lafal.md, "tulisan = ucapan") diterapkan lebih dulu.
- Napas: koma sebelum tapi/padahal/namun/ternyata/lalu pada kalimat ≥ 9 kata.

## Prosodi per nada
| Nada | Laju | Jeda sesudah (detik) | Volume |
|---|---|---|---|
| hook | 1,06 | 0,42 | +1 dB |
| tanya | 1,00 | 0,50 | 0 |
| seru | 1,05 | 0,38 | +2 dB |
| sedih | 0,92 | 0,55 | -3 dB |
| tegang | 0,95 | 0,45 | -1 dB |
| penutup | 0,94 | 0,60 | -1 dB |
| senang | 1,04 | 0,32 | +2 dB |
| biasa | 1,00 | 0,30 | 0 |
Nada dipilih dari posisi kalimat (pertama = hook, terakhir = penutup), lalu tanda baca, lalu kata emosi.
Jeda khusus: 0,22 detik setelah hook, 0,5 detik sebelum penutup.

## Rantai vokal
highpass 80 Hz → de-esser → kompresor -20 dB 2,5:1 → loudnorm I=-16 LUFS, TP -1,5 → 48 kHz.
Klip ditolak kalau bisu (< -40 dB), clipping, atau terlalu cepat/lambat; ulang maks 2 kali.

## Musik & efek (di luar video Axelon)
- Akun bisnis TikTok: musik dipilih saat upload dari Commercial Music Library, volume kecil supaya VO dominan (setara ducking: musik ± -26 LUFS di bawah narator).
- Efek suara maks satu per 6 detik dan tidak jatuh di atas kata.
