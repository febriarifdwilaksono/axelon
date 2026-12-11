<!-- Sumber: https://github.com/alvinindra/bahasa-skills/tree/main/skills/bahasa-website · Lisensi MIT (lihat LICENSE di folder ini) · disalin apa adanya; berkas references/ digabung di bawah -->

---
name: bahasa-website
description: "Menulis teks situs web dan antarmuka berbahasa Indonesia: UX writing, microcopy, label tombol, pesan galat/error, empty state, form, notifikasi, onboarding, halaman landing, halaman produk, tentang kami, FAQ, halaman 404. WAJIB dipakai saat pengguna meminta 'copy website', 'teks landing page', 'microcopy', 'UX writing', 'pesan error', 'wording tombol', 'copy halaman', 'konten web company profile', atau teks apa pun yang akan tampil di situs/aplikasi berbahasa Indonesia. (Indonesian website copy & UX writing.)"
---

# Bahasa Website

Skill ini menumpuk di atas `bahasa-inti`: semua larangan dan pemeriksaan di sana berlaku penuh, termasuk pemeriksa otomatis `../bahasa-inti/scripts/periksa.py`. Untuk copy halaman penuh, baca juga [../bahasa-inti/references/frasa-terlarang.md](../bahasa-inti/references/frasa-terlarang.md); untuk microcopy, L1 sampai L10 cukup.

Teks antarmuka berbeda dari artikel: dibaca sepintas, di tengah tugas, sering dalam keadaan kesal. Standarnya empat, rumusan praktisi UX writing Indonesia (dwinawan.com; UX writer Gojek dan tiket.com memakai varian serupa): **jelas** (tak multitafsir), **ringkas** (tak berbelit), **konsisten** (istilah dan nada sama di seluruh produk), **berguna** (memandu tindakan berikutnya). Kalau harus memilih, jelas mengalahkan ringkas, dan keduanya mengalahkan lucu.

## Tiga keputusan sebelum menulis

1. **Persona produk**: bayangkan produk ini manusia. Teman? Asisten? Konsultan? (Metode praktisi Gojek dan tiket.com.) Semua teks keluar dari satu mulut itu.
2. **Sapaan**: *kamu* (aplikasi konsumen) atau *Anda* (finansial, B2B, dokumen legal). Satu produk satu sapaan, sampai ke pesan galat terdalam.
3. **Glosarium istilah**: sebelum menulis banyak layar, tetapkan istilah untuk konsep yang berulang (lihat tabel di bawah). Kalau produk sudah hidup, ikuti istilah yang ada; jangan memperkenalkan sinonim.

## Istilah antarmuka baku

Tidak ada standar nasional "Masuk vs Login"; yang mutlak adalah **konsistensi internal**. Default paket ini: padanan Indonesia.

| Konsep | Default | Catatan |
|---|---|---|
| Log in / Sign in | **Masuk** | |
| Sign up / Register | **Daftar** | |
| Log out | **Keluar** | |
| Password | **Kata sandi** | |
| Submit | **Kirim** (atau verba hasilnya: Simpan, Bayar) | jangan "Submit" |
| Save / Cancel / Delete | **Simpan / Batal / Hapus** | |
| Next / Back | **Lanjut / Kembali** | |
| Retry | **Coba lagi** | |
| Search | **Cari** | |
| Settings | **Pengaturan** | |
| Upload / Download | **Unggah / Unduh** | |
| Edit | **Ubah** | "Edit" diterima; pilih satu |
| Sign in with Google | **Masuk dengan Google** | |

Kalau produk sudah telanjur memakai "Login", pakai "Login" di semua tempat: campuran "Masuk" di satu layar dan "Login" di layar lain lebih buruk daripada pilihan mana pun.

## Aturan per komponen

**Tombol**: verba yang menyebut hasil aksi, maksimal ±3 kata: "Simpan perubahan", "Buat akun", "Bayar Rp150.000". Jangan "Klik di sini", "OK", "Ya/Tidak" untuk aksi yang punya akibat. Register tombol sama dengan register teks di atasnya (badan formal + tombol "Gaskeun" adalah cacat konsistensi).

**Pesan galat**: pola wajibnya **apa yang terjadi (bahasa awam) + cara memperbaiki**, tanpa menyalahkan, tanpa jargon, tanpa kode telanjang.
- ❌ "Terjadi kesalahan. Silahkan coba lagi." (kosong, plus salah eja)
- ❌ "Error 422: Unprocessable Entity"
- ❌ "Karena Anda salah memasukkan data…" (menyalahkan)
- ✅ "Kata sandi salah. Coba lagi, atau atur ulang lewat 'Lupa kata sandi'."
- ✅ "Koneksi terputus. Cek Wi-Fi atau kuotamu, lalu coba lagi." (+ tombol "Coba lagi")

**Empty state**: tiga tugas. Katakan kondisinya kosong, katakan cara mengisinya, beri satu tombol mulai. Contoh pola Tokopedia: "Wishlist-mu masih kosong" + cara menambah + tombol "Telusuri Produk".

**Form**: label selalu tampak (placeholder bukan pengganti label); pesan validasi spesifik per kesalahan ("Email belum pakai @", bukan "input tidak valid"); teks bantuan sebelum kesalahan terjadi untuk format yang ketat (kata sandi, NIK).

**Konfirmasi aksi destruktif**: sebut objek dan akibatnya, tombol menyebut aksinya. "Hapus 3 foto? Foto yang dihapus tidak bisa dikembalikan." [Batal] [Hapus]. Jangan "Apakah Anda yakin?" [Ya] [Tidak].

**Notifikasi & toast**: satu kalimat, kabar dulu baru detail: "Pesanan dikirim. Perkiraan tiba Kamis." Jangan membuka notifikasi dengan "Selamat! 🎉" untuk hal rutin.

## Halaman (landing, produk, tentang kami)

- **Headline landing**: manfaat spesifik dalam ±10 kata, bukan slogan. "Situs company profile tayang 14 hari, mulai Rp2 juta" mengalahkan "Solusi digital terbaik untuk bisnis Anda". Subheadline menjelaskan mekanisme/untuk siapa.
- Bukti dekat klaim: angka, logo klien, testimoni bernama, di layar yang sama dengan klaimnya.
- Satu halaman satu CTA primer, diulang, dengan label konsisten.
- **Tentang kami**: cerita spesifik (tahun berdiri, siapa, kenapa, angka), bukan "berkomitmen memberikan solusi terbaik dengan mengedepankan profesionalisme".
- **FAQ**: pertanyaan yang benar-benar ditanyakan pengguna, dijawab langsung di kalimat pertama. FAQ bukan tempat menjejalkan kata kunci.
- **404**: akui halamannya tak ada, beri jalan pulang (Cari / Beranda / tautan populer). Boleh sedikit bermain kalau persona mendukung; jalan keluar tetap wajib.

Rincian komponen dan halaman: [references/ux-writing.md](references/ux-writing.md) dan [references/halaman-situs.md](references/halaman-situs.md).

## Contoh transformasi

> ❌ Tombol: "KLIK DISINI UNTUK INFORMASI SELENGKAPNYA!"
> ✅ "Lihat detail paket"

> ❌ Hero: "Selamat datang di website kami. Kami adalah perusahaan yang bergerak di bidang teknologi informasi yang berkomitmen memberikan solusi terbaik."
> ✅ "Aplikasi kasir untuk warung dan kafe kecil. Catat penjualan, stok, dan laba dari satu ponsel. Gratis untuk 1 outlet."

> ❌ Galat unggah: "Upload gagal. Silahkan ulangi kembali lagi."
> ✅ "Fotonya kebesaran (maks. 5 MB). Kompres dulu, lalu unggah lagi."

## Pemeriksaan tambahan website

Setelah pemeriksaan `bahasa-inti`:

1. Semua label untuk konsep yang sama identik di seluruh layar/halaman?
2. Sapaan seragam sampai pesan galat dan email transaksional?
3. Tiap pesan galat menyebut cara keluar dari masalah?
4. Tombol menyebut hasil aksinya?
5. Headline bisa dipahami dalam sekali baca oleh orang yang baru tiba?
6. Teks masih benar saat dipotong (tombol sempit, notifikasi satu baris)?
7. Satu gaya kapital untuk semua label dan judul halaman, tanpa kata tugas berkapital?

## Referensi

| Berkas | Isi | Baca ketika |
|---|---|---|
| [references/ux-writing.md](references/ux-writing.md) | Komponen antarmuka: tombol, galat, form, empty state, onboarding, notifikasi + studi kasus Gojek/Tokopedia | Menulis microcopy aplikasi/antarmuka |
| [references/halaman-situs.md](references/halaman-situs.md) | Halaman: landing, produk, harga, tentang kami, FAQ, 404 | Menulis copy halaman penuh |


<!-- Lampiran berkas: references/halaman-situs.md -->

# Halaman Situs: Landing, Produk, Tentang Kami, FAQ, 404

Aturan `bahasa-inti` + `bahasa-website` berlaku penuh. Berkas ini merinci anatomi per halaman. Semua contoh bisa diganti sapaannya (*kamu* atau *Anda*) mengikuti glosarium produk.

## Halaman landing / beranda

Anatomi dari atas:

1. **Headline (H1)**: manfaat spesifik ±10 kata yang lolos "uji kompetitor" (kalau logo diganti kompetitor dan kalimat tetap cocok, belum spesifik). Rumus yang bekerja: *[hasil] + [pembatas: waktu/harga/untuk siapa]*. Contoh: "Kirim invoice dan tagih otomatis, gratis sampai 20 klien."
2. **Subheadline**: mekanisme atau untuk siapa: "Untuk freelancer dan agensi kecil; terhubung ke rekening BCA, Mandiri, dan e-wallet."
3. **CTA primer**: satu, label hasil ("Coba gratis 14 hari"), diulang di tengah dan bawah dengan label sama. CTA sekunder maksimal satu ("Lihat demo 2 menit").
4. **Bukti sosial dekat klaim**: logo klien, angka nyata ("12.400 invoice terkirim bulan lalu"), testimoni bernama dengan foto/jabatan. "Dipercaya ribuan pelanggan" tanpa angka itu slop.
5. **Blok manfaat**: 3–4 blok, tiap blok berisi sub-judul manfaat + 1–2 kalimat mekanisme + bukti/ilustrasi. Jangan 9 blok fitur setara; pilih yang menjual.
6. **Keberatan umum**: jawab langsung (harga, keamanan data, migrasi): "Data pindah dari Excel? Impor 1 klik."
7. **CTA penutup**: ulang headline dalam bentuk ajakan + CTA yang sama.

Larangan khusus: "Selamat datang di website kami" (pembuka tanpa informasi), "Kami adalah perusahaan yang bergerak di bidang…" sebagai H1, hero berisi jargon visi-misi.

## Halaman produk / layanan

- Nama produk + satu kalimat posisi (untuk siapa, memecahkan apa).
- Spesifikasi dalam tabel; manfaat dalam prosa pendek. Jangan mencampur keduanya jadi bullet panjang.
- Harga jujur: sebut angka atau rentang + apa yang memengaruhi ("mulai Rp2 juta; tergantung jumlah halaman"). "Hubungi kami untuk harga" menurunkan kepercayaan kecuali produknya memang enterprise.
- Foto/demo diberi takarir yang menambah info, bukan mengulang judul.
- CTA sesuai tahap: produk mahal "Jadwalkan demo"; produk murah "Beli sekarang".

## Halaman harga (pricing)

- Nama paket deskriptif ("Untuk tim kecil") lebih berguna daripada nama keren ("Titanium").
- Baris pembeda antar-paket ditonjolkan; fitur yang semua paket punya cukup ditulis sekali.
- Sebut satuan dengan jujur: "per pengguna per bulan, ditagih tahunan".
- Jawab "bisa berhenti kapan saja?" langsung di halaman.

## Tentang kami

Cerita spesifik yang bisa diverifikasi:

- Kapan dan kenapa berdiri: masalah nyata yang memicu.
- Siapa di baliknya: nama, peran, tautan.
- Angka perjalanan: klien, proyek, kota, tahun.
- Cara kerja/nilai dengan contoh perilaku, bukan daftar kata mulia ("integritas, profesionalisme, inovasi" tanpa bukti itu slop).

> ❌ "Kami berkomitmen memberikan solusi terbaik dengan mengedepankan profesionalisme dan integritas demi kepuasan pelanggan."
> ✅ "Berdiri 2019 di Bandung, kami sudah merilis 87 situs untuk UMKM makanan. Aturan kami satu: kalau lewat tenggat, biaya desain kami kembalikan 50%."

## FAQ

- Sumber pertanyaan: tiket CS, chat penjualan, komentar. Bukan karangan untuk menjejalkan kata kunci.
- Jawaban langsung di kalimat pertama, detail setelahnya: "Bisa. Refund penuh sampai H-3; setelah itu 50%."
- Kelompokkan bila lebih dari 8 pertanyaan. Jangan sembunyikan info penting (harga, refund) hanya di FAQ: FAQ itu pelengkap, bukan gudang.

## Halaman 404 & maintenance

- Akui apa yang terjadi tanpa drama: "Halaman ini nggak ketemu. Mungkin sudah pindah, atau tautannya salah ketik."
- Beri jalan: [Ke beranda] + kolom cari + 2–3 tautan terpopuler.
- Maintenance: sebut perkiraan selesai dan ke mana bertanya.
- Humor boleh sebatas persona; jalan keluar tetap wajib.

## Meta halaman (ringkas; detail SEO di skill bahasa-seo)

- Title tag: nama halaman + merek, maksimal ±60 karakter, mengikuti gaya kapital situs: "Harga & Paket | NamaProduk".
- Meta description: manfaat + ajakan, ±120–158 karakter, bahasa aktif.
- Jangan menumpuk kata kunci di title/meta halaman produk; itu urusan relevansi, bukan repetisi.


<!-- Lampiran berkas: references/ux-writing.md -->

# UX Writing: Komponen Antarmuka

Empat standar (jelas, ringkas, konsisten, berguna) diturunkan ke tiap komponen. Contoh memakai sapaan *kamu*; ganti *Anda* untuk produk formal, dan jangan campur.

## Suara produk

Personifikasi (metode praktisi Gojek dan tiket.com): tulis dulu 3 kata sifat persona produk (misalnya "teman yang sigap, hangat, tidak lebay"), lalu uji tiap teks: "apakah orang ini akan mengatakannya begini?"

Contoh pilar suara Gojek sebagai referensi (bukan default semua produk): *colloquial* (bahasa sehari-hari, boleh humor receh), *bright* (saat gagal pun melihat sisi terang, tidak mengeluh), *empathetic* (fokus menolong pengguna). Bank digital akan memilih pilar berbeda: tenang, presisi, meyakinkan.

Empati bukan berarti meminta maaf berlebihan. Satu "maaf" pada kegagalan sistem cukup; tiga "mohon maaf atas ketidaknyamanannya" dalam satu alur terasa seperti robot yang panik.

## Tombol & tautan

- Verba + objek/hasil: "Simpan perubahan", "Kirim ulasan", "Bayar Rp150.000" (menyebut nominal di tombol pembayaran mengurangi kaget).
- Larangan: "Klik di sini", "Submit", "OK" untuk aksi berakibat, "Ya/Tidak" pada dialog destruktif.
- Pasangan aksi: primer memakai verba aksi; sekunder "Batal" atau alternatif jujur ("Nanti saja").
- Tautan inline menyebut tujuannya: "Lihat syarat lengkap", bukan "di sini".
- Kapitalisasi label: default paket ini gaya kalimat ("Simpan perubahan"), konvensi yang lazim di sistem desain. Kalau produk sudah memakai kapital di tiap kata ("Simpan Perubahan"), ikuti. Yang wajib: seragam seproduk, dan kata tugas tetap kecil ("Masuk dengan Google").

## Pesan galat

Pola: **[apa yang terjadi, bahasa awam] + [cara memperbaiki] (+ tombol aksi)**. Tanpa menyalahkan ("karena Anda…"), tanpa dramatisasi ("GAGAL TOTAL"), tanpa jargon ("unprocessable entity").

| Situasi | Buruk | Baik |
|---|---|---|
| Validasi email | "Email tidak valid" | "Formatnya belum lengkap. Contoh: nama@domain.com" |
| Login gagal | "Autentikasi gagal" | "Email atau kata sandi salah. Coba lagi, atau klik 'Lupa kata sandi'." |
| Koneksi | "Network error occurred" | "Internetmu terputus. Cek koneksi, lalu coba lagi." + [Coba lagi] |
| Server (5xx) | "Terjadi kesalahan sistem" | "Servernya lagi bermasalah, bukan salahmu. Tunggu sebentar, lalu coba lagi. Masih gagal? Hubungi kami di …" |
| Stok habis saat checkout | "Item unavailable" | "Yah, ukuran M baru saja habis. Ukuran L masih ada, atau simpan dulu di wishlist?" |

Metafora lokal (gaya Gojek: server sibuk itu "padat merayap") hanya bila persona produk memang bermain, dan cara keluar dari masalah tetap wajib disebut.

## Form

- Label di atas kolom, selalu tampak. Placeholder berisi contoh isian ("cth: 081234567890") dan hilang saat diketik; karena itu, placeholder bukan pengganti label.
- Teks bantuan *sebelum* galat untuk format ketat: "Min. 8 karakter dengan 1 angka".
- Validasi inline saat pengguna selesai mengisi kolom, bukan setelah tombol kirim.
- Satu pesan galat per kolom, spesifik. Jangan merangkum "Ada 3 kesalahan pada form" tanpa menandai kolomnya.
- Kolom opsional ditandai "(opsional)", bukan menandai yang wajib dengan asterisk saja.
- Minta data seperlunya; tiap kolom tambahan menurunkan penyelesaian form.

## Empty state

Tiga tugas: (1) nyatakan kosong, (2) katakan cara mengisi, (3) satu tombol mulai.

> ❌ "Belum ada data."
> ✅ "Belum ada transaksi bulan ini. Transaksi pertamamu akan muncul di sini begitu ada penjualan. [Buat transaksi]"

Pola Tokopedia (wishlist): "Yah, Wishlist-mu masih kosong" + cara menambah ("ketuk ♡ pada produk idamanmu") + [Telusuri Produk]. Perhatikan "produk idaman": padanan yang terasa Indonesia, bukan terjemahan kaku "daftar keinginan".

## Onboarding & permission

- Minta izin (notifikasi, lokasi, kamera) dengan alasan bernilai bagi pengguna, tepat sebelum dibutuhkan: "Nyalakan notifikasi biar tahu pas pesananmu sampai". Bukan di detik pertama buka aplikasi.
- Layar perkenalan maksimal 3, masing-masing satu manfaat konkret; sediakan "Lewati".
- Jangan mengajari yang sudah jelas ("Ini tombol beranda").

## Notifikasi, toast, dialog

- Toast sukses: kabar + detail penting: "Tersimpan. Draf bisa diakses di menu Draf." Hilang sendiri; jangan pakai toast untuk galat yang butuh tindakan.
- Push notification: baris pertama berisi isi utamanya, bukan "Halo!", karena pengguna memutuskan dari lockscreen. Jangan kirim "Kami kangen kamu 🥺" tanpa isi.
- Dialog interupsi hanya untuk keputusan yang benar-benar menghentikan alur. Judul berupa pertanyaannya; tombol berupa jawabannya ("Simpan sebagai draf?" [Buang] [Simpan]).

## Mikrodetail yang sering salah

- "Silakan" (bukan *silahkan*). Kebanyakan kalimat perintah antarmuka bahkan tak butuh "silakan": "Masukkan email" sudah sopan.
- "Gratis" tidak perlu "100%".
- Angka di antarmuka pakai format Indonesia: Rp1.500.000; "10rb" boleh untuk ruang sempit, konsisten.
- Tanggal: "14 Sep 2026" atau "14 September 2026"; jangan campur "Sep 14".
- Zona waktu disebut bila relevan: "Webinar 19.00 WIB".
- Elipsis pada proses berjalan: "Mengunggah…", bukan "Mengunggah...." (empat titik).
