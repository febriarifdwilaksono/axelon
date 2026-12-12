<!-- Sumber: aplikasi YT-Motion milik owner Axelon (content-agent: motion/, segmen.mjs, captions), versi 12 Des 2026. Dibangun ulang untuk rakit_video Axelon. -->
# Resep caption & render video (YT-Motion)

## Caption per kata
- Maks 5 kata dan idealnya 1 baris per potongan; hanya satu potongan di layar.
- Potongan berhenti di tanda baca; waktu dibagi menurut suku kata dalam kalimat.
- Teks layar hanya berisi kata dari narasi.
- Di Axelon: rakit_video(suara=true) memasang caption otomatis di zona aman TikTok (bawah zona aman), teks adegan pindah ke atas.

## Susunan adegan
- Satu shot per kalimat narasi (jumlah adegan = jumlah kalimat di konten/<KODE>/suara.md).
- Gambar muncul sedikit sebelum suara (± 0,15 detik).
- Jeda antar kalimat: 0,22 detik setelah hook, 0,5 sebelum penutup, 0,3 lainnya.

## Ekspor
1080×1920, 30 fps, H.264 + AAC, +faststart. Cek bingkai rusak/hitam sebelum lapor.
