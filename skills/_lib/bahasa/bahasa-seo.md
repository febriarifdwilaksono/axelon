<!-- Sumber: https://github.com/alvinindra/bahasa-skills/tree/main/skills/bahasa-seo · Lisensi MIT (lihat LICENSE di folder ini) · disalin apa adanya; berkas references/ digabung di bawah -->

---
name: bahasa-seo
description: "Menulis konten SEO berbahasa Indonesia yang naik peringkat tanpa jadi sampah mesin pencari: artikel blog, riset kata kunci, search intent, title tag, meta description, struktur heading H1-H2-H3, featured snippet, optimasi konten lama. WAJIB dipakai saat pengguna meminta 'artikel SEO', 'konten blog', 'riset keyword', 'meta description', 'optimasi artikel', 'content plan/pilar konten', atau konten organik apa pun yang menargetkan pencarian Google berbahasa Indonesia. (Indonesian SEO content writing.)"
---

# Bahasa SEO

Skill ini menumpuk di atas `bahasa-inti`: semua larangan dan pemeriksaan di sana berlaku penuh, termasuk pemeriksa otomatis `../bahasa-inti/scripts/periksa.py`. Artikel SEO adalah tempat AI slop paling sering lahir, jadi di sini aturannya justru paling ketat. Baca [../bahasa-inti/references/frasa-terlarang.md](../bahasa-inti/references/frasa-terlarang.md) sebelum menulis artikel penuh; untuk judul, meta, atau satu paragraf, L1 sampai L10 dan pemeriksa otomatis (dengan `--seo`) cukup.

Prinsip yang menggantikan semua trik: **tulis untuk manusia dulu; Google menghukum konten yang dibuat untuk mesin.** Dokumen resmi Google (helpful content) menyebut tanda konten bermasalah, antara lain: hanya merangkum yang sudah ditulis orang lain tanpa nilai tambah, produksi massal, dan **menulis demi mencapai jumlah kata tertentu**. Maka di skill ini:

- **Tidak ada target jumlah kata.** Panjang mengikuti isi. Artikel 600 kata yang menjawab tuntas mengalahkan 2.000 kata berisi pengulangan.
- **Tidak menulis artikel yang tidak menambah apa pun.** Sebelum menulis, jawab: apa yang artikel ini punya dan tidak dimiliki 10 hasil teratas (data sendiri, pengalaman nyata, contoh lokal, angka terbaru)? Tidak ada jawaban berarti jangan langsung menulis; sarankan sudut baru ke pengguna. Tanpa akses ke hasil pencarian, ambil sudut dari materi pengguna, catat sebagai asumsi, dan jangan mengaku sudah membandingkan pesaing.

## Empat keputusan sebelum menulis

1. **Kata kunci utama + variannya**: dari pengguna, atau usulkan dengan menyebut asumsinya (tanpa akses data volume, sebut bahwa angka perlu diverifikasi di tool).
2. **Search intent**: tentukan dari bentuk kuerinya; intent menentukan format halaman:

| Intent | Penanda kueri Indonesia | Format yang menang |
|---|---|---|
| Informasional | cara, apa itu, kenapa, contoh, panduan | Artikel/panduan |
| Komersial | terbaik, review, vs, rekomendasi, kelebihan kekurangan | Daftar perbandingan, ulasan |
| Transaksional | harga, beli, promo, murah, terdekat, jasa, paket | Halaman produk/layanan, **bukan artikel blog** |
| Navigasional | nama merek | Halaman resmi merek |

Menulis artikel blog untuk kueri transaksional adalah salah format; sarankan halaman layanan.

3. **Ragam kata kunci: tulis seperti orang mencari.** Orang Indonesia mengetik "hp" (bukan "ponsel"); "cara bikin" dan "cara membuat" dua-duanya hidup. Kata kunci mengikuti yang diketik pengguna (verifikasi lewat Google Autocomplete/People Also Ask); **prosa di sekitarnya tetap rapi dan baku**. Kata kunci nonbaku boleh tampil apa adanya di judul/heading bila memang bentuk dominan ("HP 2 jutaan terbaik"); jangan dikorbankan jadi kaku ("telepon seluler dua jutaan").
4. **Pembaca dan pengetahuannya**: artikel "apa itu SEO" dan "audit teknikal" berbeda kedalaman; jangan menjelaskan hal dasar di artikel lanjutan. Blog bersapaan *kamu* memakai ragam santai yang rapi: kata baku, kalimat luwes, tanpa partikel percakapan (*sih, dong, banget*) kecuali merek memang begitu.

## Struktur artikel

- **Pembuka = jawaban, bukan janji.** Kalimat pertama langsung menjawab/merangkum inti (ini juga yang dikutip untuk featured snippet). Terlarang: "Dalam artikel ini kita akan membahas…", "Di era digital…". Contoh untuk kueri "cara membuat website": "Membuat situs sendiri butuh tiga hal: domain, hosting, dan CMS. Total biaya mulai Rp300 ribuan per tahun."
- **Satu H1** untuk judul. **H2** untuk subtopik utama (minimal 3, urutan logis mengikuti alur pengerjaan/pemahaman, bukan acak). **H3** untuk rincian di dalam H2. Jangan lompat level.
- Judul dan subjudul memakai satu gaya kapital: ikuti gaya situs; tanpa informasi, pakai kaidah EYD V (kapital tiap kata kecuali kata tugas seperti *di, dan, untuk, dengan*). Subjudul informatif, boleh memuat varian kata kunci **bila wajar**. Heading yang semuanya dijejali kata kunci adalah keyword stuffing modern.
- Tiap seksi H2 membawa informasi baru. Seksi yang hanya memparafrasakan seksi lain dihapus.
- **Penutup**: keputusan, langkah berikutnya, atau ringkasan keputusan. Bukan "Demikianlah…", bukan mengulang semua isi.
- **FAQ** hanya bila ada pertanyaan nyata (dari People Also Ask/keluhan pengguna) yang tak tercakup badan artikel; jawaban spesifik, bukan slot kata kunci.

## On-page

| Elemen | Aturan |
|---|---|
| Title tag | 50–60 karakter (permintaan "judul artikel" tanpa keterangan: buat satu judul ≤60 karakter yang bisa dipakai sebagai H1 sekaligus title tag); kata kunci di depan; menyebut nilai spesifik; tidak clickbait. "Harga Website Company Profile 2026 + Rincian Biayanya" |
| Meta description | 120–158 karakter (±120 aman di ponsel); aktif; kata kunci wajar; janji yang ditepati isi |
| URL/slug | pendek, kata kunci, tanpa kata tugas: /harga-website-company-profile |
| 100 kata pertama | memuat kata kunci utama secara alami, karena memang membahasnya, bukan disisipkan |
| Gambar | nama berkas + alt deskriptif (alt adalah deskripsi gambar untuk yang tak melihatnya, bukan slot kata kunci) |
| Tautan | internal ke artikel/halaman terkait dengan anchor deskriptif; eksternal ke sumber data yang dikutip |
| Featured snippet | jawaban langsung ±50 kata tepat di bawah heading berbentuk pertanyaan; langkah pakai daftar bernomor; perbandingan pakai tabel |

**Keyword stuffing dilarang di semua bentuknya**, termasuk bentuk modern: menumpuk varian kata kunci di heading, alt text, anchor internal, dan blok FAQ. Uji: baca nyaring; kalimat yang dibangun demi memuat kata kunci selalu terdengar janggal.

## E-E-A-T dalam praktik penulisan

- Pengalaman nyata disebut eksplisit ("kami uji di 12 situs klien", "saat kami migrasikan…"), dan hanya bila benar; jangan mengarang pengalaman.
- Klaim berangka + sumber bernama dan bertahun; "menurut penelitian" tanpa nama dilarang (aturan inti L8).
- Penulis dan kredensialnya jelas (byline); sarankan ini bila situs pengguna belum punya.
- Data cepat basi diberi penanda waktu: "per Agustus 2026".

## Larangan khusus SEO

1. Padding: paragraf yang mengulang paragraf sebelumnya dengan kata berbeda, "variasi elegan" demi jumlah kata.
2. Pembuka "Dalam artikel ini…", "Seperti yang kita ketahui…", dan seluruh L1 inti.
3. Artikel daftar yang semua butirnya generik ("1. Buat konten berkualitas") tanpa cara/contoh/angka.
4. FAQ generik hasil templat ("Apakah X penting? Ya, X sangat penting karena…").
5. Kesimpulan yang mengulang seluruh isi ("Jadi, kita telah membahas…").
6. Menjanjikan jawaban yang tidak dimiliki ("Berapa gaji X?" lalu tidak pernah menyebut angka).
7. Menulis topik YMYL (kesehatan, finansial, hukum) tanpa sumber kompeten; sarankan reviewer ahli.
8. Backdating/ganti tanggal tanpa pembaruan isi nyata.

## Contoh transformasi

> ❌ "Di zaman modern ini, website merupakan hal yang sangat penting bagi bisnis. Dalam artikel ini, kita akan membahas secara lengkap dan mendalam tentang cara membuat website. Tanpa berlama-lama lagi, yuk simak ulasannya!"

> ✅ "Membuat situs bisnis sendiri butuh tiga komponen: domain (±Rp150 ribu/tahun), hosting (mulai Rp25 ribu/bulan), dan CMS seperti WordPress (gratis). Tujuh langkah di bawah membawa situsmu sampai tayang, termasuk kesalahan yang paling sering bikin pemula bayar dobel."

> ❌ Meta: "Website adalah kumpulan halaman yang saling terhubung. Pelajari lebih lanjut tentang website di artikel ini yang membahas secara lengkap."
> ✅ Meta: "Rincian biaya bikin website 2026: domain, hosting, desain, plus 7 langkah agar situsmu tayang dalam seminggu tanpa jasa mahal."

## Pemeriksaan tambahan SEO

Setelah pemeriksaan `bahasa-inti`:

1. Kalimat pertama menjawab kueri? (Uji: layakkah jadi featured snippet?)
2. Ada minimal satu hal yang tak dimiliki artikel pesaing (data, contoh lokal, pengalaman, angka)?
3. Title 50–60 karakter, meta 120–158, kata kunci di depan title?
4. Heading berurut logis, tak lompat level, tak dijejali kata kunci, satu gaya kapital?
5. Tak ada paragraf yang bisa dihapus tanpa kehilangan informasi?
6. Semua klaim berangka bersumber + bertahun?
7. Kalau kuerinya transaksional: ini halaman layanan, bukan artikel?

## Referensi

| Berkas | Isi | Baca ketika |
|---|---|---|
| [references/riset-kata-kunci.md](references/riset-kata-kunci.md) | Perilaku pencarian Indonesia, sumber diksi audiens, long-tail, pemetaan intent ke format | Tahap riset/perencanaan konten |
| [references/on-page.md](references/on-page.md) | Detail title/meta/heading/snippet + checklist helpful content Google | Tahap penulisan & optimasi |


<!-- Lampiran berkas: references/on-page.md -->

# On-Page & Standar Helpful Content

## Title tag

- **50–60 karakter** sebagai patokan praktis (Google memotong berdasarkan lebar piksel, ±600 px, dan tidak menetapkan batas karakter resmi; kata Indonesia cenderung panjang, jadi hitung cermat).
- Kata kunci utama di depan; nilai spesifik di belakang: "Harga Jasa SEO 2026: Rincian Paket & Cara Menilai Agensi".
- Unik per halaman; jangan menumpuk varian ("Jasa SEO | SEO Murah | SEO Terbaik" = stuffing).
- Angka dan tahun menaikkan klik bila jujur; jangan tulis 2026 pada isi 2023.

## Meta description

- **120–158 karakter**; ±120 pertama tampil aman di ponsel, jadi taruh inti di depan.
- Bahasa aktif, menyebut manfaat + pembeda; kata kunci sekali secara wajar (Google menebalkannya di hasil).
- Meta = janji; isi harus menepati. Google sering menggantinya dengan kutipan isi. Tidak apa-apa; tetap tulis yang baik untuk halaman penting.

## Heading

- H1 satu, sama makna (tak harus identik) dengan title.
- H2 = kerangka logis artikel; pembaca yang hanya membaca H2 harus menangkap alur lengkap.
- H3 merinci H2; jangan lompat H2 → H4.
- Heading pertanyaan (persis bentuk orang bertanya) + jawaban langsung di bawahnya = kombinasi featured snippet.
- Satu gaya kapital untuk seluruh situs. EYD V: kapital di tiap kata judul kecuali kata tugas (*di, ke, dari, dan, yang, untuk, dengan*). Gaya kalimat sah bila itu gaya selingkung situs. Yang salah: kata tugas dikapitalkan ("Cara Membuat Website Untuk Pemula") dan dua gaya bercampur.

## Featured snippet & PAA

- Paragraf jawaban: ≤±50 kata, definisi/jawaban utuh, tepat di bawah heading pertanyaannya.
- Langkah-langkah: daftar bernomor dengan verba di awal tiap butir.
- Perbandingan/angka: tabel sederhana (Google suka mengangkat tabel).
- Jawaban PAA yang relevan dijadikan H3 di seksi terkait; hanya yang benar-benar bisa dijawab.

## Tautan

- Internal: anchor deskriptif ("panduan riset kata kunci", bukan "klik di sini" dan bukan kata kunci persis yang berulang di semua anchor).
- Eksternal: ke sumber data primer yang dikutip; media/lembaga bernama. Menyembunyikan semua tautan keluar tidak membuat peringkat naik; menghilangkan kredibilitas iya.

## Gambar & media

- Nama berkas deskriptif (harga-website-2026.webp), alt = deskripsi jujur gambar untuk pembaca layar; kata kunci hanya bila memang mendeskripsikan gambar.
- Infografik/tabel data sendiri = aset yang membuat artikel layak dirujuk (nilai tambah nyata).

## Checklist helpful content (saripati dokumen resmi Google)

Konten lolos bila jawabannya "ya":

1. Ada informasi/riset/analisis **orisinal**, bukan rangkuman?
2. Deskripsi topik lengkap dan substansial untuk kuerinya?
3. Ada nilai jelas dibanding halaman lain di hasil pencarian?
4. Judul deskriptif, tidak melebih-lebihkan, tidak clickbait?
5. Layak di-bookmark / direkomendasikan ke teman?
6. Ditulis dengan perhatian individual, bukan produksi massal lintas topik?
7. Pembaca selesai membaca tanpa merasa harus mencari sumber lain?
8. Kalau menyangkut uang/kesehatan (YMYL): ditulis/direview pihak yang kompeten?

**Tanda bahaya versi Google** (hindari semua): konten dibuat utamanya untuk mesin pencari; merangkum tanpa nilai tambah; mengejar tren tanpa keahlian; **menulis demi jumlah kata**; masuk niche hanya karena trafik; menjanjikan jawaban yang tak dimiliki; backdating; menambah/menghapus konten hanya demi sinyal "segar".

## Kerangka Who–How–Why (transparansi)

- **Who**: byline penulis + kredensial, tertaut.
- **How**: jelaskan proses bila relevan (produk diuji bagaimana, data dari mana), termasuk keterbukaan pemakaian AI bila ditanya "bagaimana konten ini dibuat".
- **Why**: dibuat untuk membantu pembaca dulu; kalau jawab jujurnya "untuk trafik", kembali ke pertanyaan nilai tambah.

## Memperbarui konten lama

Sering lebih berdampak daripada menulis baru:

1. Pilih halaman posisi 5–15 dengan kueri yang jelas.
2. Perbarui angka/tahun/contoh; tambah seksi untuk sub-kueri yang belum terjawab (cek PAA).
3. Buang paragraf padding lama; perbaiki frasa terlarang (artikel lama sering penuh slop).
4. Perbaiki title/meta bila CTR rendah.
5. Ubah tanggal hanya bila isi benar-benar berubah.


<!-- Lampiran berkas: references/riset-kata-kunci.md -->

# Riset Kata Kunci Bahasa Indonesia

## Cara orang Indonesia mencari

- **Bentuk informal sering menang volume.** "hp" > "ponsel"; "cara bikin" hidup berdampingan dengan "cara membuat"; "laptop murah buat kerja" bukan "laptop terjangkau untuk bekerja". Kata kunci mengikuti jari pengguna, bukan KBBI; prosa artikelnya yang mengikuti KBBI.
- **Penanda transaksional khas:** harga, beli, murah, promo, diskon, terdekat, jasa, paket, dijual, sewa, cicilan. Kueri berpenanda ini milik halaman layanan/produk.
- **Penanda komersial:** terbaik, rekomendasi, review, vs, kelebihan kekurangan, worth it.
- **Kueri percakapan & voice search** berbentuk kalimat penuh: "bagaimana cara mengurus…", "apa bedanya … dan …", "kenapa … tidak bisa …". Jadikan heading H2 persis berbentuk pertanyaannya.
- **Long-tail** (±3–5 kata) = volume kecil, niat jelas, persaingan rendah. Ini fondasi situs baru. "website company profile" kalah realistis dibanding "harga website company profile Jakarta" untuk situs muda.

## Menemukan diksi audiens (tanpa tool berbayar)

Tiga sumber diksi paling jujur:

1. **Percakapan layanan pelanggan / DM penjualan**: kata yang dipakai orang saat bertanya sebelum membeli.
2. **Ulasan produk kompetitor** (marketplace, Google Maps): kosakata keluhan dan pujian yang sebenarnya.
3. **Kolom komentar** akun media sosial di industri yang sama.

Verifikasi bentuk dominan lewat **Google Autocomplete** (ketik kata kunci + huruf a, b, c…), **People Also Ask**, dan bagian "Pencarian terkait". Catat bentuk persisnya: singkatan, urutan kata, campuran Inggris ("hp gaming", "outfit kondangan").

Dengan tool (Keyword Planner, Ahrefs, Semrush, Ubersuggest): saring lokasi Indonesia + bahasa Indonesia; volume global menyesatkan.

## Memetakan kueri → halaman

- Satu halaman satu intent satu kata kunci utama + varian dekatnya. Dua kueri yang hasil pencariannya sama boleh satu halaman; yang hasilnya beda butuh halaman terpisah.
- **Pilar & turunan:** halaman pilar (topik besar, kueri pendek) ditopang artikel turunan (long-tail), saling bertaut dengan anchor deskriptif.
- Kanibalisasi dicegah: sebelum menulis, cek apakah situs sudah punya halaman untuk kueri itu. Kalau ada, perbarui halaman lama, jangan menulis kembar.
- Kueri bermusim (THR, lebaran, tahun ajaran) ditulis 1–2 bulan sebelum musimnya; sebut tahun di judul dan perbarui tiap tahun *dengan isi yang benar-benar diperbarui*.

## Menilai layak-tulis

Sebelum masuk daftar produksi, satu kueri harus lolos tiga pertanyaan:

1. **Ada yang mencari?** (autocomplete/PAA memunculkannya; atau data tool.)
2. **Bisa menang?** Lihat 10 teratas: kalau semuanya situs raksasa + hasilnya sudah sangat bagus, cari long-tail yang lebih spesifik.
3. **Ada nilai tambah?** Sebut eksplisit apa yang akan dimiliki artikel ini dan tidak dimiliki pesaing: data internal, studi kasus klien, harga nyata pasar lokal, pengalaman langsung, pembaruan tahun ini. **Tidak ada jawaban = tidak ditulis.** Ini aturan Google sekaligus aturan anti-slop: meringkas 10 artikel jadi artikel ke-11 adalah definisi slop SEO.

## Format keluaran riset

Saat diminta riset kata kunci / rencana konten, hasilkan tabel:

| Kata kunci | Intent | Format halaman | Sudut nilai tambah | Prioritas |
|---|---|---|---|---|
| harga website company profile | Transaksional | Halaman layanan | Rincian harga nyata + kalkulator | Tinggi |
| cara memilih agensi web | Komersial | Artikel panduan | Checklist dari 50+ proyek internal | Sedang |

Tandai angka volume sebagai perkiraan bila tidak ada akses data, dan katakan tool apa yang dipakai untuk memverifikasi.
