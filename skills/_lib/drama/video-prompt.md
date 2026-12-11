<!-- Sumber: https://github.com/zenstory-ai/drama-skills/tree/main/skills/short-drama-video-prompts/references (video-prompt-guide, camera-audio-continuity, performance-action-timing) · Lisensi MIT, Copyright drama-skills contributors (lihat LICENSE-drama-skills) · Terjemahan & adaptasi bahasa Indonesia oleh Axelon; kode aturan internal dan rujukan ke skill lain dihapus. Teks asli: video-prompt-zh.md -->

# Menulis Prompt Video AI per Shot

Prompt video ditulis per shot dan harus mengikuti storyboard yang sudah disetujui: titik awal, titik akhir, durasi, dan dialog tidak boleh diubah di tahap ini.

## 1. Struktur prompt satu shot

Tulis berurutan. Bagian yang memang tidak ada di shot itu (mis. tidak ada perubahan ekspresi) tidak usah diisi.

1. **Pose awal & pembagian tugas dengan gambar referensi**
   - **Image-to-video** (ada gambar frame awal/karakter): wajah, baju, isi ruangan, dan cahaya dasar sudah dibawa gambar, jadi jangan diulang. Tulis cukup posisi awal yang dibutuhkan untuk mulai bergerak (duduk/berdiri, arah pandang, posisi tangan, benda yang dipegang, jarak ke benda tujuan), lalu fokus ke gerakannya. Kalau hanya memakai gambar karakter/lokasi tanpa frame awal, tulis juga ukuran shot dan sudut kamera, supaya hasilnya tidak melebar jadi long shot.
   - **Text-to-video** (tanpa gambar): tulis "adegan pembuka" lengkap: siapa yang tampak, kostum, lokasi, komposisi, arah cahaya, sesuai storyboard. Kata kunci pengunci karakter (deskripsi tetap wajah/baju) disalin utuh.
2. **Rantai aksi inti**: pakai kalimat masa kini, mulai dari pose diam. Tulis sebab-akibatnya: siapa, kenapa bergerak, lintasannya, benda yang disentuh, dan hasil tiap tahap. Contoh: "tangan kanan lepas dari lutut, meraih gagang payung hitam di samping sandaran, lalu menegakkannya ke lantai". Hindari kalimat umum yang cocok untuk shot mana saja, dan hindari angka yang tak bisa diukur model ("geser 3 cm, putar 7 derajat"). Kalau ada pegangan yang berlanjut dari shot sebelumnya, tulis bahwa pegangan itu tetap, dan beri gerakan baru hanya ke tangan/kaki yang bebas.
3. **Akting**: ubah kata emosi abstrak jadi mata, napas, jeda, dan gerak tubuh yang terlihat di ukuran shot itu (lihat bagian 5).
4. **Kamera, lensa, tempo**: tulis kamera diam atau lintasan geraknya. Lensa boleh disebut sesuai kebutuhan: 24mm untuk ruang yang menekan, 35/50mm untuk medium close-up natural, 85mm untuk close-up dengan latar blur. Shot biasa cukup memakai kata urutan (lalu, kemudian). Kalau titik potong harus tepat, pakai segmen detik yang tidak tumpang tindih, dan jumlahnya harus sama persis dengan durasi shot.
5. **Perubahan bentuk lokal**: kalau ada yang retak, hancur, atau berubah, tulis pemicunya, bagian yang berubah, dan bentuk akhirnya. Tulis juga apa saja yang TIDAK berubah (orang lain, benda yang dipegang, permukaan bertulisan, perabot tetap).

### Contoh (image-to-video, frame awal sudah ada)

> Mulai dari tangan kanan Bu Ratna menekan lembar nota dan Pak Hendro menatap wajahnya, close-up 85mm. Bu Ratna mendorong nota di atas meja sampai berhenti tepat di depan Pak Hendro, lalu melepas jarinya dan menarik tangan ke tepi meja. Pandangan Pak Hendro turun ke tanda tangan di pojok kanan bawah nota; bibirnya yang setengah terbuka langsung terkatup, badannya sedikit mundur. Kamera diam. Kertas bersih tanpa tulisan lain selain tanda tangan. Dengung AC pelan terus terdengar, kertas bergesek di meja kayu sekali. Akhir shot: nota diam di depan Pak Hendro, ia menunduk menatap tanda tangan tanpa bicara.

## 2. Penomoran referensi & arah

- Kalau memakai banyak gambar referensi, sebut setiap tokoh/benda dengan nama atau label yang sama dari awal sampai akhir, supaya model tidak menukar wajah. Di dalam tanda kutip dialog hanya boleh ada teks dialog, tanpa label.
- Kalau ada gambar tata ruang, pakai perabot yang terlihat di gambar itu sebagai patokan posisi. Jangan menyebut perabot besar yang tidak ada di gambar, karena model akan menambahkannya.
- "Kiri/kanan" tanpa subjek berarti kiri/kanan **layar**. Untuk tangan atau kaki tokoh, sebut subjeknya ("tangan kirinya"). Untuk tokoh di luar frame, tulis: "menoleh ke luar frame kiri, ke arah Pak Hendro; Pak Hendro tidak tampak".

## 3. Supaya hasil stabil

Model video umumnya stabil untuk gerakan sehari-hari: masuk, duduk, berdiri, menoleh, memberi/menerima barang, mendorong pintu, membalik halaman. Situasi berikut sering rusak. Akali tanpa mengubah awal/akhir storyboard:

- **Dua orang berebut benda kecil di udara**: sering tembus. Ubah jadi satu orang menutup buku dan menekannya dengan telapak tangan sambil yang lain menatap tangannya, atau pecah jadi dua ketukan serang-tahan.
- **Isi pikiran dan kalimat negatif** ("hatinya tersentak", "tidak mengambil"): tidak bisa digambar. Ganti dengan sikap yang terlihat ("alis mengencang, menoleh ke celah pintu", "kedua tangan diam di sisi badan").
- **Gerakan jari rumit lebih dari tiga langkah, atau pantulan cermin**: tutupi detik paling rumit dengan benda/punggung tangan di latar depan, pecah jadi dua shot, atau pakai suara dari luar frame.
- Kalau hasil uji rusak, perbaiki hanya bagian yang rusak. Jangan menyalin kalimat yang sama berulang di awal dan akhir prompt supaya "lebih kuat".

## 4. Adegan kelahi & sentuhan fisik

Pecah sesuai ronde dari storyboard. **Satu segmen detik = satu orang yang menyerang.** Tulis lintasan pukulan dan reaksi seluruh badan yang terkena mengikuti arah tenaga (menoleh, condong, terhuyung). Jangan tulis bentuk kulit atau otot yang penyok. Untuk kuncian, cukup tulis bagian yang dicengkeram serta posisi awal dan akhirnya. Tulis juga siapa yang memegang senjata di awal dan di akhir. Gerak lambat dan potongan cepat diserahkan ke editing.

## 5. Akting & waktu

- **Kapasitas aksi**: dalam durasi shot, utamakan aksi yang memajukan cerita dan sampai ke titik akhir. Buang gerakan remeh pengisi. Interaksi dengan benda ditulis bertahap: mendekat → menyentuh → memindahkan → berhenti. Kalau ada serah-terima, tulis siapa memberi, siapa menerima, dan kapan dilepas.
- "Bersamaan" hanya untuk gerakan yang benar-benar tidak saling bergantung (bicara pelan sambil mengangkat mata, hujan di luar, kamera maju pelan).
- **Urutan reaksi alami**: tangkapan indra (mata terpaku, tangan berhenti, napas tertahan) → emosi muncul (alis berkerut, senyum membeku, rahang mengeras) → keputusan tubuh (badan lepas dari sandaran, dokumen didorong balik, berbalik melangkah) → tahan. Berhenti setengah detik dulu lalu berubah ekspresi lebih dramatis daripada semua bagian bergerak bersamaan. Jangan pakai label angka ("tenang 30% → kaget 100%").
- **Banyak orang dalam satu frame**: beri akting hanya ke tokoh yang benar-benar berubah. Beri jeda reaksi yang berbeda: yang tahu tetap tenang, yang tidak tahu menoleh terlambat. Jangan semua orang "kaget bersamaan".
- **Takaran gaya**: animasi/drama konflik keras boleh ekspresi wajah penuh dan gerak lengan/badan besar di puncak emosi. Drama realis lebih banyak lewat mata dan gerakan kecil, lalu satu perubahan tegas di puncaknya.
- **Segmen detik** (kalau perlu presisi), contoh durasi 4 detik:
  > 0,0–0,8 dtk: tetap duduk, mendengar gerendel pintu, pena berhenti, pandangan menembak ke pintu
  > 0,8–2,6 dtk: tangan kiri menekan sudut buku kas, badan condong ke depan (mulai 1,1 dtk bicara pelan, seiring condong)
  > 2,6–4,0 dtk: setelah kalimat selesai tetap menekan buku dan memegang pena, mata terkunci ke pintu sampai shot selesai
  Kalau segmen kelebihan, akhir kalimat terpotong. Kalau ada sisa detik kosong, model akan melambatkan gerakan.
- **Durasi dialog**: kurangi jeda reaksi, gerakan besar yang tak bisa dilakukan sambil bicara, dan giliran bicara orang lain. Sisa waktunya harus cukup untuk dialog dengan napas yang wajar. Kalau tidak muat: (1) buang gerakan latar dan isyarat kecil, (2) gabungkan perubahan pose ke waktu bicara, (3) baru kembalikan ke storyboard untuk menambah durasi/memecah shot atau ke penulis untuk meringkas dialog. Jangan memotong dialog diam-diam.

## 6. Kamera, suara, dan sambungan antar-shot

- **Kamera diam**: tulis ukuran shot dan apa yang bergerak di dalam frame. Tidak perlu alasan kenapa kamera diam.
- **Kamera bergerak**: tulis komposisi awal, kapan mulai, arah, kecepatan, dan komposisi akhir yang sesuai titik akhir storyboard.
- **Jangan campur instruksi yang bertentangan dalam satu segmen** (diam sekaligus maju/geser). Pisahkan jadi segmen berurutan:
  > 0,0–1,2 dtk kamera diam di two-shot medium, menunggu ia mengangkat mata;
  > 1,2–4,0 dtk kamera maju pelan mengikuti pandangannya sampai close-up kepala-bahu.
- **Dialog di layar**: gerak bibir, napas, dan raut sinkron.
- **Narasi/suara hati (VO)**: bibir tokoh di layar tidak bergerak. Kalau wajahnya menghadap kamera, tulis jelas "bibirnya tertutup, tidak bicara", atau pakai sudut samping/belakang.
- **Suara dari luar frame (OS)**: pertahankan kesan arah sumber suara.
- **Efek suara & suara latar**: tulis aksi pemicu dan kapan berbunyi. Suara latar antar-shot di adegan yang sama harus nyambung.
- **Musik diurus di editing.** Tiap shot cukup berisi suara manusia, suara latar, dan efek aksi. Kalau model suka menambah musik sendiri, tulis "tanpa musik latar". Jangan tulis "hening total", karena suara asli ikut hilang.
- **Frame awal + akhir**: model akan mengisi gerakan di antaranya. Proses rumit yang jadi inti shot (membuka amplop, membalik buku kas, menghunus pisau) jangan diserahkan ke interpolasi. Pakai frame awal saja dan tulis gerakannya. Kalau memakai frame akhir, urutan gerakan tetap ditulis.
- **Sambungan antar-shot**: shot biasa dibuat terpisah, cukup sambungkan progres gerakan dan benda yang dipegang lewat teks. Hanya untuk aksi yang dipotong di tengah (pintu didorong setengah lalu shot berikutnya meneruskan), ambil frame terakhir hasil shot sebelumnya (mis. dengan ffmpeg) sebagai frame awal shot berikutnya. Montase, lompatan waktu, mimpi, dan kilas balik boleh melanggar kesinambungan dengan sengaja.

## 7. Kebersihan teks prompt

- Teks prompt hanya berisi gambar, aksi, kamera, suara, dan batasan yang perlu. Jangan masukkan nama file, kode aturan, status alur kerja, atau catatan revisi ("versi lalu tangannya rusak").
- Tambahkan "tanpa subtitle/teks tambahan" hanya kalau modelnya suka memunculkan teks palsu atau ada layar/kertas/papan nama di frame. Tulisan yang harus terbaca ditulis lengkap: teksnya, bahasanya, di permukaan apa, di posisi mana.
- Dialog dalam prompt harus sama persis dengan naskah final. Mengubah kata harus lewat penulis naskah.
- Detail per model (Wan, Kling, Seedance, MiniMax) ada di teks asli di repo sumber. Pakai bagian ini sebagai aturan umum kalau model belum ditentukan.
