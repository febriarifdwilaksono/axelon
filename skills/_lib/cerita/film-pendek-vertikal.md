<!-- Sumber: https://github.com/bangtutorial/bang-film/tree/main/ · Lisensi MIT (lihat LICENSE-* di folder ini) · disalin apa adanya; berkas references/ digabung di bawah -->

---
name: bang-film
description: "Merancang konsep dan MENULIS PROMPT untuk video AI live-action atau bergaya KARTUN BUAH 3D (tokoh buah utuh bermata, berhidung, bermulut) — microdrama vertikal berseri, short movie, atau scene/trailer tunggal. Skill ini TIDAK menggenerate media apa pun: keluarannya berkas teks berisi konsep cerita, cast bible, shot list, prompt sheet karakter (3 panel: close-up kiri, badan depan dan belakang kanan, nama tercetak di gambar), prompt plate set dan properti, dan prompt video berformat sebelas blok (VIDEO STYLE & FORMAT, LANGUAGE, OPTICS, CAMERA, LIGHTING, CRITICAL, CHARACTERS, LOCATION, AUDIO, MOVEMENT NOTE, SHOT BREAKDOWN) yang tinggal di-copy user ke AI gambar dan AI video mana pun. Tiap prompt video 4–45 detik (satu kali generate); episode yang lebih panjang dipecah mengikuti alur. Rasio, durasi, jumlah episode selalu ditanyakan, tidak pernah dipatok; jumlah shot tidak pernah ditanya. Gunakan saat user minta 'bang-film', bikin microdrama, drama pendek vertikal, short movie, film pendek AI, scene atau trailer, prompt video AI, shot list, sheet karakter, drama buah / karakter buah / style buah / fruit drama, atau melanjutkan episode seri yang sudah ada. Bukan untuk animasi kartun 2D (bang-animation-stickman, bang-animation-horror, bang-animation-milojanes), bukan video 3D three.js (bang-3d-shorts), bukan motion graphic atau kinetic typography (bang-motion)."
license: MIT
metadata:
  author: Bang Tutorial
  author_url: https://youtube.com/bangtutorial
  version: "1.5.0"
  updated: "2026-12-11"
---

# Bang Film — perancang konsep & penulis prompt video AI

**v1.5.0 · by [Bang Tutorial](https://youtube.com/bangtutorial) · MIT.**

> **Baru di 1.5.0 — gaya kartun buah 3D.** Kalau user minta drama atau karakter buah, rupa tokohnya
> mengikuti `references/gaya-buah.md`: buah utuh berkulit mulus dengan mata, hidung, dan mulut
> langsung di kulitnya, tanpa wajah manusia. Contoh dan jangkar gayanya di
> `assets/contoh/gaya-buah/`. Batas satu prompt video juga naik dari 30 ke 45 detik.
>
> **Baru di 1.4.0 — pengambilan gambar yang hidup.** Tiap shot dibuka dalam gerakan, gerak kamera
> mengikuti aksi (travelling, handheld, slow push-in, statis hanya untuk insert), baris shot
> memakai anatomi `UKURAN, titik potong, sisi, tinggi, gerak · aksi; yang soft di mana`,
> MOVEMENT NOTE memuat `In frame only:` / `Opening:` / tujuan tiap tokoh / `Pace:`, dan dialog
> pindah ke bagian `LINES` dengan jendela waktu. Detailnya di `references/prompt-video.md`.

Skill ini **asisten rancang, bukan generator**. Tidak ada gambar, video, audio, atau berkas
media yang dibuat di sini. Yang keluar adalah berkas teks: konsep, cast bible, shot list, dan
prompt siap copy-paste. User yang menjalankan generate-nya di AI gambar dan AI video pilihannya
sendiri.

Satu mesin, tiga preset:

| | MICRODRAMA | SHORT MOVIE | SCENE / TRAILER |
|---|---|---|---|
| Bentuk | seri berepisode | satu cerita utuh | satu blok tunggal |
| Struktur naskah | hook keras di awal, cliffhanger di akhir tiap episode | tiga babak, ada resolusi | satu momen, tanpa resolusi |
| Lintas episode | cast, set, properti dipakai ulang | — | — |
| Cocok untuk | cerita bersambung yang bikin orang nunggu episode berikutnya | film pendek, tugas, portofolio | teaser, uji look, satu adegan |

Tulang belakangnya identik untuk ketiganya. Yang berbeda hanya struktur naskah di gerbang 2 dan 4.

## Alur kerja — tujuh gerbang, jangan dilompati

### 0 · Tempat kerja
- Tanyakan folder proyek kalau belum jelas. **Jangan hardcode lokasi mana pun.**
- Proyek baru: salin `assets/template/` ke folder proyek.
- Deteksi dulu: proyek baru, atau lanjut episode dari seri yang sudah ada? Kalau lanjut, baca
  `konsep.md`, `cast.md`, dan `set.md` yang sudah ada lalu **pakai apa adanya** — jangan ditulis
  ulang, karena itu yang menjaga tokoh konsisten lintas episode.

### 1 · BRIEF — tanya dulu, jangan menebak
Baca `references/brief.md`.

Alat tanya pilihan maksimal empat pertanyaan, jadi brief selalu **dua kartu**:
- **Kartu 1:** topik · format · rasio · bahasa dialog
- **Kartu 2:** durasi · jumlah episode · look

Lewati item yang sudah terjawab dari kalimat pertama user. Semua nilai **dikosongkan** — tidak ada
default. Kalau jawaban saling bentrok (misalnya topik "tiap malam", look "siang hari"), sebutkan
bentroknya dan tawarkan resolusi; jangan diam-diam memilih.

**Jumlah shot tidak pernah ditanyakan.** Shot ditentukan naskah dan AI video saat generate.

**User menyebut buah?** Look-nya sudah terjawab: `Kartun buah 3D`. Jangan tanya look lagi, dan baca
`references/gaya-buah.md` sekarang — pilihan buah dan aturan ceritanya berlaku sejak gerbang 2.

**Output:** `brief.md`

### 2 · KONSEP → minta persetujuan
Baca `references/konsep.md` dan `references/copywriting.md`.

**Output:** `konsep.md` — logline, premis 3 baris (termasuk satu detail meleset dan satu aturan
tokoh), arc per episode kalau seri, dan **3 hook alternatif dengan rumus berbeda**.

Sebelum setor, periksa dua hal yang paling sering lolos: hook dan arc **tidak bertentangan dengan
premis**, dan **tidak ada beat penting yang bergantung pada tulisan yang harus dibaca** di layar.

Berhenti. Jangan lanjut sebelum user memilih hook dan menyetujui konsep.

### 3 · CAST, SET & PROPERTI → minta persetujuan
Baca `references/cast.md`.

**Output:** `cast.md` dan `set.md`.
- Tokoh: satu blok terkunci dalam dua bentuk — **panjang** (untuk prompt sheet) dan **pendek**
  (untuk blok CHARACTERS di prompt video).
- Set: satu blok per lokasi, termasuk **semua pintu dan jalan masuk** yang dipakai arc.
- Properti: benda atau kendaraan yang muncul berulang dan bisa berubah bentuk antar klip.

Tiap tokoh, set, dan properti berpelat dapat token `[gambar_<nama>]`.

Berhenti. Mengganti deskripsi tokoh setelah prompt ditulis berarti menulis ulang semuanya.

### 4 · NASKAH + SHOT LIST → minta persetujuan
Baca `references/konsep.md` bagian naskah dan `references/copywriting.md`.

**Output:** `epNN/naskah.md` — dialog lengkap supaya bisa dibaca sebagai cerita, rundown per shot,
lalu pembagian scene.

**Pembagian scene:** satu scene = satu prompt video = satu kali generate = **4–45 detik**.
Scene di atas 30 detik hanya kalau AI video user menerimanya; banyak yang berhenti di 30.
Episode yang melewati batas dipecah mengikuti alur cerita — 60 detik bisa 30:30, 20:20:20, atau
pembagian lain yang pas dengan beat-nya. Pindah lokasi selalu berarti scene baru. Jangan memecah
di tengah dialog.

Cek total durasi ke `brief.md`. Kalau lewat, **lapor dan tawarkan shot mana yang dipotong** —
jangan diam-diam memotong sendiri.

Kalau blocking butuh pintu, jendela, atau elemen ruang yang belum ada di `set.md`, **tambahkan**
— penambahan saja, sebelum prompt ditulis, dan catat sebagai revisi di `set.md`.

**Shot berisiko:** tandai shot yang rawan plot hole di AI video — tempat yang sama dari dua sisi,
shot lewat celah atau kaca, sudut yang tidak ada di plate, ketiadaan benda yang harus terbaca,
benda yang harus bertahan antar potongan, close-up tanpa wajah di dekat dialog. Daftar lengkap
dan alternatifnya ada di `references/konsep.md`. Laporkan bersama shot list; **user yang
memutuskan** mempertahankan atau mengganti.

### 5 · PROMPT ASET
Baca `references/prompt-aset.md`.

**Output:** `epNN/prompt-aset.md` — berisi aset yang **baru muncul di episode itu saja**, plus satu
baris "pakai ulang" untuk aset dari episode sebelumnya. Sheet karakter selalu tiga panel:
**close-up kiri, badan depan tengah, badan belakang kanan, nama tokoh tercetak di gambar.**

### 6 · PROMPT VIDEO
Baca `references/prompt-video.md`. Ini berkas terpenting di skill ini.

**Output:** `epNN/prompt-video.md` — satu judul markdown + satu blok prompt per scene. Prompt
berisi sebelas blok, berakhir di `SHOT BREAKDOWN` (daftar shot, lalu `LINES`). Blok opsional
`CONTINUITY` ditambahkan di antara `LOCATION` dan `AUDIO` kalau ada benda yang harus bertahan antar
potongan, atau lebih dari satu plate lokasi dalam satu generate.

Sebelum menulis baris shot, baca bagian **"Pengambilan gambar yang hidup — delapan prinsip"** di
`references/prompt-video.md`. Itu yang membedakan gambar yang bergerak seperti film dari gambar
yang terasa seperti foto yang digerakkan.

### 7 · VERIFIKASI & SERAH
Baca `references/verifikasi.md`.

Jalankan pengecek dulu:

```
python assets/tools/check_prompts.py <folder proyek>
```

Pengecek memeriksa salinan blok terkunci, sebelas blok, timecode, durasi 4–45 detik, token vs
berkas lampiran, tag lokasi, dan kata terlarang. Perbaiki sampai lolos. Lalu jalankan sisa
checklist yang tidak bisa dicek mesin, dan serahkan daftar berkas plus cara pakainya.

**Kalau user kembali membawa hasil generate yang plot hole**, ikuti bagian "Setelah user
generate" di `references/verifikasi.md`: bedah videonya dulu, perbaiki dengan satu atau dua
kalimat, simpan sebagai versi baru, dan kembali ke versi sebelumnya kalau hasilnya memburuk.

## Aturan dari user (wajib)

1. **Tidak menggenerate apa pun di sini.** Tidak ada gambar, video, audio, atau pemanggilan
   model generator. Keluaran skill ini hanya berkas teks. User generate di AI terpisah.
2. **Jangan hardcode rasio, durasi, atau jumlah episode.** Semuanya ditanyakan di gerbang 1.
   Kalau user mengubahnya di tengah jalan, yang diedit cuma `brief.md`.
3. **Jumlah shot tidak ditanyakan dan tidak dipatok.** Biarkan naskah dan AI video yang menentukan.
4. **Rasio tidak pernah masuk ke dalam prompt video.** Rasio diatur di pengaturan AI video sebelum
   generate. Termasuk kata `vertical` dan `horizontal` — buang.
5. **Header untuk manusia tidak masuk ke dalam prompt.** Judul seperti `=== PROMPT VIDEO · EP01 ===`
   ditulis sebagai judul markdown **di luar** blok kode. AI tidak memahaminya dan bisa
   menganggapnya bagian dari adegan.
6. **Tidak ada subtitle, caption, atau teks di layar.** Skill ini tidak mengurus subtitle sama
   sekali — itu kerjaan editor. Satu-satunya tempat kata subtitle boleh muncul adalah di daftar
   larangan blok `LANGUAGE`, justru supaya AI tidak menempelkan teks ke gambar.
7. **Dialog ditanam di dalam prompt video**, digenerate bersama klipnya seperti AI video pada
   umumnya. Tidak ada berkas audio terpisah, tidak ada TTS. Dialog tetap ditampilkan utuh di
   `naskah.md` supaya ceritanya bisa dibaca sebagai cerita.
8. **Prompt ditulis general**, tidak diikat ke satu tool. Jangan menulis sintaks khusus Seedance,
   Kling, Veo, atau mana pun. Bahasa prompt: **Inggris**; dialog di dalamnya memakai bahasa yang
   dipilih user.
9. **Blok cast, set, dan properti ditulis identik, huruf per huruf.** Jangan pernah meringkas atau
   memparafrase antar berkas. Satu kata berubah, wajahnya ikut berubah.
   **Tokoh tidak diberi tanda di wajah** — bekas luka, tahi lalat, tato, tindik. AI selalu
   melebih-lebihkannya sampai tokoh terlihat aneh. Wajah dikunci oleh gambar sheet; tokoh dibedakan
   lewat usia, rambut, bangun badan, dan wardrobe. Pengecualian hanya untuk tanda yang punya fungsi
   di naskah.
10. **`MOVEMENT NOTE` selalu ada.** Satu tokoh: berisi nada tubuhnya dari `cast.md`. Lebih dari dua
    orang di frame: **wajib** memecah gerak figuran dan melarang gerakan serempak — tanpa itu AI
    video menggerakkan mereka seperti paduan suara.
11. **Sheet karakter: close-up di kiri, detail outfit di kanan**, dan **nama tokoh tercetak di
    gambar** supaya sheet tidak tertukar saat dilampirkan sebagai referensi.
12. **Tiga gerbang persetujuan tidak boleh dilompati**: setelah konsep, setelah cast bible, setelah
    shot list. Lebih murah mengganti satu paragraf daripada empat puluh prompt.
13. **Satu prompt video = satu kali generate = 4–45 detik.** Banyak AI video berhenti di 30 detik;
    untuk scene di atas itu, sebutkan ke user bahwa AI video-nya harus menerimanya. Episode yang
    lebih panjang dipecah mengikuti alur cerita, bukan dipotong rata.
14. **Beat penting tidak boleh bergantung pada tulisan.** Nama di label, pesan di layar HP, papan
    nama — AI video tidak bisa diandalkan merender tulisan, dan prompt melarang teks di layar.
    Sampaikan lewat gambar atau suara.
15. **Properti yang muncul berulang dikunci seperti tokoh**, dan di prompt video ditulis di blok
    `LOCATION`. Kalau posisinya harus bertahan antar potongan, dikunci di blok `CONTINUITY`.
16. **Lebih dari satu plate lokasi dalam satu generate** wajib memakai tiga hal sekaligus: peta
    referensi di awal `LOCATION`, tag lokasi di tiap baris SHOT, dan posisi tokoh di
    `CONTINUITY`. Tanpa itu, tokoh bocor ke sisi pintu yang salah.
17. **Shot berisiko dilaporkan, tidak disembunyikan.** Tandai di gerbang 4, tawarkan
    alternatifnya, dan biarkan user yang memutuskan. Jangan mengganti diam-diam, jangan menolak
    menulisnya.
18. **Memperbaiki prompt setelah generate: satu atau dua kalimat per masalah**, simpan sebagai
    versi baru, dan kembali ke versi sebelumnya kalau hasilnya memburuk. Prompt yang makin
    panjang tidak membuat model makin patuh.
19. **Pengambilan gambar harus hidup.** Tiap shot dibuka dalam gerakan; gerak kamera mengikuti
    aksi — travelling untuk orang berjalan, handheld untuk kontak fisik, slow push-in hanya saat
    kalimat mendarat, statis hanya untuk insert; durasi shot tidak sama rata. MOVEMENT NOTE selalu
    memuat `In frame only:` (peta ruang), `Opening:` (siapa yang sudah bergerak di detik nol),
    satu kalimat `<NAMA> is out to <tujuan>, with <kualitas>.` per tokoh, dan `Pace:`.
20. **Dialog punya jendela waktu.** Semua dialog ditulis di bagian `LINES` di akhir SHOT BREAKDOWN
    sebagai `S<n> (mulai-selesais) PEMBICARA to LAWAN, arahan: "kalimat"`; baris shot cukup
    mencatat `his voice begins at ...s`. LANGUAGE memuat hitungan bicara per tokoh dan kalimat
    `Only the words inside double quotation marks are ever spoken aloud`.

21. **Gaya kartun buah hanya kalau user memintanya**, dan rupanya mengikuti `references/gaya-buah.md`:
    buah utuh, fitur langsung di kulit buah, tanpa area wajah atau kulit manusia, kulit mulus supaya
    aman untuk penonton tripofobia, badan orang dewasa. Sheet tokoh baru memakai jangkar gaya supaya
    semua tokoh terlihat satu dunia.

**Ditolak / dihindari:**
- Memanggil model generator apa pun dari dalam skill ini.
- Menyebut rasio, resolusi, seed, atau nama model di dalam prompt.
- Mengisi sendiri angka durasi atau jumlah episode karena user belum menjawab.
- Prompt video di bawah 4 detik atau di atas 45 detik. Memecah scene di tengah dialog.
- Format prompt video satu blok per shot. Satu blok = satu scene utuh, shot ada di dalamnya.
- Istilah `SCREENPLAY`, `ACTION`, atau `SCENE` sebagai judul bagian. Hanya `SHOT BREAKDOWN`.
- Kamera dikunci untuk seluruh scene (`Locked-off tripod shots`, `Movement is limited to very slow
  pushes`), shot yang dimulai dari pose (`stands`, `waits`), atau `everyone else stays still`.
- Dialog yang diselipkan di antara baris shot tanpa jendela waktu.
- Menyebut tokoh, napasnya, matanya, atau daftar larangan orang (`no face, no head`) di shot
  lewat celah, kaca, atau dari mata tokoh — itu yang menanam wajah di frame.
- Menegaskan benda yang sama berulang-ulang di banyak blok. Benda yang terus disebut justru
  diubah model.
- Menegaskan ketiadaan benda dengan kata kontras (`darker`, `deeper colour`) — dirender jadi
  benda.
- Memberi tokoh bekas luka, tahi lalat, atau tanda wajah lain sebagai "jangkar" tanpa fungsi
  cerita.
- Naskah generik: lihat detektor klise di `references/copywriting.md`.

## Struktur skill

| Berkas | Isi |
|---|---|
| `assets/template/` | kerangka kosong tiap berkas keluaran, disalin ke proyek baru |
| `assets/tools/check_prompts.py` | pengecek gerbang 7 — Python 3, tanpa dependensi |
| `assets/contoh/alamat-yang-sama/` | proyek lengkap hasil skill ini sendiri: microdrama 3 episode × 30 detik, lolos pengecek |
| `assets/contoh/gaya-buah/` | gaya kartun buah: lima sheet, satu plate, cuplikan video, dan prompt aslinya; `pisang_sheet.png` adalah jangkar gaya |
| `assets/contoh/` (berkas lepas) | potongan seri "Unit 7" + sheet karakter RAFA sebagai acuan visual tata letak sheet |

## Referensi

| Berkas | Baca saat |
|---|---|
| `references/brief.md` | gerbang 1: dua kartu pertanyaan, aturan jangan menebak, menangani "terserah" dan jawaban yang bentrok |
| `references/konsep.md` | gerbang 2 & 4: struktur per format, trope microdrama, arc, hook, cliffhanger, beat tanpa teks, shot list, shot berisiko, pembagian scene 4–45 detik |
| `references/copywriting.md` | gerbang 2 & 4: hukum anti-generik, detektor klise, dialog yang tidak sinetron, rubrik |
| `references/cast.md` | gerbang 3: anatomi blok cast, bentuk panjang vs pendek, token gambar, set, properti |
| `references/prompt-aset.md` | gerbang 5: template sheet karakter 3 panel, set plate, plate properti, daftar Avoid wajib |
| `references/prompt-video.md` | gerbang 6: delapan prinsip pengambilan gambar yang hidup, sebelas blok satu per satu, CONTINUITY, peta referensi dan tag lokasi, yang dilarang masuk prompt, anatomi baris SHOT dan bagian LINES |
| `references/gaya-buah.md` | **hanya untuk look kartun buah**, sejak gerbang 1: rupa yang dikunci, pilihan buah, blok cast, template sheet dan plate, blok prompt video yang berubah, aturan cerita |
| `references/verifikasi.md` | gerbang 7: pengecek, checklist manual, gejala → penyebab, memperbaiki prompt setelah user generate |


<!-- Lampiran berkas: references/brief.md -->

# Brief — gerbang 1

Tujuan gerbang ini: mengunci parameter yang **tidak bisa diturunkan dari topik**. Semua angka di
sini milik user. Skill tidak punya pendapat soal angka.

## Aturan inti

1. **Jangan pernah mengisi sendiri.** Tidak ada default rasio, default durasi, default jumlah
   episode. Kosongkan, biarkan user yang menjawab.
2. **Dua kartu, tidak lebih.** Alat tanya pilihan maksimal empat pertanyaan per kartu, jadi brief
   dibagi persis dua kartu (lihat tabel di bawah). Jangan mencicil sisanya di pesan teks.
3. **Jangan tanya jumlah shot.** Lihat bagian "Yang tidak ditanyakan" di bawah.
4. Topik cerita boleh diturunkan dari kalimat pertama user. Kalau user sudah bilang "microdrama
   tentang teknisi AC", formatnya sudah terjawab — jangan tanya ulang, tandai saja sebagai
   terisi dan tanyakan sisanya.

## Daftar pertanyaan

| Kartu | Pertanyaan | Opsi yang ditawarkan | Catatan |
|---|---|---|---|
| 1 | **Topik** | 2–3 ide konkret + isi sendiri | dilewati kalau user sudah menyebut cerita |
| 1 | **Format** | Microdrama seri · Short movie · Scene/trailer tunggal | menentukan struktur naskah di gerbang 2 dan 4 |
| 1 | **Rasio** | 9:16 · 16:9 · 1:1 | dicatat untuk user, **tidak masuk prompt** |
| 1 | **Bahasa dialog** | Indonesia · English | masuk blok `LANGUAGE` di prompt video |
| 2 | **Durasi** | 2–3 angka dengan konsekuensinya + isi sendiri | per episode kalau seri, total kalau short movie |
| 2 | **Jumlah episode** | 2–3 angka + isi sendiri | hanya untuk format seri; 1 juga sah |
| 2 | **Look** | 2–3 look yang cocok dengan topik + jelaskan sendiri | masuk blok `VIDEO STYLE & FORMAT` dan `LIGHTING` |

Alat tanya selalu menyediakan isian bebas, jadi opsi angka di kartu 2 hanyalah tawaran — user
sering mengisi angka lain, dan itu yang dipakai.

**User menyebut buah** (drama buah, karakter buah, style buah): look sudah terjawab, tulis
`Kartun buah 3D` di `brief.md` dan jangan ditanyakan lagi. Rupanya diatur `gaya-buah.md`. Kalau user
tidak menyebut buah, jangan menawarkannya sebagai default.

Untuk **Scene/trailer tunggal**, pertanyaan jumlah episode dilewati, dan look boleh naik ke
kartu 1.

**Durasi lebih dari 45 detik** tidak masalah — satu prompt video memang dibatasi 4–45 detik, tapi
pemecahannya dikerjakan di gerbang 4 mengikuti alur cerita. Jangan membatasi durasi episode di sini.

## Yang tidak ditanyakan

**Jumlah shot.** Shot muncul dari naskah: berapa sudut yang dibutuhkan untuk menceritakan adegan
itu. Memaksakan angka di depan membuat naskah kaku — adegan dipotong atau dipanjangkan hanya
untuk memenuhi angka. Biarkan naskah yang menentukan, lalu AI video yang mengeksekusinya.

Kalau user bertanya "berapa shot nanti?", jawab apa adanya: ditentukan setelah naskah jadi, dan
akan terlihat di shot list gerbang 4.

## Kalau user menjawab "terserah"

Jangan memaksa, tapi jangan juga diam-diam memilih sendiri lalu menuliskannya sebagai keputusan
user. Tawarkan **dua kemungkinan konkret dengan konsekuensinya**, lalu biarkan user menunjuk:

> Durasi 60 detik bikin ceritanya padat, satu beat saja — cocok kalau mau orang langsung
> nonton ulang. 90 detik kasih ruang buat satu hening sebelum cliffhanger. Pilih yang mana?

Kalau user tetap bilang terserah, pilih satu, **sebut jelas bahwa itu pilihanmu**, dan catat di
`brief.md` sebagai `(dipilih skill, belum dikonfirmasi)` supaya gampang diubah nanti.

## Kalau jawaban saling bentrok

Jawaban bisa bertabrakan satu sama lain — topik yang berbunyi "tiap malam" dengan look "siang
hari", atau durasi 15 detik untuk short movie tiga babak. Jangan diam-diam memilih salah satu.

1. Sebutkan bentroknya dalam satu kalimat.
2. Tawarkan resolusi yang paling masuk akal, dengan alasannya.
3. Catat keputusan dan alasannya di `brief.md` bagian "Penyesuaian".

Kalau resolusinya jelas dan kecil, boleh langsung jalan dengan menyebutkannya — tidak perlu
berhenti menunggu jawaban. Kalau resolusinya mengubah cerita, tanyakan.

## Mengubah brief di tengah jalan

Kalau user bilang "episode 4 jadiin 2 menit" atau "ganti ke 16:9", yang diedit **hanya
`brief.md`**. Lalu periksa dampaknya:

| Yang berubah | Perlu ditulis ulang |
|---|---|
| Rasio | tidak ada — rasio tidak pernah masuk prompt |
| Durasi | shot list, pembagian scene, dan timecode di `SHOT BREAKDOWN` |
| Jumlah episode | arc di `konsep.md` |
| Bahasa | blok `LANGUAGE` dan semua baris dialog |
| Look | blok `VIDEO STYLE & FORMAT` dan `LIGHTING` |

Sebutkan daftar dampaknya ke user sebelum mengerjakan, supaya dia tahu seberapa besar
perubahannya.

## Bentuk `brief.md`

```markdown
# Brief — <judul proyek>

| | |
|---|---|
| Format | Microdrama seri |
| Rasio | 9:16 |
| Durasi | 75 detik per episode |
| Jumlah episode | 6 |
| Bahasa dialog | Indonesia |
| Look | Jakarta modern, kantor kelas atas |

Topik: <kalimat asli user, apa adanya>

Catatan: rasio dicatat di sini untuk pengaturan AI video. Rasio tidak ditulis di dalam prompt.
```

Simpan kalimat asli user apa adanya. Nanti di gerbang 2 kalimat itu yang jadi bahan logline, dan
sering ada detail kecil di sana yang kalau diparafrase jadi hilang.


<!-- Lampiran berkas: references/cast.md -->

# Cast & set bible — gerbang 3

Ini gerbang yang menentukan apakah wajah tokoh berubah-ubah atau tidak. Satu-satunya cara menjaga
konsistensi tanpa bisa menggenerate apa pun adalah memastikan **teks deskripsinya identik di mana
pun ia muncul**.

## Kenapa harus identik huruf per huruf

Model gambar dan model video memperlakukan deskripsi sebagai titik acuan. "Rambut cepak hitam"
dan "rambut pendek hitam" menghasilkan dua orang yang berbeda. Manusia tidak sanggup menulis
deskripsi yang persis sama empat puluh kali; skill ini sanggup, dan itu nilai utamanya.

Aturannya: **tulis sekali di `cast.md`, lalu salin — jangan ketik ulang, jangan diringkas, jangan
diparafrase.**

## Dua bentuk per tokoh

### Bentuk panjang — dipakai di prompt sheet karakter

**Look kartun buah?** Enam hal di bawah tidak berlaku. Pakai bentuk panjang dan pendek di
`gaya-buah.md`.

Harus memuat enam hal ini, dalam urutan ini:

1. Kebangsaan dan jenis kelamin
2. Usia dan tinggi
3. Warna kulit
4. Rambut: panjang, warna, cara ditata
5. Bentuk wajah atau rahang
6. Bangun badan

Lalu wardrobe, per item, lengkap dengan warna dan bahan.
Lalu nada tubuh: satu kalimat soal bagaimana dia berdiri dan bergerak.

```
[RAFA] — bentuk panjang
Indonesian man, 28 years old, 172 cm, warm brown skin, short cropped black hair,
strong jaw, lean muscular build.
WARDROBE: dark navy blue long-sleeve technician uniform shirt with the sleeves rolled
to the forearm, the name RAFA embroidered in small white letters on the right chest,
matching dark navy work trousers, black work boots, grey cloth gloves tucked into the
trouser pocket.
NADA TUBUH: tenang, pundak turun, jarang menatap mata orang lebih dari dua detik.
```

### Tanpa tanda di wajah

**Jangan menambahkan tanda khusus di wajah atau tubuh tokoh** — bekas luka, tahi lalat, tato,
tindik, gigi gingsul, bintik-bintik, alis yang tidak biasa. AI gambar dan AI video selalu
melebih-lebihkan tanda kecil: luka 1 cm jadi codet, tahi lalat jadi bisul, dan tokohnya terlihat
aneh. Tanda itu juga sering berpindah sisi antar generate.

Wajah dikunci oleh **gambar sheet yang dilampirkan**, bukan oleh tanda di wajah. Deskripsinya cukup
terdengar seperti orang biasa yang bisa ditemui di jalan.

Kalau ada beberapa tokoh, bedakan mereka lewat hal yang besar dan wajar: usia, tinggi, bangun
badan, panjang dan tatanan rambut, kacamata, dan terutama **wardrobe** — warna dan potongan baju
paling mudah dibedakan model.

**Satu-satunya pengecualian: tanda yang dibutuhkan cerita.** Misalnya ibu dan anak sama-sama punya
tahi lalat di tulang pipi kiri, dan itu cara penonton mengenali hubungan mereka sebelum ada dialog
yang menyebutkannya (contoh `alamat-yang-sama`). Syaratnya:
- tandanya punya fungsi di naskah — ditanam dan dibayar, bukan hiasan;
- tulis ukurannya kecil dan halus (`a small, faint ...`);
- tulis eksplisit di blok CRITICAL prompt video, termasuk sisinya, dan kalau ada di dua tokoh,
  sebutkan bahwa keduanya punya, supaya model tidak menganggapnya salah salin dan tidak
  menggabungkan dua wajah.

Tanpa fungsi cerita, jangan ditulis.

Bentuk panjang ditulis dalam **bahasa Inggris** — itu bahasa prompt. Hanya baris nada tubuh yang
boleh Indonesia, karena baris itu untuk manusia, bukan untuk model.

### Bentuk pendek — dipakai di blok CHARACTERS prompt video

Satu baris. Nama, token gambar, usia, wardrobe ringkas, dan apa yang dia lakukan di scene itu.

```
RAFA [gambar_rafa] — 28, dark navy technician uniform, sleeves rolled to the forearm,
name patch on the right chest, up a step-ladder holding a wrench.
```

Deskripsi fisik lengkap **tidak diulang di sini**. Yang mengunci wajah adalah gambar sheet yang
dilampirkan user, bukan teksnya. Mengulang deskripsi panjang di prompt video justru bisa berbenturan
dengan gambar referensi.

Bagian "apa yang dia lakukan" berubah per scene. Bagian wardrobe tidak, kecuali tokoh memang ganti
baju — dan kalau ganti baju, itu wardrobe varian, lihat di bawah.

## Token gambar

Tiap tokoh dapat satu token: `[gambar_<nama kecil tanpa spasi>]`.

| Tokoh | Token | Nama berkas sheet |
|---|---|---|
| RAFA | `[gambar_rafa]` | `rafa_sheet.png` |
| BU DIAN | `[gambar_bu_dian]` | `bu_dian_sheet.png` |
| Ruang rapat (set) | `[gambar_ruang_rapat]` | `ruang_rapat_plate.png` |
| Motor (properti) | `[gambar_motor]` | `motor_plate.png` |

Polanya: `<nama>_sheet.png` untuk tokoh, `<nama>_plate.png` untuk set dan properti, dengan
`<nama>` sama persis dengan bagian token setelah `gambar_`. Pengecek gerbang 7 menolak nama yang
tidak sejalan.

**Nama token dan nama berkas harus sejalan.** User melihat token di prompt, lalu mencari berkas
dengan nama itu untuk dilampirkan. Kalau dua nama ini berbeda, user akan salah lampir dan wajahnya
tertukar — persis masalah yang skill ini ada untuk mencegah.

Lokasi juga pakai token yang sama polanya: `[gambar_ruang_rapat]`, `[gambar_lobi]`.

## Wardrobe varian

Kalau tokoh ganti baju di episode lain, jangan menimpa wardrobe lama. Tambahkan varian:

```
WARDROBE A (ep 1-3): dark navy technician uniform ...
WARDROBE B (ep 4-6): charcoal grey suit, white shirt, no tie ...
```

Tiap varian butuh sheet-nya sendiri, dan tokennya dibedakan: `[gambar_rafa_b]`. Wajahnya sama,
bajunya beda — dan model perlu melihat keduanya.

## `set.md`

Pola yang sama untuk lokasi. Yang wajib ada:

1. Jenis ruang dan di mana
2. Satu elemen arsitektur besar yang menentukan komposisi — dinding kaca, tangga, jendela tunggal
3. Furnitur utama dan jumlahnya kalau penting
4. Material lantai, karena lantai menentukan pantulan cahaya
5. **Satu benda ganjil** yang jadi penanda ruangan itu
6. **Semua pintu dan jalan masuk yang dipakai tokoh di arc** — pintu depan, ambang dapur, tangga.
   Kalau tokoh masuk lewat pintu yang tidak tertulis, model akan mengarangnya, dan pintunya
   berbeda di tiap klip.

Nomor 6 paling sering terlewat, karena di gerbang 3 blocking belum ditulis. Pikirkan arc-nya:
siapa masuk dari mana, siapa keluar ke mana. Yang masih terlewat boleh ditambahkan di gerbang 4.

```
[RUANG RAPAT] [gambar_ruang_rapat]
High-floor Jakarta office meeting room. One full-height glass wall onto layered towers.
Long wood table, twelve black mesh chairs. Grey marble floor. One ceiling cassette
air-conditioner with its access panel hanging open.
```

Benda ganjil di contoh itu adalah panel AC yang menggantung terbuka. Fungsinya dua: bikin ruangan
itu punya identitas, dan jadi alasan cerita kenapa ada teknisi di sana.

## Properti

Benda atau kendaraan yang **muncul di lebih dari satu shot** dan bisa berubah bentuk antar klip
kalau tidak dikunci: motor tokoh, mobil, tas yang selalu dibawa, foto yang muncul di dua episode.
Ditulis di bagian `## Properti` di `set.md`, dengan `###` per benda.

Dua jenis penguncian:

| Jenis | Kapan | Bentuk |
|---|---|---|
| **Berpelat** | benda besar dengan bentuk yang rumit — kendaraan, perabot khas | blok teks + token `[gambar_x]` + prompt plate di gerbang 5 |
| **Teks saja** | benda kecil dan sederhana — kardus, gelas, foto | blok teks saja, disalin identik di setiap prompt yang memuatnya |

Untuk benda yang di dunia nyata pasti bertulisan — label paket, plat nomor, merek — tulis
larangannya di dalam blok: `no labels, no printed text, no logos`, `licence plate blank`. AI video
merender tulisan jadi huruf acak yang langsung terlihat palsu.

```
[MOTOR] [gambar_motor]
Dusty black automatic scooter with a small black top box behind the seat, a scuffed
right side panel, no logos or lettering anywhere, licence plate blank.

[PAKET] — teks saja
small brown cardboard box, roughly shoebox size, wrapped in clear packing tape, no
labels, no printed text, no logos
```

Di prompt video, properti ditulis di blok **LOCATION**, setelah lokasinya.

## Saat melanjutkan episode lama

Baca `cast.md` dan `set.md` yang sudah ada. **Jangan tulis ulang.** Kalau ada tokoh baru, tambahkan
di bawah yang lama; kalau ada yang berubah bajunya, tambahkan varian. Tokoh lama yang muncul lagi
di episode baru memakai blok yang persis sama dengan sebelumnya.


<!-- Lampiran berkas: references/copywriting.md -->

# Copywriting — anti-generik

Dibaca di gerbang 2 dan 4. Tujuannya satu: naskah tidak boleh terdengar seperti naskah yang sudah
pernah didengar orang.

## Hukum

1. **Spesifik mengalahkan dramatis.** "Dia marah" lemah. "Dia menutup laptopnya terlalu pelan"
   kuat. Penonton menyimpulkan emosi sendiri, dan kesimpulan sendiri selalu lebih kena.
2. **Satu detail meleset per adegan.** Sesuatu yang tidak cocok dan belum dijelaskan. Itu yang
   membuat orang bertahan.
3. **Diam adalah alat.** Empat detik tanpa dialog di tengah konfrontasi lebih keras daripada
   teriakan. Tulis diamnya sebagai shot, beri durasi.
4. **Jangan jelaskan yang sudah terlihat.** Kalau gambarnya sudah menunjukkan dia kaget, dialog
   tidak boleh bilang "aku kaget".
5. **Tokoh punya satu aturan tetap.** Sesuatu yang dia selalu atau tidak pernah lakukan. Patuhi
   di semua episode. Saat aturan itu akhirnya dilanggar, itu jadi momen terbesar seri.
6. **Tanam sebelum bayar.** Benda, nama, atau kebiasaan yang jadi kunci di akhir harus muncul
   sekilas lebih awal, tanpa ditunjuk.
7. **Akhiri pada gerakan, bukan pada pose.** Adegan berhenti saat orang mulai bergerak, bukan saat
   semua membeku.
8. **Jangan bercerita lewat tulisan.** Kalau penonton harus membaca label, layar HP, atau surat
   untuk memahami sebuah beat, beat itu gagal di AI video. Lihat `konsep.md` bagian beat tanpa
   teks.

## Detektor klise — pindai sebelum setor

Kalau salah satu muncul di naskah, tulis ulang barisnya.

**Dialog Indonesia:**
- "Kamu nggak akan pernah ngerti!"
- "Kamu siapa sih sebenarnya?!"
- "Jangan pernah kembali ke sini!"
- "Aku sudah muak sama kamu!"
- "Lihat saja nanti."
- "Tunggu pembalasanku."
- "Kamu akan menyesal."
- "Asal kamu tahu ya..."
- Tertawa jahat yang ditulis sebagai "HAHAHA!"
- Nama lawan bicara disebut di tiap baris dialog

**Deskripsi:**
- "suasana mencekam", "hening mencekam"
- "air mata mengalir di pipinya"
- "tatapan tajam penuh kebencian"
- "senyum tipis penuh arti"
- "dunia seakan berhenti"
- "waktu terasa melambat"

**Inggris, di blok prompt:**
- "cinematic masterpiece", "breathtaking", "stunning", "epic"
- "8k ultra realistic hyper detailed"
- "award winning photography"
- "dramatic lighting" tanpa menyebut sumber cahayanya

Kata-kata itu tidak memberi informasi apa pun ke model. Ganti dengan sumber cahaya yang konkret,
lensa yang konkret, jarak yang konkret.

## Menulis dialog yang tidak sinetron

- **Orang jarang menjawab langsung.** Pertanyaan dibalas pertanyaan, atau dibalas diam, atau
  dibalas hal lain. Jawaban lurus hanya dipakai saat mau terasa dingin.
- **Kalimat pendek.** Di layar vertikal, kalimat lebih dari dua belas kata terasa seperti pidato.
- **Tidak semua tokoh bicara.** Kalau ada lima orang di frame, dua saja yang bersuara.
- **Nama tidak disebut** kecuali ada alasan dramatis. Dalam percakapan nyata orang hampir tidak
  pernah memanggil nama lawan bicaranya.
- **Register lokal.** Bahasa Indonesia lisan Jakarta: "nggak", "kayak", "udah", "gue/aku"
  tergantung tokoh. Jangan bahasa Indonesia baku gaya pembaca berita kecuali tokohnya memang
  begitu.
- **Angka diucapkan sebagai kata.** "dua ribu sebelas", bukan "2011" — ini juga membantu AI video
  mengucapkannya benar.

## Rubrik — nilai sebelum setor ke user

Nilai 1–5 tiap baris. Semua harus ≥ 4, rata-rata ≥ 4,3. Yang kurang ditulis ulang, bukan
dibiarkan dengan catatan.

| Aspek | Pertanyaan |
|---|---|
| Hook | apakah ada alasan konkret untuk tidak scroll dalam tiga detik pertama? |
| Spesifik | adakah minimal satu detail yang tidak bisa dipakai di cerita lain? |
| Detail meleset | adakah satu hal janggal yang belum dijelaskan? |
| Dialog | kalau dibaca keras, terdengar seperti orang bicara atau seperti naskah? |
| Diam | adakah minimal satu beat tanpa dialog yang diberi durasi? |
| Tanam & bayar | adakah yang ditanam lebih awal dan dibayar di akhir? |
| Akhir | berhenti pada gerakan, bukan pada pose beku? |
| Konsisten | apakah hook, arc, set, dan alasan tokoh tidak ada yang bertentangan dengan premis? |
| Tanpa teks | apakah semua beat penting tersampaikan lewat gambar atau suara, tanpa tulisan yang harus dibaca? |

Dua baris terakhir bukan soal selera — keduanya ya atau tidak. Kalau jawabannya tidak, naskah
belum boleh disetor, berapa pun nilai baris lainnya.

Tulis skornya satu baris saat menyetor ke user, apa adanya. Kalau ada yang 3, katakan dan katakan
juga apa yang sudah kamu ubah.

## Saat user menolak

Kalau user bilang naskahnya kurang, jangan menambal satu kalimat. Kembali ke premis 3 baris dan
periksa baris mana yang lemah — hampir selalu baris kedua, si detail meleset. Naskah yang datar
biasanya naskah yang semua detailnya masuk akal.


<!-- Lampiran berkas: references/gaya-buah.md -->

# Gaya kartun buah 3D

Dibaca **hanya kalau look di `brief.md` adalah kartun buah** — user minta "drama buah", "karakter
buah", "style buah", "fruit drama", atau sejenisnya. Semua gerbang tetap sama. Berkas ini
menggantikan bagian rupa saja:

| Berkas | Yang digantikan oleh berkas ini |
|---|---|
| `cast.md` | enam hal wajib di bentuk panjang (kebangsaan, warna kulit, rambut, rahang) |
| `prompt-aset.md` | template sheet karakter, baris pembuka set plate dan plate properti |
| `prompt-video.md` | isi blok VIDEO STYLE & FORMAT, CRITICAL, dan CHARACTERS |

Yang lain — sebelas blok, LINES, peta referensi, CONTINUITY, larangan rasio — dipakai apa adanya.

Hasil jadinya ada di `assets/contoh/gaya-buah/`. **Lihat `pisang_sheet.png` dan `cuplikan_video.jpg`
sebelum menulis prompt**, supaya tahu rupa yang dituju. Prompt asli yang menghasilkannya ada di
`prompt-aset.md` di folder yang sama.

## Rupa yang dikunci — tujuh aturan

1. **Kepalanya buah utuh, bukan orang berkepala buah.** Satu buah asli, utuh, tidak dikupas, tidak
   dibelah. Kulitnya jalan terus di depan, samping, dan belakang. **Tidak ada area wajah.**
2. **Fitur menempel langsung di kulit buah:** dua mata kartun besar putih beriris cokelat tua,
   kelopak mata dari kulit buah yang sama, alis tebal cokelat tua atau hitam, hidung benjolan kecil
   sewarna kulit buah, mulut garis sederhana. Tidak ada telinga, rambut, rahang, atau dagu.
3. **Tanpa leher.** Buahnya duduk langsung di kerah baju.
4. **Badan orang dewasa, kepala besar** — kira-kira sepertiga tinggi badan. Tangan dan kaki sewarna
   dan sehalus kulit buahnya, lima jari.
5. **Baju manusia biasa** yang menjelaskan perannya. Tanpa tulisan atau logo.
6. **Tekstur buah realistis, fitur kartun, cahaya film.** Bukan foto, bukan ilustrasi datar.
7. **Kulit mulus.** Banyak penonton tripofobia; lihat bagian berikutnya.

### Kalimat yang merusak bentuk ini

Semuanya sudah pernah dicoba dan gagal. Jangan ditulis lagi.

| Kalimat di prompt | Yang keluar |
|---|---|
| `a human face grows out of the fruit`, `fruit-human`, `photorealistic` | manusia bersisik yang menyeramkan |
| `the front of the fruit is a smooth, lighter cartoon face`, `cheeks`, `blush` | anak kecil memakai tudung buah |
| `realistic adult proportions, six heads tall`, `neck` | manusia berleher panjang berkulit buah |
| `headset with a microphone` tanpa jumlah dan letak | mik dobel, atau mik lepas melayang di baju |

Untuk aksesori berbagian, tulis jumlah dan tempat menempelnya: `one headband, two round ear cups, one
single microphone boom attached to the ear cup`. Di prompt video: `his only pair, worn on his head,
nothing around his collar`.

## Memilih buah

Pilih dari dua hal: **sifat tokoh** dan **beda siluet serta warna** dengan tokoh lain. Dua buah
bulat berwarna mirip dalam satu adegan akan tertukar.

| Buah | Kesan | Status |
|---|---|---|
| Pisang | jangkung, gampang dibuat memelas atau licik | teruji |
| Pepaya | keibuan, hangat | teruji |
| Semangka | besar, mengancam, bos | teruji |
| Apel | tajam, cekatan | teruji |
| Manggis | tenang, misterius | teruji |
| Mangga, pir, jambu air, lemon, jeruk | — | belum diuji |

**Hindari karena tripofobia** — kulit berbintik, bersisik, berduri, atau berlubang rapat: salak,
stroberi, nanas, nangka, sirsak, durian, rambutan, buah naga, anggur bergerombol. Juga **buah
terbelah apa pun yang bijinya terlihat**, terutama pepaya. Kalau user tetap meminta salah satunya,
sebutkan risikonya sekali, lalu ikuti pilihannya.

## Bentuk blok di `cast.md`

**Bentuk panjang** — tiga paragraf, urutannya tetap: tokoh, `BODY`, `WARDROBE`.

```
THE CHARACTER: <NAMA>, a living <buah>, <peran> about <usia> years old. His head is one real,
whole, uncut <buah>, large, <bentuk khas buah>, sitting directly on the collar with no neck,
<tangkai atau daun di atas>. The peel is smooth and even, <warna>. The cartoon features sit
directly on the peel: two large white cartoon eyes with dark brown irises and eyelids made of the
same <warna> peel; two <tebal/tipis> dark brown eyebrows; one small rounded nose bump of the same
<warna> peel; one small simple closed mouth. Expression: <ekspresi dasar>. Everything else on the
fruit is plain smooth <warna> peel.
BODY: a <bangun badan> adult <man's/woman's> body, fruit head about one third of the total height.
Arms, hands and feet are the same smooth <warna>, five fingers on each hand.
WARDROBE: <per item, lengkap warna dan bahan, tanpa tulisan>.
```

Tokoh perempuan boleh ditambah `short eyelashes`. Usia tokoh selalu ditulis dan badannya selalu
`adult` — tanpa itu kepala besar membuat semua tokoh terbaca sebagai anak-anak.

**Bentuk pendek** — sebut buahnya, bukan kulit atau wajahnya:

```
<NAMA> [gambar_<nama>] — a living <buah>, <usia>, <wardrobe ringkas>, <aksi di scene ini>.
```

## Sheet karakter

**Jangkar gaya.** Supaya semua tokoh terlihat satu dunia, sheet baru dibuat dengan melampirkan satu
sheet yang sudah jadi sebagai acuan gaya. Untuk proyek baru, jangkarnya
`assets/contoh/gaya-buah/pisang_sheet.png`; salin ke folder proyek sebagai
`jangkar_gaya_buah.png`, lalu tulis di judul tiap prompt sheet: *Lampirkan:
`jangkar_gaya_buah.png`*.

````markdown
## Sheet karakter · <NAMA>
Simpan sebagai: `<nama>_sheet.png` → token `[gambar_<nama>]`
Lampirkan: `jangkar_gaya_buah.png`

```
Create a new character reference sheet of a DIFFERENT fruit character. Use the reference image only
for the render style, the eye and eyebrow design, the grey backdrop, the lighting and the
three-panel layout. Do not copy the banana, its clothes or its headset.

Three panels side by side. LEFT PANEL: close-up, fruit head and shoulders only, whole fruit inside
the frame, hands out of frame, mouth closed, eyes looking straight into the lens. MIDDLE PANEL: the
SAME character, full body head to feet, standing straight facing the camera, arms relaxed at the
sides. RIGHT PANEL: the SAME character, full body head to feet, seen from directly behind.

<bentuk panjang dari cast.md, disalin apa adanya — termasuk BODY dan WARDROBE>

A clean white sans-serif label reading <NAMA> printed in the lower left corner of the left panel.

The same character, the same fruit, the same clothing in all three panels.

Avoid: cut fruit, visible seeds, holes, dots, speckles, clusters, a lighter coloured face patch, an
opening in the peel, a person wearing a fruit hood, hat or costume, human skin, human head, jaw,
chin, ears, hair, banana, headset, missing head, different faces between panels, more than one
character per panel, patterned background, flat 2D illustration, extra text, watermark, logo.
```
````

- Tokohnya memang pisang? Ganti kalimat `Do not copy...` jadi `It is a different banana character:
  do not copy the clothes or the headset`, dan hapus `banana` dari Avoid.
- Tokohnya memakai headset? Hapus `headset` dari Avoid.
- **User tidak bisa melampirkan gambar?** Ganti paragraf pertama dengan:
  `Character reference sheet for a 3D animated drama where the characters are real fruits with
  cartoon eyes, noses and mouths. One continuous plain neutral grey seamless backdrop across all
  three panels. High-end 3D animated feature film render, realistic fruit texture, warm soft studio
  lighting, rich saturated colour.` Sheet pertama yang disetujui lalu jadi jangkar untuk sisanya.

**Ekspresi dasar ikut terbawa ke video.** Tulis ekspresi yang paling sering dipakai tokoh itu,
bukan ekspresi adegan paling dramatis.

## Set plate dan plate properti

Baris pembuka set plate, menggantikan `Photorealistic interior photograph`:

```
High-end 3D animated feature film render of an empty interior set, absolutely no people and no
characters in frame.
```

Lanjutannya sama dengan `prompt-aset.md`: blok set, sumber cahaya, lensa 24mm, horizon rata.
Tambahkan `fruit` ke daftar Avoid. Ruangannya ruangan manusia biasa — jangan ada hiasan bertema
buah; kontras itulah yang membuat ceritanya dianggap serius.

Foto tokoh di dalam bingkai (foto keluarga, foto almarhum) dibuat sebagai plate properti, dengan
sheet anggota keluarganya sebagai lampiran, supaya kemiripannya terlihat.

## Prompt video — blok yang berubah

**VIDEO STYLE & FORMAT.** Baris pertama tetap diawali durasi. Buang `accurate Indonesian skin
tones` dan kata `photorealistic`.

```
<N>-second scene of a 3D animated <genre> whose characters are living fruits. ONE continuous
<momen>, NOT a trailer, NOT a montage. High-end 3D animated feature film render with realistic
fruit textures and cinematic lighting. Played completely straight: small, quiet, human. NOT
slapstick, NOT horror.
```

**CRITICAL.** Selalu memuat kalimat-kalimat ini, setelah jumlah tokoh:

```
Every character keeps the exact fruit, eyes, eyebrows, nose, mouth and clothing of their reference
image in every shot; their expressions change fully with the scene. Each head is a whole, uncut,
smooth-skinned fruit with the features directly on the peel: never a human face, never human skin,
never a cut fruit. Each reference sheet shows ONE character from three sides, never three
characters; the printed names and grey studio of the sheets never appear. Only the speaking
character's mouth moves. No duplicated characters.
```

`their expressions change fully with the scene` wajib ada, supaya tokoh tidak terpaku pada ekspresi
sheet-nya — penipu yang sheet-nya sedih mudah terlihat sungguh-sungguh sedih.

**SHOT BREAKDOWN.** Titik potong memakai `cut at the collar`, bukan `collarbones` atau `chin`.
Ekspresi ditulis lewat mata, kelopak, alis, dan mulut — itu semua yang tokoh ini punya:
`the panic drains out of her face, her eyebrows settling level, her eyes calm and sharp`.

## Cerita

1. **Dramanya drama manusia.** Buah hanya pemerannya. Kalau ceritanya tidak menarik saat dimainkan
   orang, ganti ceritanya. Jangan membangun plot dari lelucon buah — busuk, dijus, dirujak —
   kecuali user memintanya.
2. **Peran harus terbaca dari shot pertama.** Penonton tidak mengenal wajah-wajah ini. Penipu
   terlihat menipu: tangisnya mati saat mik ditutup, lalu dia nyengir.
3. **Perasaan tokoh cocok dengan yang dia tahu.** Tokoh yang sudah sedih sejak muncul tidak bisa
   dipakai untuk kejutan.
4. **Kejutan harus terlihat, bukan dijelaskan.** Uji dengan satu pertanyaan: apakah penonton yang
   tidak membaca konsep tetap paham?
5. Selingkuh dengan tokoh perempuan sebagai bahan olok-olok adalah plot buah yang paling umum dan
   paling sering dikritik. Jangan ditawarkan sebagai ide pertama.

## Checklist tambahan gerbang 7

- [ ] Tidak ada kata `photorealistic`, `human face` (selain sebagai larangan), `skin tone`, `cheeks`,
      atau `neck` (selain `no neck`) di blok tokoh.
- [ ] Semua tokoh `uncut`, kulitnya `smooth`, dan usianya dewasa tertulis.
- [ ] Tidak ada dua tokoh dalam satu adegan yang warna dan siluetnya mirip.
- [ ] CRITICAL memuat `never a human face` dan `their expressions change fully with the scene`.

| Gejala di hasil user | Penyebab di teks |
|---|---|
| Tokoh seperti orang memakai tudung buah | ada area wajah, pipi, atau kulit yang lebih terang di blok tokoh |
| Tokoh seperti manusia bersisik atau bertopeng | `photorealistic`, `human`, atau proporsi dan leher manusia disebut |
| Tokoh terlihat seperti anak kecil | usia dan `adult body` tidak ditulis |
| Gaya antar tokoh berbeda | sheet dibuat tanpa jangkar gaya |
| Ekspresi sama sepanjang video | `their expressions change fully with the scene` tidak ada |


<!-- Lampiran berkas: references/konsep.md -->

# Konsep & naskah — gerbang 2 dan 4

## Bagian 1 · Konsep (gerbang 2)

### Logline

Satu kalimat. Rumus yang dipakai:

> **<tokoh dengan satu sifat konkret>** mengalami **<kejadian>** — **<pembalik yang penonton
> tahu tapi tokoh lain belum>**.

Contoh:
> Seorang teknisi AC dipermalukan di depan dua belas karyawan saat memperbaiki unit di ruang
> rapat — tiga hari sebelum perusahaan itu resmi berpindah ke namanya.

Yang bikin logline hidup adalah klausa ketiga: ketimpangan informasi. Penonton tahu sesuatu yang
tokoh di layar belum tahu. Itu yang membuat orang bertahan menonton.

### Premis 3 baris

Wajib tiga baris, tidak boleh lebih:

1. **Cerita** — apa yang terjadi, satu kalimat.
2. **Detail meleset** — satu hal kecil yang janggal dan belum dijelaskan. Ini yang bikin penonton
   curiga ada lapisan lain.
3. **Aturan tokoh** — satu hal yang tokoh utama selalu atau tidak pernah lakukan. Konsistensi ini
   yang membuat dia terasa seperti orang, bukan boneka plot.

Contoh baris 2: *dia tahu nama semua karyawan sebelum ada yang menyebutkannya.*
Contoh baris 3: *Rafa tidak pernah membela diri. Satu-satunya yang dia lakukan adalah mencatat.*

### Struktur per format

**MICRODRAMA SERI**
- Tiap episode: hook keras di detik-detik awal → satu beat → cliffhanger.
- Satu episode = satu perubahan keadaan saja. Jangan dua.
- Cliffhanger episode N adalah hook episode N+1. Tulis arc-nya supaya sambungan ini rapat.
- Episode terakhir menjawab pertanyaan yang ditanam di episode 1, bukan pertanyaan baru.

**SHORT MOVIE**
- Tiga babak. Babak 1 sampai sekitar seperempat durasi, babak 3 seperempat terakhir.
- Ada resolusi. Ini bedanya dengan microdrama — penonton tidak disuruh menunggu.
- Cold open boleh, tapi harus terbayar sebelum babak 3.

**SCENE / TRAILER TUNGGAL**
- Satu momen, satu lokasi, tanpa resolusi.
- Tidak perlu arc. Yang perlu: satu ketegangan yang jelas dan satu pembalik di akhir.
- Cocok juga dipakai untuk menguji look sebelum bikin seri penuh.

### Trope microdrama yang terbukti

Dipakai berulang karena bekerja, bukan karena malas. Yang bikin beda adalah **detail lokal dan
detail meleset**, bukan tropenya.

| Trope | Inti |
|---|---|
| Reborn revenge | tokoh mengulang hidup dengan ingatan utuh, membalas yang dulu menjatuhkannya |
| Hidden identity | tokoh berkuasa menyamar jadi orang kecil |
| Contract marriage | pernikahan transaksional yang berubah jadi sungguhan |
| Rags to riches | kenaikan derajat yang mendadak dan dilihat orang banyak |
| Long-lost heir | pewaris yang tidak tahu dirinya pewaris |
| Secret pregnancy | kehamilan yang disembunyikan dari pihak yang berkepentingan |
| Amnesiac comeback | tokoh kehilangan ingatan lalu kembali dengan kuasa |

Melokalkan trope jauh lebih kuat daripada menerjemahkannya. "Hidden identity" di Indonesia tidak
harus CEO menyamar jadi OB — bisa pemilik yang datang sebagai teknisi vendor, atau anak juragan
yang ikut antre BPJS.

### Arc untuk seri

Satu baris per episode, dua kolom: isi dan cliffhanger.

```markdown
| Ep | Isi | Cliffhanger |
|---|---|---|
| 1 | <satu perubahan keadaan> | <pertanyaan yang belum dijawab> |
```

Aturan arc:
- Episode 1 dan 2 memperbesar masalah, bukan menjelaskannya.
- Jangan menjawab pertanyaan besar sebelum sepertiga terakhir seri.
- Satu kejutan besar per seri sudah cukup. Dua membuat keduanya murah.

### Hook — selalu tawarkan tiga, dengan rumus berbeda

Jangan menulis tiga varian dari rumus yang sama. Pilih tiga dari daftar ini:

| Rumus | Bentuk |
|---|---|
| **Suara dulu** | layar menunjukkan detail kecil, kalimat kejam datang dari luar frame |
| **Pertanyaan terbuka** | gambar yang tidak masuk akal sampai dijelaskan belakangan |
| **Angka atau nama** | satu data spesifik yang membuat penonton menebak-nebak |
| **Hening** | tidak ada musik, tidak ada dialog, hanya satu gerakan |
| **Pembalik langsung** | kalimat terakhir adegan diletakkan di detik pertama |

Hook microdrama bekerja di detik-detik pertama. Hook short movie boleh bernapas, tapi tetap harus
menanam pertanyaan sebelum seperempat pertama lewat.

### Cliffhanger

Bukan sekadar memotong di tengah. Yang bekerja:
- **Informasi baru yang membalik arti adegan tadi** — paling kuat.
- **Orang yang tidak seharusnya ada muncul di frame.**
- **Benda yang terlihat sekilas dan penonton paham duluan.**

Yang tidak bekerja: tokoh terdiam dramatis, pintu terbuka tanpa isi, teriakan tanpa sebab.

### Beat tanpa teks

**Tidak ada beat penting yang boleh bergantung pada tulisan yang harus dibaca penonton** — nama
di label paket, pesan di layar HP, papan nama, surat, judul berita. Dua alasannya:
1. Prompt video melarang teks di layar.
2. AI video tidak bisa diandalkan merender tulisan; yang keluar biasanya huruf acak.

Terjemahkan ke gambar atau suara:

| Beat yang bergantung pada teks | Versi visual / audio |
|---|---|
| Nama tokoh tertulis di label paket | foto berbingkai tokoh itu waktu kecil |
| Pesan ancaman di layar HP | nada dering khusus, lalu tokoh membalik HP-nya ke bawah |
| Surat PHK di meja | kotak kardus berisi barang-barang meja, sudah dikemas |
| Notifikasi aplikasi | suara notifikasi yang diucapkan dari luar frame |

### Konsistensi

Sebelum setor konsep, baca premis 3 baris lalu periksa: apakah ada hook, baris arc, atau alasan
tokoh yang bertentangan dengannya? Contoh yang pernah lolos: premis "paket kemarin selalu sudah
hilang dari teras", hook "close-up tumpukan kardus di teras". Keduanya tidak mungkin benar
bersamaan. Pemeriksaan ini diulang di gerbang 3 (set) dan gerbang 4 (naskah).

## Bagian 2 · Naskah + shot list (gerbang 4)

### Urutan menulis

1. Tulis dialognya dulu sebagai cerita yang bisa dibaca orang. Kalau dibaca tanpa gambar dan
   terasa datar, gambarnya tidak akan menolong.
2. Baru pecah jadi shot.

### Bentuk dialog di `naskah.md`

```markdown
**s03** · BU DIAN *(dingin, jelas, tanpa menaikkan suara)*
"Orang kayak kamu nggak akan pernah duduk di kursi ini."

**s04** · RAFA — tidak menjawab. Menurunkan kunci inggris pelan.
```

Baris tanpa dialog tetap diberi nomor shot. Diam adalah beat, bukan kekosongan.

### Bentuk shot list

```markdown
| Shot | Durasi | Set | Siapa | Ukuran | Posisi kamera | Gerak kamera | Pembuka (sudah bergerak) | Dialog |
|---|---|---|---|---|---|---|---|---|
| s01 | 3.2 s | Ruang rapat | tangan Rafa | ECU insert | rendah, samping tangga | statis | kunci inggris sedang diturunkan | Bu Dian (off) |
| s02 | 3.8 s | Ruang rapat | staf, Bu Dian | WIDE | ujung jauh meja | slow push-in | Bu Dian sedang berbalik ke ruangan | — |
```

Aturan shot list:
- **Jangan dua shot berurutan dari posisi yang sama.** Ini yang membedakan hasil yang terasa
  difilmkan dari hasil yang terasa dibuat AI.
- **Tiap shot dibuka dalam gerakan.** Kolom *Pembuka* diisi aksi yang sudah berjalan di detik
  pertama shot itu — melangkah, menoleh, meraih, kamera yang sudah bergerak. Kolom yang berisi
  "berdiri" atau "diam" adalah tanda shot itu akan terasa kaku.
- **Gerak kamera mengikuti aksi**: travelling untuk orang berjalan, handheld untuk kontak fisik,
  slow push-in hanya saat kalimat mendarat, statis hanya untuk insert. Lihat tabelnya di
  `references/prompt-video.md` bagian CAMERA.
- **Durasi tidak sama rata.** Konfrontasi 1,5–4 detik per shot, insert 1–1,5 detik, shot
  berdialog sepanjang kalimatnya plus sedikit. Durasi boleh satu desimal.
- Selingi ukuran: setelah dua close-up, kasih satu wide supaya penonton ingat ruangannya.
- Shot tanpa tokoh utama itu sehat — tangan, benda, ruang kosong, orang lain yang bereaksi.
- Durasi dijumlah dan dicocokkan ke `brief.md`. Kalau lewat, lapor ke user dan tawarkan shot mana
  yang dipotong.
- **Blocking menentukan set.** Kalau tokoh harus masuk lewat pintu dapur dan `set.md` tidak punya
  pintu dapur, tambahkan ke blok set — penambahan saja, sebelum prompt ditulis — dan catat sebagai
  revisi di `set.md`. Mengubah atau menghapus bagian set yang sudah disetujui tetap harus lewat
  persetujuan user.

### Shot berisiko untuk AI video

Model AI video tidak sama kuat dalam multishot. Yang lemah membuat plot hole di logika ruang:
tokoh pindah ke sisi pintu yang salah, benda hilang setelah potongan, wajah muncul di tempat
yang tidak masuk akal. Faktor di bawah ini ketahuan dari uji generate sungguhan. Tiap faktor
menambah risiko, dan faktor yang menumpuk dalam satu generate saling memperburuk.

| Faktor | Yang sering terjadi | Kalau tetap dipakai | Alternatif lebih aman |
|---|---|---|---|
| Tempat yang sama dari dua sisi (dalam dan luar pintu) dalam satu generate | tokoh bocor ke sisi lain, kamera di sisi yang salah | peta referensi + tag lokasi + posisi tokoh di CONTINUITY (`prompt-video.md`) | satu sisi per generate |
| Shot lewat celah, kaca, jendela, lubang kunci | wajah atau kepala muncul di frame, kaca jadi bening, pintu terbuka | tulis hanya yang terlihat, tanpa kata orang | shot biasa di dalam ruangan, atau sisipan benda |
| Sudut yang tidak ada di plate (sudut balik, dari dalam ke luar) | kembali ke komposisi plate, atau kamera ditaruh di sisi yang salah | letak kamera dan apa yang di belakang tokoh, sekali saja | sudut yang dekat dengan plate; atau plate dikomposisi dari sudut itu (`prompt-aset.md`) |
| Ketiadaan benda yang harus terbaca (bekas, petak bersih di debu) | dirender jadi benda — lempengan, keset, tambalan | permukaan rata, `not an object`, tanpa kata kontras | beat lewat benda yang ada atau reaksi tokoh |
| Benda yang harus bertahan antar potongan (kendaraan, paket, gerbang terbuka) | hilang, dobel, atau pindah tempat | butir CONTINUITY per benda, maksimal tiga | kurangi bendanya; yang tidak penting dibiarkan keluar frame |
| Close-up tanpa wajah (tangan, benda) di dekat momen dialog | model menyisipkan baris dialog di luar layar | jumlah baris dan letaknya di LANGUAGE — **tidak dijamin**; teks tidak bisa mengunci ini sepenuhnya | wajah pembicara terlihat di shot tempat dialognya |
| Banyak shot dalam satu generate | semua faktor di atas berlipat; shot terakhir bisa dipendekkan | jendela waktu per shot dan per baris dialog yang konsisten (`prompt-video.md`) | adegan dua orang di satu ruangan kuat dengan 6–10 shot pendek; adegan yang sudah memuat faktor ruang di atas: lebih sedikit shot |

Cara memakainya di gerbang 4:
1. Setelah shot list jadi, tandai shot yang memuat faktor di atas. Tulis di bagian **Shot
   berisiko** di `naskah.md`.
2. Laporkan ke user **bersama** permintaan persetujuan shot list: shot mana, faktor apa, dan
   alternatifnya.
3. **User yang memutuskan.** Shot berisiko boleh dipertahankan — misalnya karena beat-nya
   penting, atau karena user memang sedang menguji kemampuan multishot sebuah model. Jangan
   diam-diam mengganti shot, dan jangan menolak menulisnya.

Adegan dua orang bicara di satu ruangan hampir tidak memuat faktor mana pun. Adegan pengintaian
lewat pintu, kendaraan yang datang dan pergi, atau barang yang ditinggal memuat banyak.

### Memecah episode jadi scene untuk prompt video

Satu blok prompt video = **satu scene** = **satu kali generate**.

**Batas keras: 4–45 detik per scene.** Di luar rentang itu, prompt tidak bisa dipakai. Angka 45
adalah batas AI video yang paling panjang; **banyak yang berhenti di 30 detik**. Jadi untuk scene di
atas 30 detik, sebutkan ke user bahwa AI video-nya harus menerima durasi itu. Kalau user belum tahu
atau batasnya lebih pendek, pecah jadi scene maksimal 30 detik.

Cara memecah:
1. **Pindah lokasi selalu berarti scene baru**, berapa pun durasinya.
2. Di satu lokasi yang panjangnya lebih dari 45 detik, pecah di **jeda alami** — akhir satu
   pertukaran dialog, diam yang panjang, tokoh masuk atau keluar, lompatan waktu.
3. **Jangan pernah memecah di tengah dialog** atau di tengah satu gerakan.
4. Kalau ada potongan di bawah 4 detik, gabungkan ke scene sebelah atau panjangkan dengan beat
   yang memang berguna — bukan dengan mengisi kekosongan.

Pembagian mengikuti alur cerita, bukan dibagi rata:

| Episode | Pembagian yang mungkin | Tidak boleh |
|---|---|---|
| 30 s, satu lokasi | 30 | — |
| 30 s, dua lokasi | 14 + 16 | 27 + 3 — 3 di bawah batas |
| 45 s, satu momen utuh | 45 · 20 + 25 | 42 + 3 — 3 di bawah batas |
| 60 s | 30 + 30 · 20 + 20 + 20 · 25 + 35 | 50 + 10 — 50 melewati batas |
| 90 s | 30 + 30 + 30 · 45 + 45 · 18 + 24 + 28 + 20 | 60 + 30 — 60 melewati batas |

Tiap scene di-generate terpisah, lalu disambung berurutan di editor. Karena itu timecode di dalam
tiap prompt **selalu mulai dari 00:00**.


<!-- Lampiran berkas: references/prompt-aset.md -->

# Prompt aset — gerbang 5

Keluaran gerbang ini: `epNN/prompt-aset.md`, berisi prompt untuk AI gambar. Satu judul markdown +
satu blok prompt per aset. Judul ada **di luar** blok, karena judul untuk manusia dan tidak boleh
ikut ter-copy.

Tiap aset dibuat **sekali per seri**. Karena itu `epNN/prompt-aset.md` hanya berisi aset yang
**baru muncul di episode itu**, ditambah satu baris di atas untuk yang dipakai ulang:

```markdown
Pakai ulang dari ep 01, jangan generate ulang: `adit_sheet.png`, `ruang_tengah_plate.png`.

Aset baru di episode ini: IBU.
```

Aset yang baru dibutuhkan di episode belakangan ditulis di episode tempat ia pertama muncul —
termasuk set yang hanya terlihat sekilas, misalnya ruangan yang diintip lewat celah pintu.

**Look kartun buah?** Pakai template sheet dan pembuka plate di `gaya-buah.md`. Template di bawah
menghasilkan orang sungguhan.

## Sheet karakter — tiga panel

Susunan sudah dikunci dan tidak diubah: **close-up di kiri, badan depan di tengah, badan belakang
di kanan, nama tokoh tercetak di gambar.**

````markdown
## Sheet karakter · RAFA
Simpan sebagai: `rafa_sheet.png` → token `[gambar_rafa]`

```
Character reference sheet for film production. Three panels side by side, separated by
thin subtle vertical gaps. One continuous neutral dark grey seamless studio backdrop
across all three panels. Soft even studio lighting, photorealistic cinematic
photography, 35mm film look, fine grain, muted desaturated colour.

LEFT PANEL: tight close-up portrait, head and shoulders only, neutral expression, mouth
closed, eyes looking straight into the lens, sharp focus on the eyes.

MIDDLE PANEL: the SAME person, full body head to feet, standing straight facing the
camera, head and face fully visible, arms relaxed at the sides, feet together, neutral
expression.

RIGHT PANEL: the SAME person, full body head to feet, standing straight seen from
directly behind, head fully visible, arms relaxed at the sides, showing the back of the
clothing.

THE PERSON: <bentuk panjang dari cast.md, disalin apa adanya>

WARDROBE: <baris WARDROBE dari cast.md, disalin apa adanya>

A clean white sans-serif label reading RAFA printed in the lower left corner of the left
panel.

The same person, the same face, the same clothing in all three panels. Photorealistic,
not illustration.

Avoid: more than one person per panel, different faces between panels, missing head,
patterned or gradient background, hard shadows, dramatic camera angles, extra text,
watermark, logo.
```
````

### Yang tidak boleh diubah

- **Urutan panel.** Close-up kiri, depan tengah, belakang kanan.
- **Label nama.** Tanpa nama tercetak, sheet tertukar saat dilampirkan — dan itu kesalahan yang
  paling mahal, karena baru ketahuan setelah semua klip jadi.
- **`missing head` di daftar Avoid.** Model gambar punya kecenderungan menghasilkan panel badan
  tanpa kepala kalau fokusnya ke pakaian. Baris ini mencegahnya.
- **`different faces between panels` di daftar Avoid.** Seluruh gunanya sheet ini adalah tiga
  panel menampilkan orang yang sama.
- **Latar abu netral polos.** Latar berpola membuat model ikut memakainya sebagai konteks saat
  sheet dipakai jadi referensi video.

### Yang boleh disesuaikan

- Ekspresi di panel kiri, kalau tokohnya memang punya ekspresi khas. Tetap mulut tertutup.
- Properti di tangan, kalau itu bagian dari identitas tokoh — kunci inggris, map, tongkat. Ganti
  frasa `arms relaxed at the sides` di panel tengah dan kanan, misalnya:
  `left arm relaxed at her side, right hand resting on the walking cane`.
- Rasio gambar. 16:9 nyaman untuk tiga panel. Lebih sempit dari 3:2 bikin panel badan terlalu kecil.

## Set plate

Satu per lokasi. **Tanpa orang sama sekali** — plate ini acuan ruang, bukan adegan.

````markdown
## Set plate · Ruang rapat
Simpan sebagai: `ruang_rapat_plate.png` → token `[gambar_ruang_rapat]`

```
Photorealistic interior photograph, absolutely no people in frame.

<blok set dari set.md, disalin apa adanya>

Midday, hard daylight entering from the left. 24mm lens, eye height, level horizon,
straight-on composition.

Avoid: people, text, signage, extra furniture, coloured practical lights, lens flare,
watermark.
```
````

Catatan soal lensa: pakai lensa lebar (24mm) dan horizon rata supaya seluruh ruang terbaca. Plate
ini bukan shot sinematik — tugasnya memberi tahu model bentuk ruangannya, bukan gayanya.

**Pilih sudut plate dari shot wide terpenting.** Sebagian model memperlakukan plate sebagai
pandangan kamera: shot wide kembali ke komposisi plate walau teks meminta sudut lain. Di satu uji,
motor yang diminta parkir di gang terus muncul di dalam pagar, mengikuti susunan plate teras.
Jadi kalau shot wide terpenting diambil dari seberang gang, ambil plate dari seberang gang juga.
Kalau sudut itu tidak tertulis di shot list, pakai straight-on biasa.

Lokasi luar ruang memakai `Photorealistic exterior photograph`. Tambahkan ke daftar Avoid benda
yang **memang tidak boleh ada di plate** walau nanti muncul di adegan — misalnya `packages` dan
`footprints in the dust` untuk teras yang di ceritanya selalu kosong dan berdebu. Plate adalah
keadaan dasar ruang; benda yang dibawa tokoh masuk ditulis di prompt video, bukan di plate.

## Plate properti

Hanya untuk properti **berpelat** (lihat `cast.md` bagian Properti). Properti teks saja tidak
butuh prompt di sini.

````markdown
## Plate properti · Motor
Simpan sebagai: `motor_plate.png` → token `[gambar_motor]`

```
Photorealistic reference photograph of a single vehicle, absolutely no people.

<blok properti dari set.md, disalin apa adanya>

Plain neutral grey seamless studio backdrop, soft even studio lighting. Three-quarter
front view from the right side so the scuffed panel is visible, 35mm lens, eye height,
the whole scooter in frame with space around it.

Avoid: people, rider, helmet on the seat, text, logos, brand names, licence plate
numbers, extra accessories, watermark.
```
````

Latar abu polos seperti sheet karakter, bukan di lokasi. Pilih sudut pandang yang menampilkan ciri
uniknya — goresan, penyok, warna yang pudar sebelah.

## Sheet varian wardrobe

Kalau tokoh ganti baju, buat sheet terpisah dengan token berbeda (`[gambar_rafa_b]`). Isi prompt
sama persis, hanya baris `WARDROBE` dan label nama yang berubah — label jadi `RAFA B` supaya tidak
tertukar dengan sheet aslinya.

## Catatan untuk user saat menyerahkan

Tulis satu baris di atas daftar prompt:

> Generate aset ini dulu di AI gambar mana pun. Simpan dengan nama berkas yang tertulis di tiap
> judul, karena nama itu yang dipakai sebagai token di prompt video.

Jangan menyebut model gambar tertentu. User bebas memilih.


<!-- Lampiran berkas: references/prompt-video.md -->

# Prompt video — gerbang 6

Berkas terpenting di skill ini. Keluarannya `epNN/prompt-video.md`.

## Batas durasi

**Satu blok prompt = satu kali generate = 4–45 detik.** Banyak AI video berhenti di 30 detik; scene
di atas 30 detik hanya untuk AI video yang menerimanya. Pembagian episode jadi scene dikerjakan di gerbang 4 — lihat
`konsep.md` bagian pemecahan scene. Di gerbang ini, tiap blok tinggal mengikuti pembagian itu.

## Bentuk berkas

Satu judul markdown + satu blok prompt, **per scene**. Judul dan catatan referensi ada di luar
blok karena itu untuk manusia; yang di dalam blok adalah satu-satunya yang di-copy user.

````markdown
## Scene 1 · Ruang rapat · 30 detik
Lampirkan: `rafa_sheet.png`, `bu_dian_sheet.png`, `ruang_rapat_plate.png`

```
VIDEO STYLE & FORMAT
...
```

## Scene 2 · Basement parkir · 25 detik
Lampirkan: `rafa_sheet.png`, `basement_plate.png`

```
VIDEO STYLE & FORMAT
...
```
````

**Jangan pernah menulis header seperti `=== PROMPT VIDEO · EP01 · SCENE 1 ===` di dalam blok.**
Model tidak memahaminya dan bisa membacanya sebagai bagian adegan — misalnya menampilkan teks itu
di layar.

## Pengambilan gambar yang hidup — delapan prinsip

Hasil yang terasa kaku hampir selalu punya penyebab yang sama di teks: kamera dikunci di tripod
sepanjang scene, tiap shot dimulai dari tokoh yang berdiri diam, shot-nya panjang dan sama rata,
dan tokoh tidak punya tujuan selain menunggu giliran bicara. Delapan prinsip ini membalik semuanya.
Contoh di berkas ini memakai adegan bengkel porselen: kolektor membalik vas, menemukan capnya, lalu
mendorong anak pemilik bengkel ke depan semua orang.

| # | Prinsip | Ditulis di | Bentuknya di prompt |
|---|---|---|---|
| 1 | **Tiap shot dibuka dalam gerakan** — orang sudah setengah melangkah, setengah menoleh, setengah meraih, atau kamera sudah bergerak. Tidak ada shot yang dimulai dari pose. | CAMERA, MOVEMENT NOTE, tiap baris SHOT | `Every shot opens in motion`; `Opening: Mr. Huang mid-stride from the door...` |
| 2 | **Gerak kamera mengikuti aksi**, bukan satu jenis untuk semua shot | CAMERA, tiap baris SHOT | travelling untuk orang berjalan, handheld untuk kontak fisik, slow push-in hanya saat kalimat mendarat, static hanya untuk insert |
| 3 | **Shot pendek dan tidak sama panjang** | SHOT BREAKDOWN | konfrontasi 1,2–4 detik per shot; insert 1–1,5 detik; close-up dialog sepanjang kalimatnya plus sedikit |
| 4 | **Tiap shot menyebut ukuran, titik potong frame, sisi, tinggi kamera, dan gerak** | tiap baris SHOT | `CLOSE, cut at the collarbones, three-quarter, slightly low, slow push-in` |
| 5 | **Orang lain di frame ditulis lembut beserta letaknya** — ruang terasa berlapis | tiap baris SHOT | `Mei soft beside it; Kai soft a step from her` |
| 6 | **Eyeline ke tepi frame, tidak pernah ke lensa** | CAMERA, baris SHOT | `his eyes on Master Fang off the left edge` |
| 7 | **Tiap tokoh punya tujuan dan kualitas** — aktingnya punya arah | MOVEMENT NOTE | `Kai is out to slip away unseen, with persistence.` |
| 8 | **Dialog punya jendela waktu sendiri** — shot cukup mencatat kapan suara mulai | LANGUAGE, LINES di SHOT BREAKDOWN | `his voice begins at 5.9s and ends at 9.4s`; `S4 (5.9-7.9s) MR. HUANG to MASTER FANG, ...: "..."` |

Prinsip 1 yang paling besar pengaruhnya. Model video mulai menggerakkan apa yang sudah bergerak di
frame pertama; tokoh yang dideskripsikan "standing" akan berdiri, menunggu, lalu baru bergerak —
dan di situlah rasa kakunya.

**Look kartun buah?** Isi VIDEO STYLE & FORMAT, CRITICAL, dan CHARACTERS mengikuti `gaya-buah.md`.
Sisanya sama.

## Sebelas blok, berurutan

Urutannya disengaja: semua aturan dulu, baru adegan. Model membaca bagian atas sebagai batasan
untuk seluruh klip.

Ada satu blok **opsional**, `CONTINUITY`, yang kalau dipakai ditulis di antara `LOCATION` dan
`AUDIO`. Kapan dipakai — lihat bagiannya di bawah.

### 1 · VIDEO STYLE & FORMAT

Menetapkan jenis tontonan, panjang, tempo, gaya akting, dan look. Wajib memuat penegasan bahwa ini
**satu cerita berkelanjutan yang diliput dari banyak sudut**, bukan trailer dan bukan montase —
tanpa itu, model memotong jadi potongan-potongan tak nyambung.

```
VIDEO STYLE & FORMAT
30-second scene in the style of a modern Indonesian short drama. ONE continuous
confrontation — a single unbroken moment in one room, NOT a trailer, NOT a montage —
covered like a real film: cut between MULTIPLE camera positions, angles changing every
few seconds while the moment flows continuously. Slow, heavy pacing with real silence
between lines. Naturalistic acting, underplayed, never theatrical. Look: cold filmic
colour grading, crushed blacks, fine film grain, shallow depth of field, accurate
Indonesian skin tones. NOT sinetron, NO dramatic zooms, NO rapid cutting, dialogue
never rushed.
```

Durasi **tetap disebut** di sini, karena timecode di `SHOT BREAKDOWN` tidak berarti tanpanya.

`Slow, heavy pacing` di contoh ini cocok untuk konfrontasi yang sunyi. Untuk konfrontasi yang
menekan, tulis tempo potongannya: `Tight, pressing cutting; every shot opens in motion.` Tempo yang
sama diulang sekali lagi di baris `Pace:` di MOVEMENT NOTE.
Rasio **tidak** disebut, termasuk kata `vertical` dan `horizontal`.

Baris `NOT ...` di akhir penting. Sebut yang khas dan harus dihindari — untuk konteks Indonesia,
`NOT sinetron` menahan model dari zoom mendadak dan akting berlebihan.

Sebut juga **genre yang bukan**, kalau premisnya bisa disalahbaca. Rumah kosong, orang mengintip
lewat celah pintu, perempuan tua yang muncul diam-diam — model akan membacanya sebagai horor
kecuali dilarang: `This is a quiet family drama, NOT horror and NOT a thriller.`

### 2 · LANGUAGE

Blok yang paling sering dilupakan dan paling menentukan apakah dialognya keluar benar.

```
LANGUAGE
All spoken dialogue in INDONESIAN (Bahasa Indonesia), neutral spoken form — not formal
news-reader Indonesian. Speak the lines exactly as written in the breakdown below: do not
translate them, do not paraphrase them, do not invent extra lines. Only the words inside
double quotation marks are ever spoken aloud; every voice direction and every other word
of this text stays silent. Mr. Huang speaks aloud 4 times between 5.9s and 18.0s and never
again; he is silent before 5.9s and from 18.0s to the end. Mei, Kai, Master Fang and the
three craftsmen never speak in this clip. Numbers are spoken as Indonesian words. No
English words. No subtitles, no captions, no on-screen text of any kind burned into the
frame. Character names are never spoken aloud unless they appear inside the quotation
marks.
```

Delapan hal yang wajib ada:
1. Bahasa apa, ditulis kapital.
2. Register — lisan atau baku, daerah mana.
3. **Ucapkan persis seperti tertulis** — jangan terjemahkan, jangan parafrase, jangan tambah baris.
4. **Hanya kata di dalam tanda kutip yang diucapkan** — arahan suara dan teks lain tetap diam.
   Tanpa kalimat ini, model kadang mengucapkan arahan seperti "calm low voice".
5. **Hitungan bicara per tokoh**: berapa kali, di jendela detik berapa, dan bahwa di luar jendela
   itu dia diam. Lalu satu kalimat untuk semua tokoh yang **tidak pernah** bicara di klip ini.
6. Angka diucapkan sebagai kata.
7. Tidak ada subtitle, caption, atau teks di layar.
8. Nama tokoh tidak diucapkan kecuali memang ada di dalam tanda kutip.

Nomor 7 adalah satu-satunya tempat kata "subtitle" boleh muncul di seluruh skill ini, dan justru
sebagai larangan.

**Scene tanpa dialog** tetap memakai blok ini, dengan bentuk lain:

```
LANGUAGE
This scene has NO spoken dialogue — no voices, no narration, no inner monologue, no
whispering. No subtitles, no captions, no on-screen text of any kind burned into the
frame.
```

Tanpa blok ini, sebagian model menambahkan narasi atau gumaman sendiri.

Kalau ada suara yang bukan tokoh — notifikasi aplikasi, pengumuman, radio — sebut di sini siapa
saja yang bersuara, dan tulis barisnya di `SHOT BREAKDOWN` seperti dialog biasa:
`PHONE VOICE (off-screen, flat, synthetic): "Pesanan baru. Alamat yang sama."`

### 3 · OPTICS

Lensa dasar untuk scene, lalu aturan lensa per ukuran shot — supaya baris SHOT tidak perlu
mengulang milimeter. Lensa ditulis di baris SHOT hanya kalau satu shot menyimpang dari aturan itu.
Komposisi dan karakter lensa juga ditulis di sini, sekali.

```
OPTICS
Base 35mm spherical at T2.0 — natural perspective, SHALLOW depth of field so whoever is
not the subject of the shot falls soft. The lens follows the shot size: wide and medium on
35mm, close on 50mm, extreme close inserts on 85mm. Framed on the rule of thirds, with a
light anamorphic character — softly oval out-of-focus highlights in the background — and
a fine 35mm film grain. No wide-angle distortion, no fisheye, no zoom moves.
```

`light anamorphic character` dan `rule of thirds` adalah pilihan look, bukan kewajiban — pakai kalau
cocok dengan look di `brief.md`.

Panduan lensa:

| Lensa | FOV | Rasa |
|---|---|---|
| 24mm | ~74° | ruang terasa luas, tokoh kecil di dalamnya, perspektif melebar |
| 35mm | ~54° | perspektif natural, lensa serba guna untuk adegan dialog |
| 50mm | ~40° | netral, dekat dengan penglihatan mata |
| 85mm | ~24° | wajah terisolasi, latar lembut |
| 135mm | ~15° | kompresi kuat, jarak emosional |
| 200mm | ~12° | kompresi berat, latar hampir rata, terasa mengintip |

Sebutkan juga bukaan (T2.0, T2.8) kalau kedalaman ruang penting.

### 4 · CAMERA

Aturan gerak: shot dibuka dalam gerakan, perpindahan posisi, gerak kamera per jenis aksi, dan
eyeline.

```
CAMERA
Every shot opens in motion — someone already mid-step, mid-turn or mid-reach, or the camera
already travelling; no shot starts from a posed stand. Every cut moves to a DIFFERENT
physical position — travelling back ahead of Mr. Huang, three-quarter and slightly low at
the crate, low under the vase, beside the shards, over Kai's shoulder, front on Master
Fang. Never two consecutive shots from the same position. Movement follows the action:
travelling with whoever walks, handheld only for physical contact, a slow push-in only
where a line lands, static only for inserts. Eyelines go to someone off the frame edge,
never into the lens. No orbit, no crane, no slow-motion.
```

Empat hal yang wajib ada:
1. **`Every shot opens in motion`** — dan sebutkan bentuknya: orang yang sudah bergerak, atau
   kamera yang sudah bergerak.
2. Daftar posisi fisik yang dipakai, dan kalimat **`Never two consecutive shots from the same
   position`**.
3. **Peta gerak kamera per jenis aksi** — bukan satu jenis gerak untuk semua shot:

   | Aksi di shot | Gerak kamera |
   |---|---|
   | tokoh berjalan atau menyeberang ruang | `travelling back ahead of him`, `travelling alongside`, `following behind` |
   | kontak fisik — mendorong, mencengkeram, merebut | `handheld` |
   | kalimat yang mendarat, keputusan, sadar sesuatu | `slow push-in` |
   | benda, tangan, detail — insert | `static` |
   | tokoh mengangkat atau menurunkan benda | `tilt up with`, `tilt down with` |
   | dua tokoh berhadapan | `over <nama>'s shoulder`, berganti sisi di shot berikutnya |

4. **Eyeline**: tokoh menatap seseorang di luar tepi frame, tidak pernah ke lensa.

Yang membuat kaku dan sudah dibuang dari bentuk lama: `Movement is limited to very slow pushes on a
dolly; no handheld` dan `Locked-off tripod shots` untuk seluruh scene. Scene yang memang sunyi tetap
boleh tenang — tulis `slow` di gerakannya — tapi tiap shot tetap dibuka dalam gerakan: tangan yang
sedang bergerak, debu yang sedang melayang, kamera yang sedang mendekat.

### 5 · LIGHTING

Bukan kata sifat. Sebutkan sumbernya, arahnya, suhu warnanya, kontrasnya.

```
LIGHTING
Single hard key: midday sun through the full-height glass wall camera-left, undiffused —
a hot white edge down the left side of every face. The ceiling fluorescent panels are OFF
because the air-conditioner is being serviced, so the right side of each face falls into
true negative fill, deep and uncorrected. Cool daylight field at 5600K; the only warm
note is one amber desk lamp at the far end of the table. Low-key, high contrast, never
flat front light. The grey marble floor bounces a thin cold sheen up onto chins.
```

Lima hal yang wajib ada:
1. **Sumber** — matahari lewat jendela, fluorescent plafon, lampu meja, layar HP, lampu jalan.
2. **Arah** — camera-left, dari atas, dari belakang, dari bawah.
3. **Suhu warna** — 3200K hangat, 5600K siang, cyan-teal dingin.
4. **Kontras dan negative fill** — low-key atau high-key, sisi gelap dibiarkan atau diisi.
5. **Satu aksen warna tunggal** — satu lampu hangat di lautan dingin, atau sebaliknya. Ini yang
   bikin frame terasa dirancang.

`dramatic lighting` tanpa menyebut sumber tidak memberi informasi apa pun ke model. Jangan dipakai.

Pembuka yang efektif: **`People and set are lit only by this place's named sources:`** lalu daftar
sumbernya — jendela kisi kayu di dinding kanan, matahari pagi yang miring ke lantai batu, dua lampu
email hangat di atas meja kerja kiri. Kata *only* menahan model dari menambah lampu studio yang
tidak ada di ruangan.

### 6 · CRITICAL

Aturan konsistensi. Selalu ada, kalimatnya hampir selalu sama.

```
CRITICAL
TWO speaking characters plus twelve silent background staff. Every character keeps the
exact face, hairstyle and clothing from their reference images in every shot. No face
swapping, no morphing, no duplicated faces, no extra people appearing or vanishing
between cuts. Accurate Indonesian lip-sync — only the speaking character's mouth moves;
everyone else keeps their mouth closed while their body keeps moving with intention.
```

Jangan tulis `everyone else stays still` — kalimat itu membekukan semua orang yang tidak bicara, dan
hasilnya kaku. Yang dikunci cukup mulutnya.

Sebut jumlah tokoh bicara dan jumlah figuran secara eksplisit. Model cenderung menambah orang
antar potongan kalau jumlahnya tidak dikunci. Kalau hanya satu tokoh, tulis `ONE character only.
Nobody else appears at any point` — lorong dan jalan yang mestinya sepi sering diisi orang lewat.

Benda berlayar — HP, laptop, TV — tulis `screen always angled away from camera, no readable
screen`. Layar yang menghadap kamera akan diisi tulisan acak.

### 7 · CHARACTERS

Bentuk pendek dari `cast.md`, satu baris per tokoh, dengan token gambar.

```
CHARACTERS (from reference images)
RAFA [gambar_rafa] — 28, dark navy technician uniform, sleeves rolled to the forearm,
name patch on the right chest, up a step-ladder holding a wrench.
BU DIAN [gambar_bu_dian] — 45, cream blazer over a white blouse, hair in a tight bun,
thin metal-framed glasses, standing with her arms folded.
BACKGROUND — twelve office staff in muted office wear, seated, silent, none featured.
```

Deskripsi fisik lengkap tidak diulang di sini. Gambar referensi yang mengunci wajah.

### 8 · LOCATION

```
LOCATION (from references)
The meeting room [gambar_ruang_rapat] — High-floor Jakarta office meeting room. One
full-height glass wall onto layered towers. Long wood table, twelve black mesh chairs.
Grey marble floor. One ceiling cassette air-conditioner with its access panel hanging open.
```

Blok set dari `set.md` disalin **apa adanya** setelah tanda pisah — jangan diringkas.

**Properti** ditulis di blok ini juga, setelah lokasinya. Properti berpelat memakai token,
properti teks saja tidak:

```
Adit's scooter [gambar_motor] — Dusty black automatic scooter with a small black top box
behind the seat, a scuffed right side panel, no logos or lettering anywhere, licence
plate blank.
The package — small brown cardboard box, roughly shoebox size, wrapped in clear packing
tape, no labels, no printed text, no logos
```

Lokasi yang hanya terlihat sekilas — misalnya ruangan yang diintip lewat celah pintu di shot
terakhir — tetap ditulis dan dilampirkan, dengan keterangan kapan ia terlihat:
`The living room, SHOT 7 only [gambar_ruang_tengah] — ...`

#### Peta referensi — kalau ada lebih dari satu lokasi dalam satu generate

Dua plate lokasi dalam satu prompt — ruangan yang diintip lewat celah, atau tempat yang sama dari
dua sisi pintu — membuat model tidak tahu plate mana berlaku di shot mana. Akibatnya tokoh "bocor"
ke sisi lain: kurir yang mestinya di teras tiba-tiba berdiri di dalam rumah.

Buka blok LOCATION dengan peta: plate mana, sisi mana, shot berapa. Setelah itu baru blok set
seperti biasa.

```
LOCATION (from references)
Two of the reference images show the SAME house from the two opposite sides of the SAME
frosted sliding door:
- [gambar_teras] is the OUTSIDE — the terrace, the fence, the lane. SHOTS 1 to 6 all
  happen here, outside the house.
- [gambar_ruang_tengah] is the INSIDE — the living room. It is used ONLY in SHOT 7, and
  only as seen from floor level through the gap under the door. No other shot shows the
  inside of the house.
Whenever the sliding door appears in SHOTS 1 to 6, it is seen from OUTSIDE.
The terrace [gambar_teras] — ...
```

Pasangannya ada dua: **tag lokasi** di tiap baris SHOT (lihat `SHOT BREAKDOWN`) dan **posisi
tokoh** di `CONTINUITY`. Ketiganya dipakai bersama — satu saja tidak cukup.

### CONTINUITY — opsional

Dipakai kalau scene punya:
- **lebih dari satu referensi lokasi** — wajib, untuk mengunci posisi tokoh;
- **benda yang harus bertahan antar potongan** — kendaraan yang diparkir, paket yang ditaruh,
  gerbang yang dibiarkan terbuka.

Scene dialog di satu ruangan tanpa properti yang berpindah tidak membutuhkannya.

```
CONTINUITY
People and objects persist between cuts exactly where they were left. Nothing appears or
disappears between cuts unless Adit moves it on screen.
- ADIT: outside the house for the WHOLE scene — in the lane or on the terrace. He never
  opens the sliding door and never steps inside.
- THE SCOOTER: from SHOT 2 to the end of the scene it stays parked IN THE LANE, directly
  in front of the gate, on the far side of the fence from the house. It is visible in
  every shot that looks toward the lane (SHOT 2 and SHOT 4); in the other shots it is
  behind the camera or outside the frame — never gone.
- THE PACKAGE: Adit carries it from SHOT 2 to SHOT 4. From SHOT 4 to the end of the scene
  it sits on the terrace floor, one step to the left of the sliding door.
```

Satu butir per tokoh atau benda: **di mana persisnya, sejak shot berapa, di shot mana ia
terlihat**, dan bahwa di shot lain ia hanya di luar frame. Kalimat terakhir itu yang mencegah
benda hilang setelah potongan.

Tulis sekali, dengan kalimat sederhana, lalu berhenti. **Jangan menumpuk penegasan.** Benda yang
terus-menerus disebut justru menjadi pegangan model untuk berbuat sesuatu — pintu yang ditegaskan
*stays closed* di tiga tempat malah dibuka. Maksimal tiga benda; lebih dari itu, kurangi benda di
naskah.

### 9 · AUDIO

Ambience, skor, dan catatan dialog. Hening juga ditulis — hening yang disengaja berbeda dari
audio yang lupa diisi.

```
AUDIO
Room tone of a sealed high-floor office with the air-conditioning OFF — no hum, noticeably
dead. Faint traffic far below the glass. A wrench set down on aluminium. Chair fabric
shifting. NO musical score at all until the final two seconds, then one low sustained
cello note. Dialogue in natural Indonesian at an unhurried pace, with real silence between
lines.
```

### 10 · MOVEMENT NOTE

**Selalu ada.** Blok ini yang mengatur blocking — siapa di mana, apa yang sudah bergerak di detik
nol, dan apa yang dikejar tiap tokoh. Lima bagian, berurutan:

1. **`In frame only:`** — semua orang yang boleh ada di frame, lalu peta ruangnya: benda dan tokoh
   ditaruh dengan `screen left` / `screen right` dan `near` / `middle` / `far`, dilihat dari posisi
   kamera pertama. Peta ini yang menjaga tokoh tidak berpindah sisi antar potongan.
2. **`Opening:`** — keadaan tiap orang di detik nol. **Minimal satu orang sudah bergerak**
   (`mid-stride`, `mid-turn`, `already reaching`). Model menggerakkan apa yang sudah bergerak di
   frame pertama.
3. **Tujuan tiap tokoh** — satu kalimat per tokoh yang punya peran:
   **`<NAMA> is out to <tujuan di adegan ini>, with <kualitas>.`** Kualitas satu kata atau frasa
   pendek: `willpower`, `resilience`, `persistence`, `grit`, `restraint`, `pride`, `patience`,
   `cunning`, `quiet warmth`. Tujuan memberi arah pada tiap gerak kecil; tanpa itu tokoh berdiri
   menunggu giliran bicara.
4. **Ritme dan figuran** — dua tokoh utama di ritme berlawanan; lebih dari dua orang **wajib**
   memecah figuran dan melarang gerakan serempak.
5. **`Pace:`** — tempo potongan dalam satu kalimat, selalu ditutup dengan
   `every shot opens in motion, a beat only where a line lands`.

Contoh untuk adegan ramai:

```
MOVEMENT NOTE
In frame only: Mei, Kai, Master Fang, Mr. Huang and three craftsmen in clay-stained
aprons. The scattered shards on the open stone floor in the middle; the work tables screen
left, the shelves of white vases screen right, the back wall far with the open crate
against it, the double front door near, screen right. Mei far, beside the open crate; Kai
a step from her; Master Fang middle left, beside the shards; Mr. Huang near right, by the
front door; the three craftsmen middle right, by the shelves.
Opening: Mr. Huang mid-stride from the door toward the open crate; Mei standing beside the
crate; Kai a step from it, his weight already shifting toward the back door; Master Fang
beside the shards, arms folded; the craftsmen by the shelves.
Mr. Huang is out to name the thief before everyone; once sure, he acts, with willpower.
Mei is out to keep the real vase safe, with resilience.
Kai is out to slip away unseen, with persistence.
Master Fang is out to keep his son, with grit.
The three craftsmen NEVER react as a block — one stares at the shards, one at Kai, one
keeps turning a lump of clay in his hands; never a synchronised turn.
Pace: tight and pressing; every shot opens in motion, a beat only where a line lands.
```

Untuk satu tokoh, bagian 4 diganti nada tubuhnya dari `cast.md` — cara berdiri, cara bergerak,
apa yang tidak pernah dia lakukan:

```
MOVEMENT NOTE
In frame only: Adit. The closed sliding door far, the gate and the lane near, the scooter
in the lane screen right.
Opening: Adit already walking through the half-open gate, the package under his arm.
Adit is out to hand the package to a person, not to a door, with patience.
His body is economical: weight on one leg when he waits, every movement small and finished.
He never sits — when he goes down, he crouches.
Pace: slow and patient; every shot opens in motion, a beat only where a line lands.
```

Tanpa blok ini di scene ramai, AI video menggerakkan figuran serempak seperti paduan suara, dan
itu penanda paling cepat bahwa hasilnya dibuat AI.

### 11 · SHOT BREAKDOWN

Judul bagiannya persis `SHOT BREAKDOWN`. Bukan `SCREENPLAY`, bukan `ACTION`, bukan `SCENE`.

Tiga bagian, berurutan: baris `SCENE`, daftar shot, lalu `LINES` — semua baris dialog dengan
jendela waktunya. Dialog **tidak** lagi diselipkan di antara shot.

```
SHOT BREAKDOWN

SCENE [00:00-00:22] BENGKEL PORSELEN — one continuous confrontation, cut between positions:

SHOT 1 (0.0-2.5s) · MEDIUM, travelling back ahead of him, eye level · Mr. Huang strides
across the stone floor to the open crate; Mei soft beside it; Kai soft a step from her.
SHOT 2 (2.5-4.5s) · MEDIUM, three-quarter, slightly low · Mr. Huang lifts the vase out of
the straw with both hands and turns it upside down; Mei soft at the left.
SHOT 3 (4.5-5.7s) · EXTREME CLOSE insert, low, looking up at the vase's underside, static ·
the vase's white unglazed foot, a small red square seal mark painted at its centre, his
gloved thumb beside it.
SHOT 4 (5.7-9.4s) · CLOSE, cut at the collarbones, three-quarter, slightly low, slow
push-in · Mr. Huang turns the vase upright again in both hands, his eyes on Master Fang off
the left edge; his voice begins at 5.9s and ends at 9.4s; the back wall soft behind him.
SHOT 5 (9.4-11.4s) · MEDIUM, three-quarter, eye level · Mr. Huang places the vase in Mei's
hands; she holds it against her chest; Kai soft behind them.
SHOT 6 (11.4-13.4s) · MEDIUM, from beside the shards, eye level, handheld · Mr. Huang's
right hand grips Kai's left shoulder and shoves him two steps forward to the edge of the
shards, facing the craftsmen; the craftsmen soft at the right.
SHOT 7 (13.4-15.9s) · CLOSE, cut at the collarbones, three-quarter, slightly low · Mr.
Huang turns his head to Master Fang off the left edge; his voice begins at 13.5s; the
shelves soft behind him.
SHOT 8 (15.9-18.1s) · MEDIUM, over Kai's shoulder, slightly low · Mr. Huang points from Kai
to Mei, Kai's shoulder soft in the near right, Mei soft far left with the vase; his voice
begins at 16.0s and ends at 18.0s.
SHOT 9 (18.1-22.0s) · CLOSE, cut at the collarbones, from the front, eye level, slow
push-in · Master Fang's eyes move from Kai at the shards to Mei holding the vase, his folded
arms tightening; the kiln door soft behind him.

LINES
S4 (5.9-7.9s) MR. HUANG to MASTER FANG, man, 50, calm low voice, neutral accent, cool and
sure: "Cap saya ada di dasarnya."
S4 (8.1-9.4s) MR. HUANG to MASTER FANG, final: "Ini vas saya."
S7 (13.5-15.8s) MR. HUANG to MASTER FANG, hard and cold: "Guru Fang. Anak Anda, atau magang ini?"
S8 (16.0-18.0s) MR. HUANG to MASTER FANG, low and pressing: "Siapa yang keluar hari ini?"
No speech in S1, S2, S3, S5, S6, S9.

The clip ends on Master Fang's arms tightening — no freeze frame, no fade to black.
```

Anatomi satu baris shot — empat bagian dipisah titik tengah ` · `:

```
SHOT <n> (<mulai>-<selesai>s) · <UKURAN>, <titik potong / sisi / posisi>, <tinggi kamera>, <gerak> · <aksi yang sudah bergerak>; <orang lain soft dan letaknya>; <kapan suara mulai dan selesai>.
```

| Bagian | Pilihan kata |
|---|---|
| Ukuran | `EXTREME CLOSE insert` (benda, tangan), `CLOSE, cut at the chin`, `CLOSE, cut at the collarbones`, `MEDIUM CLOSE, cut at the chest`, `MEDIUM` (pinggang), `MEDIUM WIDE` (lutut), `WIDE` |
| Sisi & posisi | `from the front`, `three-quarter`, `in profile`, `from behind`, `over <nama>'s shoulder`, `from beside <benda>`, `low under <benda>` |
| Tinggi kamera | `eye level`, `slightly low`, `low`, `high`, `looking up at`, `looking down at` |
| Gerak | `static` (insert saja), `slow push-in`, `travelling back ahead of him`, `travelling alongside`, `following behind`, `handheld`, `tilt up with`, `pan with` |
| Aksi | kata kerja yang **sedang** terjadi — `strides`, `lifts`, `turns`, `shoves` — bukan `stands`, `is standing`, `waits` sebagai awal shot |
| Orang lain | `<nama> soft beside it`, `<nama> soft far left`, `<nama>'s shoulder soft in the near right` |
| Eyeline | `his eyes on <nama> off the left edge` |
| Suara | `his voice begins at 5.9s and ends at 9.4s` — angkanya sama dengan baris di `LINES` |

Baris di `LINES`:

```
S<n> (<mulai>-<selesai>s) <PEMBICARA> to <LAWAN BICARA>, <arahan suara>: "<kalimat>"
```

- `S<n>` adalah nomor shot tempat kalimat itu diucapkan; jendelanya **harus di dalam** jendela shot
  itu, dan baris-baris tidak boleh tumpang tindih.
- **Baris pertama tiap pembicara** membawa kartu suaranya: jenis kelamin, usia, warna suara, aksen —
  `man, 50, calm low voice, neutral accent`. Baris berikutnya cukup arahan nadanya: `final`,
  `hard and cold`, `low and pressing`.
- Suara di luar layar ditulis sama: `S1 (0.5-2.8s) BU DIAN (off-screen) to RAFA, ...: "..."`.
- Setelah baris terakhir: `No speech in S...` — daftar semua shot tanpa dialog.
- Scene tanpa dialog: `LINES` berisi satu baris `No speech in any shot.`

Durasi shot:

| Jenis shot | Durasi wajar |
|---|---|
| insert benda atau tangan | 1–1,5 detik |
| aksi atau reaksi tanpa dialog, adegan tegang | 1,5–3 detik |
| shot berdialog | panjang kalimatnya + 0,3–0,8 detik |
| shot penutup, atau scene yang sengaja sunyi | 3–5 detik |

Shot yang semuanya sama panjang — 5, 5, 5, 5 — terasa seperti slideshow walaupun posisinya berganti.

Kalau satu generate memuat lebih dari satu referensi lokasi, tiap baris shot diberi **tag
lokasi** tepat setelah timecode — sisi mana, tempat mana, dilihat dari mana — menggantikan titik
tengah pertama:

```
SHOT 6 (23.0-26.0s) — OUTSIDE, terrace, seen from the lane — MEDIUM, from out in the lane
through the fence bars, eye level, slow push-in · ...
SHOT 7 (26.0-30.0s) — INSIDE, living-room floor, seen through the gap — WIDE, the lens at
floor level at the gap, static · ...
```

Tag ditulis di **setiap** shot, termasuk yang lokasinya terasa jelas. Pengecek menolak prompt
berlokasi ganda yang satu shot-nya tanpa tag.

Aturan:
- Baris scene ditulis `SCENE [00:00-00:NN] LOKASI` — **tanpa nomor**. Tiap prompt adalah satu
  generate yang berdiri sendiri, jadi timecode-nya selalu mulai dari 00:00, termasuk untuk scene
  kedua dan ketiga sebuah episode. Nomor scene hanya ada di judul markdown di luar blok.
- `NN` sama dengan durasi di baris pertama `VIDEO STYLE & FORMAT`, dan selalu 4–45.
- Timecode shot ditulis dengan satu desimal: `(0.0-2.5s)`. Harus bersambung tanpa celah dan tanpa
  tumpang tindih, dan shot terakhir berakhir tepat di `NN`.
- **Tiap baris shot dimulai dari aksi yang sedang terjadi.** Shot pertama mengikuti `Opening:` di
  MOVEMENT NOTE.
- **Dialog hanya di `LINES`**, nama pembicara kapital, kalimatnya dalam tanda kutip, dalam bahasa
  yang dipilih user. Baris shot cukup mencatat `his voice begins at ...s and ends at ...s`.
- Jendela dialog di `LINES` sama dengan angka di baris shot dan hitungan bicara di `LANGUAGE`.
  Tiga tempat, satu angka.
- Baris penutup selalu menjelaskan bagaimana klip berhenti, dan selalu **pada gerakan**:
  `no freeze frame, no fade to black`.
- **Shot lewat celah, kaca, jendela, atau dari mata tokoh: tulis hanya apa yang terlihat.**
  Jangan sebut nama tokoh, napasnya, matanya, atau kata tentang orang — termasuk daftar larangan
  seperti `no face, no head, nobody`. Kata-kata itu justru menanam wajah di frame. Larangan
  orang cukup sekali di CRITICAL. Kata `POV` juga tidak perlu; tulis letak lensanya.
- **Bekas atau ketiadaan benda ditulis sebagai permukaan**, bukan sebagai benda:
  `flat, level with the floor, nothing on it, not an object`. Jangan menegaskan kontrasnya
  dengan `darker` atau `deeper colour` — penegasan itu dirender jadi lempengan atau keset.
- **Sudut balik** (kamera menghadap ke arah datangnya tokoh) ditulis dengan letak kamera dan apa
  yang ada di belakang tokoh, sekali saja. Sudut yang tidak ada di plate tetap berisiko; lihat
  daftar shot berisiko di `konsep.md`.

## Yang dilarang masuk ke dalam blok prompt

| Dilarang | Alasan |
|---|---|
| Rasio — `9:16`, `vertical`, `horizontal` | diatur di pengaturan AI video sebelum generate |
| Resolusi, fps, seed, nama model | sama, itu pengaturan tool |
| Header manusia — `=== PROMPT VIDEO ... ===` | model tidak paham, bisa muncul sebagai teks di layar |
| Nama berkas — `rafa_sheet.png` | nama berkas ditulis di judul markdown di luar blok |
| Nomor episode, judul seri | tidak ada gunanya untuk model |
| `subtitle`, `caption` | kecuali di daftar larangan blok LANGUAGE |
| `8k`, `ultra realistic`, `masterpiece`, `award winning` | tidak membawa informasi, mengacaukan gaya |

## Saat menyerahkan ke user

Satu baris di atas daftar scene:

> Generate per scene. Lampirkan berkas yang disebut di tiap judul sebagai referensi gambar,
> lalu atur rasio dan durasi di pengaturan AI video sebelum generate.


<!-- Lampiran berkas: references/verifikasi.md -->

# Verifikasi & serah — gerbang 7

Tidak ada media yang bisa dilihat di gerbang ini. Yang diperiksa adalah teksnya, dan hampir semua
kesalahan di skill ini adalah kesalahan teks yang baru ketahuan setelah user membakar kredit.

## Langkah 1 · Jalankan pengecek

```
python assets/tools/check_prompts.py <folder proyek>
```

Python 3, tanpa dependensi. Di Windows, tambahkan `PYTHONIOENCODING=utf-8` kalau keluaran
terminal berantakan.

Yang dicek mesin:

| Cek | Rincian |
|---|---|
| Salinan identik | bentuk pendek cast di CHARACTERS, bentuk panjang + WARDROBE di sheet, blok set dan properti di LOCATION dan di plate |
| Sebelas blok | ada semua dan berurutan; `CONTINUITY`, kalau ada, di antara LOCATION dan AUDIO |
| Lokasi ganda | kalau satu prompt memakai lebih dari satu plate lokasi: tiap SHOT bertag lokasi, LOCATION memetakan plate ke shot, blok `CONTINUITY` ada |
| Durasi | tiap prompt 4–45 s; judul, baris pertama, dan baris SCENE sepakat; total episode = `brief.md`; scene di `naskah.md` 4–45 s |
| Timecode | SHOT bernomor urut, boleh satu desimal, bersambung tanpa celah, berakhir tepat di durasi scene |
| Dialog | hanya di `LINES`; tiap baris `S<n> (a-bs)` di dalam jendela shot-nya dan tidak tumpang tindih; tidak ada dialog yang diselipkan di antara shot |
| Gambar hidup | CAMERA memuat `opens in motion`; MOVEMENT NOTE memuat `In frame only:`, `Opening:`, `is out to`, `Pace:`; tidak ada `stays still and listens` |
| Token & berkas | tiap token di prompt ada berkasnya di baris "Lampirkan"; tidak ada lampiran yang tokennya tak dipakai; nama berkas sejalan dengan token |
| Kata terlarang | rasio, `vertical`, `horizontal`, `===`, nama berkas, `SCREENPLAY`, resolusi, seed, fps, `8k`, `masterpiece`, dll; `subtitle`/`caption` di luar blok LANGUAGE |
| Frasa wajib | `Never two consecutive shots from the same position`, `opens in motion`, `NOT a montage`, `no freeze frame`, larangan subtitle, `exactly as written` (dengan `Only the words inside double quotation marks`) atau `NO spoken dialogue` |
| Sheet | label nama, `missing head`, `different faces between panels`, urutan panel |
| Plate | `absolutely no people` |
| Kartun buah | kalau Look di `brief.md` memuat kata "buah": fitur `directly on the` kulit buah, `uncut` atau `unpeeled`, `adult`, tanpa kata foto realistis; CRITICAL melarang wajah manusia |

Perbaiki sampai keluarannya `Semua cek lolos.` Jangan serahkan proyek yang belum lolos.

## Langkah 2 · Checklist yang tidak bisa dicek mesin

- [ ] Tidak ada dua shot berurutan dari posisi kamera yang sama — baca kolom posisi di shot list.
- [ ] Tiap baris SHOT dimulai dari aksi yang sedang terjadi, bukan `stands` / `waits`; shot pertama
      cocok dengan `Opening:`.
- [ ] Gerak kamera tiap shot cocok dengan jenis aksinya; `static` hanya di insert.
- [ ] Durasi shot tidak sama rata.
- [ ] Orang lain yang terlihat di shot ditulis `soft` beserta letaknya, dan letak itu cocok dengan
      peta `In frame only:`.
- [ ] Angka dialog sama di tiga tempat: hitungan bicara di LANGUAGE, `voice begins at` di baris
      SHOT, dan jendela di `LINES`.
- [ ] `MOVEMENT NOTE` sesuai jumlah orang: satu tokoh membawa nada tubuh; lebih dari dua orang
      memecah figuran dan melarang gerakan serempak.
- [ ] Tidak ada beat penting yang bergantung pada tulisan yang harus dibaca.
- [ ] Hook, arc, set, dan alasan tokoh tidak bertentangan dengan premis.
- [ ] Rubrik `copywriting.md` sudah dijalankan; dua baris ya/tidak-nya bernilai ya.
- [ ] Pindaian klise sudah dijalankan.
- [ ] Genre yang bukan sudah disebut di VIDEO STYLE & FORMAT kalau premisnya bisa disalahbaca.
- [ ] Benda berlayar di frame sudah diberi `screen always angled away from camera`.
- [ ] Teks bebas di dalam shot tidak bertentangan dengan blok terkunci — misalnya menyebut warna
      baju atau tatanan rambut yang berbeda. Pengecek hanya memeriksa blok terkunci, bukan kalimat
      shot.
- [ ] Tidak ada bekas luka, tahi lalat, tato, tindik, atau tanda wajah lain di blok tokoh,
      kecuali tanda itu punya fungsi di naskah.
- [ ] Look kartun buah: checklist tambahan di `gaya-buah.md` sudah dijalankan.
- [ ] Shot berisiko sudah dilaporkan di gerbang 4 dan keputusan user tercatat di `naskah.md`.
- [ ] Shot lewat celah, kaca, atau dari mata tokoh tidak menyebut tokoh atau kata tentang orang.
- [ ] Bekas atau ketiadaan benda ditulis sebagai permukaan rata, tanpa kata kontras.
- [ ] Tidak ada benda yang ditegaskan berulang-ulang di banyak blok.

## Kesalahan yang sering terjadi

| Gejala di hasil user | Penyebab di teks |
|---|---|
| Wajah berubah antar klip | deskripsi tokoh diparafrase di salah satu berkas, atau sheet salah lampir karena nama berkas tidak sejalan dengan token |
| Teks aneh muncul di layar | header manusia ikut ter-copy ke dalam prompt, atau larangan subtitle tidak ada di blok LANGUAGE |
| Huruf acak di label, plat nomor, layar HP | properti tidak diberi `no printed text` / `licence plate blank`, atau layar tidak diarahkan menjauhi kamera |
| Dialog keluar dalam bahasa Inggris | blok LANGUAGE tidak menyebut "speak the lines exactly as written" |
| Dialog diparafrase atau ditambah | sama, dan biasanya karena baris "do not invent extra lines" dihapus |
| Ada narasi atau gumaman di scene yang mestinya hening | blok LANGUAGE tidak memakai bentuk `NO spoken dialogue` |
| Figuran bergerak serempak | `MOVEMENT NOTE` tidak ada atau tidak melarang gerakan serempak secara eksplisit |
| Orang asing muncul di jalan yang mestinya sepi | CRITICAL tidak menulis `ONE character only. Nobody else appears at any point` |
| Drama keluarga terasa seperti film horor | VIDEO STYLE & FORMAT tidak menyebut `NOT horror` untuk premis yang bisa disalahbaca |
| Hasil terasa seperti montase | blok VIDEO STYLE & FORMAT tidak menegaskan "ONE continuous ... NOT a montage" |
| Potongan terasa monoton | dua shot berurutan dari posisi yang sama, atau aturan "never two consecutive shots" tidak ditulis |
| Pengambilan gambar kaku — tokoh berdiri dulu baru bergerak, kamera seperti tripod | shot dimulai dari pose (`stands`, `waits`), tidak ada `Opening:`, CAMERA membatasi semua shot ke tripod atau slow push, durasi shot sama rata |
| Tokoh yang tidak bicara membeku seperti patung | `everyone else stays still and listens` di CRITICAL, atau tokoh tanpa kalimat `is out to ..., with ...` |
| Tokoh mengucapkan arahan suara ("calm low voice") atau bicara di shot yang salah | kalimat `Only the words inside double quotation marks...` tidak ada, atau jendela di `LINES` tidak cocok dengan baris SHOT |
| Frame terasa datar | LIGHTING ditulis dengan kata sifat, bukan sumber dan arah |
| Panel badan di sheet tanpa kepala | `missing head` tidak ada di daftar Avoid |
| Orang bertambah antar potongan | jumlah tokoh tidak disebut eksplisit di blok CRITICAL |
| Prompt ditolak tool atau klip terpotong | durasi di luar 4–45 detik, atau di atas batas AI video yang dipakai user (sering 30 detik) — pecah scene-nya |
| Pintu atau ruangan berubah antar klip | jalan masuk tokoh tidak tertulis di blok set, jadi model mengarangnya |
| Tokoh tiba-tiba di sisi lain pintu, atau di dalam ruangan yang mestinya hanya diintip | dua plate lokasi tanpa peta referensi dan tag lokasi; pintu disebut tanpa menyebut sisinya |
| Wajah atau kepala muncul di shot lewat celah atau kaca | tokoh atau kata tentang orang disebut di shot itu — termasuk daftar larangan `no face, no head` |
| Kamera di sisi yang salah, kaca jadi bening, pintu terbuka | sudut yang tidak ada di plate; benda yang terus ditegaskan (`stays closed`) malah diubah model |
| Tokoh berwajah aneh: codet, bisul, tanda besar di wajah | blok tokoh memuat tanda kecil (bekas luka, tahi lalat) yang dilebih-lebihkan model — hapus kalau tidak dibutuhkan cerita |
| Kendaraan atau benda hilang, dobel, atau pindah setelah potongan | tidak ada butir CONTINUITY yang menyebut tempat persisnya dan shot tempat ia terlihat |
| Shot wide menyalin komposisi plate, mengabaikan teks | plate dikomposisi dari sudut lain; sebagian model memperlakukan plate sebagai pandangan kamera |
| Bekas atau petak bersih jadi lempengan, keset, atau tambalan | ketiadaan ditegaskan dengan kata kontras (`darker`, `deeper colour`) alih-alih permukaan rata |
| Baris dialog tambahan di luar layar | close-up tanpa wajah di dekat momen dialog; teks tidak bisa mengunci ini sepenuhnya |

## Setelah user generate — memperbaiki prompt

User sering kembali membawa hasil video yang plot hole. Urutannya:

**1 · Bedah dulu, jangan menebak.** Kalau user mengirim berkasnya dan `ffmpeg` tersedia:

```
ffmpeg -i <video> -filter:v "select='gt(scene,0.25)',showinfo" -f null -
ffmpeg -i <video> -vf "fps=2,scale=240:-1,tile=7x5" kontak_%d.png
```

Yang pertama memberi titik potong untuk dicocokkan dengan timecode prompt. Yang kedua membuat
lembar kontak dua frame per detik. Kalau Whisper tersedia, transkrip juga dialognya — baris
tambahan sering tidak terlihat di gambar. Cek dulu bahwa videonya benar: model, versi prompt,
dan rasionya.

**2 · Pisahkan plot hole dari penyimpangan.** Shot yang diambil dari sudut lain tapi ceritanya
tetap utuh bukan masalah. Pintu yang terbuka di cerita tentang rumah yang tidak pernah membuka
pintu adalah masalah.

**3 · Perbaiki dengan satu atau dua kalimat yang menyasar penyebab.** Pakai tabel gejala di atas.
Simpan sebagai versi baru — `prompt-video-v2.md`, `-v3.md` — jangan menimpa yang lama.

**4 · Uji dengan syarat yang sama:** model, rasio, dan gambar referensi yang sama dengan hasil
yang dibandingkan. Rasio yang berubah bisa ikut mengubah hasil, jadi perbandingannya tidak adil.

**5 · Kalau versi baru lebih buruk, kembali ke versi sebelumnya.** Jangan menumpuk perbaikan.
Prompt yang makin panjang tidak membuat model makin patuh. Setiap benda dan penegasan baru adalah
hal baru yang bisa diubah model. Satu uji pernah memburuk dari tiga plot hole menjadi empat
setelah tambahan penegasan.

**6 · Plot hole yang bertahan dua putaran adalah batas model, bukan batas teks.** Tawarkan
mengganti shot-nya dengan alternatif dari tabel shot berisiko, atau model lain. Kalau model lain
bersih dengan prompt yang sama, masalahnya ada di model.

Versi yang dipilih user disalin menjadi `prompt-video.md`. Pengecek hanya membaca nama itu.

## Bentuk serah

Daftar berkas, lalu cara pakai. Jangan menyebut model AI tertentu — user bebas memilih.

```markdown
Selesai, dan pengecek lolos. Berkasnya:

film/<judul>/
├── brief.md
├── konsep.md
├── cast.md
├── set.md
└── ep01/
    ├── naskah.md
    ├── prompt-aset.md
    └── prompt-video.md

Urutan pakainya:
1. Generate semua aset di `prompt-aset.md`, simpan dengan nama berkas yang tertulis di tiap judul.
2. Buka `prompt-video.md`, generate per scene. Lampirkan berkas yang disebut di judul scene itu.
3. Atur rasio dan durasi di pengaturan AI video sebelum generate — durasinya tertulis di judul.
4. Sambung scene berurutan di editor.
```

Sebutkan juga kelemahan yang kamu tahu masih ada — misalnya satu scene yang shot-nya terasa
sedikit, atau dua tokoh yang wardrobe-nya terlalu mirip. Lebih baik user tahu sebelum generate.
