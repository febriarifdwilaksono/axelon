# Klip video GPU sendiri (Vast.ai Serverless, Wan 2.2)

Mesin klip `wan` di alat `buat_klip` berjalan di GPU sewaan per detik milik akun Vast owner, bukan lewat agregator.
Pelanggan hanya melihat "Wan 2.2 (Alibaba)". Nama penyedia GPU tidak pernah tampil.

## Hitungan untung (Des 2026, perlu dicek ulang setelah uji nyata)

| | Wan 2.2 di GPU sendiri | Seedance lewat agregator |
|---|---|---|
| Waktu GPU per klip 5 dtk | ±80-150 dtk di RTX 4090 (template resmi Comfy: 640x640 ≈ 71-97 dtk, 4 langkah) | - |
| Modal per klip (GPU $0,40/jam) | ±$0,01-0,02 ≈ Rp170-340 | ±Rp1.300 |
| Harga jual bawaan | 2.600 koin (`KOIN_KLIP_WAN`) | 2.900 koin |
| Aturan untung minimal (owner) | 150% (harga ≥ 2,5x modal) | 100% (harga ≥ 2x modal) |

Biaya tetap yang harus diingat:
- Worker **aktif** ditagih penuh per detik walau tidak ada pesanan. Satu RTX 4090 menyala 24 jam ≈ $0,40 × 24 × 30 ≈ $290/bulan (±Rp4,8 juta). Jangan biarkan worker menyala terus selama pesanan masih sedikit.
- Worker **tidur** (inactive/cold) hanya ditagih disk (±80 GB). GPU tidak ditagih.
- Waktu **memuat model** saat bangun (±1-3 menit) ikut ditagih sebagai waktu GPU.
- Jadi untuk awal: scale-to-zero. Pelanggan menunggu lebih lama (klip dibuat di latar, 2-6 menit, lebih kalau worker baru bangun), tapi tidak ada tagihan GPU saat sepi.

Harga dijaga otomatis oleh `lib/untung.ts`: harga = max(env, modal × 2,5). Modal Wan dihitung dari kasus terburuk satu klip sendirian (muat model + buat + jeda mati ±450 detik GPU × `VAST_USD_JAM`), lalu dikoreksi dari waktu GPU nyata tiap klip.

## Yang sudah dibuat di akun Vast owner (2026-12-13)

- Template privat `axelon-klip-wan22-i2v` (image `vastai/comfy`, disk 100 GB). Model diunduh lewat env `PROVISIONING_DOWNLOADS` (tanpa skrip di server Axelon); on-start menulis workflow benchmark ke `/root/axelon-bench.json`.
- Endpoint `axelon-klip` (ID 48792): min workers 1 (dingin), max 1, min load 0, inactivity timeout 120 dtk.
- Workergroup 59401: GPU RTX 4090/4090D, harga GPU ≤ $0,40/jam (total dengan disk ±$0,38-0,49/jam), reliability ≥ 98%, unduh ≥ 500 Mbps.
- Modal dihitung dengan `VAST_USD_JAM` = 0,48 (GPU + disk).

## Langkah setup (dikerjakan owner sendiri)

Owner yang mengisi saldo dan membuat kunci. Kunci jangan ditempel di chat, langsung tulis di `deploy/.env` VPS.

1. **Saldo**: isi saldo Vast secukupnya untuk uji (mis. $10).
2. **Template**: di console Vast > Serverless, pilih template resmi **ComfyUI (Serverless)**. Ubah/tambah env template:
   - `PROVISIONING_SCRIPT=https://axelon.online/gpu/klip-i2v.sh` (mengunduh model Wan 2.2 I2V 14B fp8 + LoRA 4 langkah, ±35 GB)
   - `BENCHMARK_JSON_PATH=/workspace/axelon-bench.json`
   - Disk: **minimal 80 GB**.
3. **Workergroup / filter GPU**: VRAM ≥ 24 GB (RTX 4090 / RTX 3090 / RTX 5090), **harga ≤ $0,40/jam** (batas yang sudah disetujui owner), reliability ≥ 98%, internet unduh ≥ 500 Mbps (supaya unduh model cepat).
4. **Endpoint**: beri nama mis. `axelon-klip`.
   - `max_workers` = 1 atau 2 (batas atas biaya).
   - `cold_workers` = 1 (satu worker tidur dengan model sudah di disk, supaya bangunnya cepat).
   - Scale-to-zero: set `inactivity_timeout` 120 detik supaya worker aktif dimatikan setelah 2 menit sepi (jeda lebih lama = modal per klip naik). Kalau console masih menjaga 1 worker aktif (`min_load` = 1), turunkan ke 0 kalau diizinkan.
   - Saat uji pertama boleh biarkan 1 worker aktif, lalu ubah ke scale-to-zero setelah lolos uji.
5. **Kunci**: buat API key di Vast (Account > Keys). Tulis di VPS `deploy/.env`:
   ```
   VAST_API_KEY=<kunci akun>
   VAST_ENDPOINT_KLIP=axelon-klip
   # opsional
   VAST_KLIP_UKURAN=576p     # 480p (tercepat) | 576p (bawaan) | 720p (lebih tajam, lebih lama, bisa butuh GPU 32 GB)
   KOIN_KLIP_WAN=2600
   ```
   Lalu deploy ulang. Mesin `wan` otomatis muncul di pilihan `buat_klip`. Kosongkan `VAST_ENDPOINT_KLIP` untuk mematikannya.

## Uji

1. Tunggu worker pertama selesai provisioning (unduh model, lihat log worker di console). Log harus berisi `Provisioning Wan 2.2 I2V selesai` lalu benchmark lolos.
2. Di Claude, pakai platform TikTok, minta satu klip dengan mesin `wan`. Cek log server Axelon: `klip gpu ok ... gpu=<detik>s total=<detik>s`.
3. Bandingkan hasil dengan Seedance untuk gambar & prompt yang sama sebelum dijual luas.

## Catatan teknis

- Kode: `lib/vast.ts` (klien route + worker, workflow Wan), `lib/mcp-tiktok.ts` (`buat_klip`, mesin `wan`).
- Alur API sama dengan SDK resmi `vast-ai/vast-sdk`: `GET console.vast.ai/api/v0/endptjobs/` → kunci endpoint, `POST run.vast.ai/route/` → url worker, `POST <worker>/generate/sync` dengan `auth_data`. Worker memakai sertifikat CA Vast (`console.vast.ai/static/jvastai_root.cer`).
- Gambar dikirim lewat tautan bertanda tangan Axelon (berlaku 3 jam), diunduh otomatis oleh comfyui-api-wrapper di worker. Hasil dikembalikan base64 (maks 10 MB per file, cukup untuk klip 5 dtk).
- Klip dikerjakan di latar. Kalau gagal, koin otomatis kembali. Kalau server Axelon dimulai ulang (deploy) di tengah pembuatan, klip itu hilang dan koinnya **tidak** otomatis kembali: kembalikan manual lewat admin bila ada keluhan.
- Suara (VoxCPM2) belum dipindah ke GPU: untung suara lewat agregator sudah besar, sedangkan GPU tidur membuat tiap suara menunggu 1-3 menit. Layak dipertimbangkan kalau pesanan suara sudah ramai dan ada worker yang selalu menyala.
